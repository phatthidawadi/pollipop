// F-09c: Full 3-Sprint End-to-End Regression Suite (TEST-69 / AC-67)
// Contracts: docs/sprints/sprint-3/contracts.md v1.2 § 2.2 (F-09c)
// Issue: #86
//
// Verifies the complete Pollipop lifecycle across Sprint 1, Sprint 2, and Sprint 3:
//   S-01 (health/ready + NFR-05 latency) -> F-01 (auth/RBAC/logout) ->
//   F-02 & CR-01 (create DRAFT + closesAt) -> F-05 (edit DRAFT + 409 after publish) ->
//   F-07 (department eligibility 403 + MULTIPLE_CHOICE + SHORT_TEXT) ->
//   F-03 (submit + view own submission + 409 duplicate guard) ->
//   F-04 (summary aggregates) -> F-08 (CSV summary/raw export + formula guard + 403) ->
//   F-06 & F-08 (ANONYMOUS response decoupling + PII-free summary & CSV export).

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';
import { seedDatabase } from '../prisma/seed';

const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || 'ChangeMeInDev123!';

describe('Feature F-09c: Full 3-Sprint End-to-End Regression Suite (TEST-69 / AC-67)', () => {
  beforeAll(async () => {
    await prisma.answer.deleteMany();
    await prisma.response.deleteMany();
    await prisma.surveyParticipation.deleteMany();
    await prisma.choiceOption.deleteMany();
    await prisma.question.deleteMany();
    await prisma.survey.deleteMany();
    await prisma.session.deleteMany();
    await seedDatabase();

    // Ensure deterministic department assignments for eligibility assertions
    await prisma.user.update({
      where: { email: 'student1@pollipop.local' },
      data: { department: 'CPE' },
    });
    await prisma.user.update({
      where: { email: 'student2@pollipop.local' },
      data: { department: 'ENV' },
    });
    await prisma.user.update({
      where: { email: 'student3@pollipop.local' },
      data: { department: 'CPE' },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('TEST-69a / AC-67: S-01 & NFR-05 — Health and readiness probes respond 200 OK within < 500 ms', async () => {
    const startHealth = performance.now();
    const healthRes = await request(app).get('/api/health');
    const healthMs = performance.now() - startHealth;

    expect(healthRes.status).toBe(200);
    expect(healthRes.body).toHaveProperty('status', 'ok');
    expect(healthRes.body).toHaveProperty('service', 'Pollipop API');
    expect(healthMs).toBeLessThan(500);

    const startReady = performance.now();
    const readyRes = await request(app).get('/api/ready');
    const readyMs = performance.now() - startReady;

    expect(readyRes.status).toBe(200);
    expect(readyRes.body).toEqual({ status: 'ready', db: 'connected' });
    expect(readyMs).toBeLessThan(500);
  });

  it('TEST-69b / AC-67: Full 3-Sprint IDENTIFIED Journey (Auth -> Create -> Edit Draft -> Publish -> Dept 403 -> Submit -> Own View -> 409 Dup -> Summary -> CSV Export -> Logout)', async () => {
    // 1. Unauthenticated request is rejected with 401
    const unauthRes = await request(app).get('/api/surveys');
    expect(unauthRes.status).toBe(401);

    // 2. Log in as OWNER (owner1, CPE) and verify session + no-store header
    const owner1Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'owner1@pollipop.local', password: DEMO_PASSWORD });
    expect(owner1Login.status).toBe(200);
    const owner1Cookie = owner1Login.headers['set-cookie'];
    expect(owner1Cookie).toBeDefined();

    const meRes = await request(app).get('/api/auth/me').set('Cookie', owner1Cookie);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('owner1@pollipop.local');
    expect(meRes.body.user.role).toBe('OWNER');
    expect(meRes.headers['cache-control']).toMatch(/no-store/i);

    // 3. Create DRAFT survey with CPE targetDepartment, future closesAt, and all 4 question types
    const futureClosesAt = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    const createRes = await request(app)
      .post('/api/surveys')
      .set('Cookie', owner1Cookie)
      .send({
        title: 'Sprint 3 E2E Draft Title',
        description: 'Initial draft before F-05 edit',
        mode: 'IDENTIFIED',
        targetDepartment: 'CPE',
        closesAt: futureClosesAt,
        questions: [
          {
            text: 'Initial single choice',
            type: 'SINGLE_CHOICE',
            required: true,
            options: ['Alpha', 'Beta'],
          },
        ],
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.status).toBe('DRAFT');
    const surveyId = createRes.body.id;

    // 4. F-05: Edit DRAFT via PUT /api/surveys/:id with all 4 question types
    const updatedClosesAt = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
    const putRes = await request(app)
      .put(`/api/surveys/${surveyId}`)
      .set('Cookie', owner1Cookie)
      .send({
        title: 'Sprint 3 E2E Published Survey',
        description: 'Edited via F-05 before publishing',
        mode: 'IDENTIFIED',
        targetDepartment: 'CPE',
        closesAt: updatedClosesAt,
        questions: [
          {
            text: 'Lecture clarity',
            type: 'SINGLE_CHOICE',
            required: true,
            options: ['Excellent', 'Good', 'Needs Work'],
          },
          {
            text: 'Tools used in labs',
            type: 'MULTIPLE_CHOICE',
            required: true,
            options: ['VS Code', 'Docker', 'Git'],
          },
          {
            text: 'Overall course rating (1-5)',
            type: 'RATING',
            required: true,
          },
          {
            text: 'Additional feedback',
            type: 'SHORT_TEXT',
            required: true,
          },
        ],
      });
    expect(putRes.status).toBe(200);
    expect(putRes.body.title).toBe('Sprint 3 E2E Published Survey');
    expect(putRes.body.questions).toHaveLength(4);

    // Verify persisted draft via GET (including CR-01 closesAt persistence)
    const draftGet = await request(app).get(`/api/surveys/${surveyId}`).set('Cookie', owner1Cookie);
    expect(draftGet.status).toBe(200);
    expect(draftGet.body.title).toBe('Sprint 3 E2E Published Survey');
    expect(draftGet.body.targetDepartment).toBe('CPE');
    expect(draftGet.body.closesAt).toBe(updatedClosesAt);
    expect(draftGet.body.isExpired).toBe(false);

    const [singleQ, multiQ, ratingQ, shortTextQ] = draftGet.body.questions;
    const singleOptExcellent = singleQ.options[0].id;
    const [multiOptVsCode, multiOptDocker] = multiQ.options.map((o: any) => o.id);

    // 5. F-02 + BR-11: Publish survey, then verify subsequent PUT returns 409 SURVEY_NOT_DRAFT
    const pubRes = await request(app)
      .post(`/api/surveys/${surveyId}/publish`)
      .set('Cookie', owner1Cookie);
    expect(pubRes.status).toBe(200);
    expect(pubRes.body.status).toBe('PUBLISHED');

    const postPubPut = await request(app)
      .put(`/api/surveys/${surveyId}`)
      .set('Cookie', owner1Cookie)
      .send({
        title: 'Should Not Mutate',
        mode: 'IDENTIFIED',
        questions: [{ text: 'Q', type: 'RATING', required: true }],
      });
    expect(postPubPut.status).toBe(409);
    expect(postPubPut.body.error.code).toBe('SURVEY_NOT_DRAFT');

    // 6. F-07 / BR-12: Ineligible respondent (student2, ENV) cannot see or submit to CPE survey
    const student2Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student2@pollipop.local', password: DEMO_PASSWORD });
    expect(student2Login.status).toBe(200);
    const student2Cookie = student2Login.headers['set-cookie'];

    const s2List = await request(app).get('/api/surveys').set('Cookie', student2Cookie);
    expect(s2List.status).toBe(200);
    expect(s2List.body.map((s: any) => s.id)).not.toContain(surveyId);

    const s2Get = await request(app).get(`/api/surveys/${surveyId}`).set('Cookie', student2Cookie);
    expect(s2Get.status).toBe(403);
    expect(s2Get.body.error.code).toBe('DEPARTMENT_INELIGIBLE');

    const s2Post = await request(app)
      .post(`/api/surveys/${surveyId}/responses`)
      .set('Cookie', student2Cookie)
      .send({
        answers: [
          { questionId: singleQ.id, optionId: singleOptExcellent },
          { questionId: multiQ.id, selectedOptionIds: [multiOptVsCode] },
          { questionId: ratingQ.id, ratingValue: 5 },
          { questionId: shortTextQ.id, textValue: 'Should be blocked' },
        ],
      });
    expect(s2Post.status).toBe(403);
    expect(s2Post.body.error.code).toBe('DEPARTMENT_INELIGIBLE');

    // 7. F-03 + F-07 + BR-01: Eligible respondent (student1, CPE) sees survey, submits, views own response, and is blocked on duplicate
    const student1Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student1@pollipop.local', password: DEMO_PASSWORD });
    expect(student1Login.status).toBe(200);
    const student1Cookie = student1Login.headers['set-cookie'];

    const s1ListBefore = await request(app).get('/api/surveys').set('Cookie', student1Cookie);
    expect(s1ListBefore.status).toBe(200);
    const listedBefore = s1ListBefore.body.find((s: any) => s.id === surveyId);
    expect(listedBefore).toBeDefined();
    expect(listedBefore.answered).toBe(false);

    // Submit with duplicate optionId in MULTIPLE_CHOICE (must deduplicate) and CSV formula payload in SHORT_TEXT
    const submitRes = await request(app)
      .post(`/api/surveys/${surveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({
        answers: [
          { questionId: singleQ.id, optionId: singleOptExcellent },
          { questionId: multiQ.id, selectedOptionIds: [multiOptVsCode, multiOptDocker, multiOptVsCode] },
          { questionId: ratingQ.id, ratingValue: 5 },
          { questionId: shortTextQ.id, textValue: '=SUM(A1:A10)' },
        ],
      });
    expect(submitRes.status).toBe(201);
    const responseId = submitRes.body.id;
    expect(responseId).toBeDefined();

    // Verify own submission inspection via GET /api/responses/:id
    const ownResp = await request(app)
      .get(`/api/responses/${responseId}`)
      .set('Cookie', student1Cookie);
    expect(ownResp.status).toBe(200);
    expect(ownResp.body.id).toBe(responseId);
    expect(ownResp.body.answers).toHaveLength(4);

    const multiAns = ownResp.body.answers.find((a: any) => a.questionId === multiQ.id);
    expect(multiAns.selectedOptionIds).toEqual([multiOptVsCode, multiOptDocker]);
    expect(multiAns.question.options).toHaveLength(3);

    const textAns = ownResp.body.answers.find((a: any) => a.questionId === shortTextQ.id);
    expect(textAns.textValue).toBe('=SUM(A1:A10)');

    // Verify GET /api/surveys now marks survey as answered: true
    const s1ListAfter = await request(app).get('/api/surveys').set('Cookie', student1Cookie);
    expect(s1ListAfter.status).toBe(200);
    const listedAfter = s1ListAfter.body.find((s: any) => s.id === surveyId);
    expect(listedAfter.answered).toBe(true);

    // Duplicate submission is rejected with 409 ALREADY_SUBMITTED
    const dupRes = await request(app)
      .post(`/api/surveys/${surveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({
        answers: [
          { questionId: singleQ.id, optionId: singleOptExcellent },
          { questionId: multiQ.id, selectedOptionIds: [multiOptVsCode] },
          { questionId: ratingQ.id, ratingValue: 4 },
          { questionId: shortTextQ.id, textValue: 'Duplicate attempt' },
        ],
      });
    expect(dupRes.status).toBe(409);
    expect(dupRes.body.error.code).toBe('ALREADY_SUBMITTED');

    // 8. F-04 + F-07: Owner views summary with accurate aggregates across all 4 question types
    const sumRes = await request(app)
      .get(`/api/surveys/${surveyId}/summary`)
      .set('Cookie', owner1Cookie);
    expect(sumRes.status).toBe(200);
    expect(sumRes.body.totalResponses).toBe(1);
    expect(sumRes.body.questions).toHaveLength(4);

    const mcSum = sumRes.body.questions.find((q: any) => q.questionId === multiQ.id);
    expect(mcSum.multiple_select).toBe(true);
    expect(mcSum.options.find((o: any) => o.optionId === multiOptVsCode).percentage).toBe(100);
    expect(mcSum.options.find((o: any) => o.optionId === multiOptDocker).percentage).toBe(100);

    const ratingSum = sumRes.body.questions.find((q: any) => q.questionId === ratingQ.id);
    expect(ratingSum.averageRating).toBe(5);

    const shortSum = sumRes.body.questions.find((q: any) => q.questionId === shortTextQ.id);
    expect(shortSum.shortTextAnswers).toEqual([{ text: '=SUM(A1:A10)' }]);
    expect(shortSum.shortTextAnswers[0]).not.toHaveProperty('email');
    expect(shortSum.shortTextAnswers[0]).not.toHaveProperty('respondentId');

    // 9. F-08: Owner exports summary and raw CSV; formula payload is sanitized; non-owner/respondent get 403
    const summaryCsvRes = await request(app)
      .get(`/api/surveys/${surveyId}/export?type=summary`)
      .set('Cookie', owner1Cookie);
    expect(summaryCsvRes.status).toBe(200);
    expect(summaryCsvRes.headers['content-type']).toMatch(/text\/csv/);
    expect(summaryCsvRes.headers['content-disposition']).toMatch(/attachment/);
    expect(summaryCsvRes.text).toContain('Question,Type,Option/Metric,Count,Percentage');
    expect(summaryCsvRes.text).toContain('Lecture clarity');
    expect(summaryCsvRes.text).toContain('Tools used in labs');

    const rawCsvRes = await request(app)
      .get(`/api/surveys/${surveyId}/export?type=raw`)
      .set('Cookie', owner1Cookie);
    expect(rawCsvRes.status).toBe(200);
    expect(rawCsvRes.headers['content-type']).toMatch(/text\/csv/);
    expect(rawCsvRes.text).toContain('student1@pollipop.local');
    expect(rawCsvRes.text).toContain('Student 1 (Respondent A)');
    expect(rawCsvRes.text).toContain("'=SUM(A1:A10)");

    // Non-owner OWNER (owner2) and RESPONDENT (student1) receive 403 on export
    const owner2Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'owner2@pollipop.local', password: DEMO_PASSWORD });
    const owner2Cookie = owner2Login.headers['set-cookie'];

    const nonOwnerExport = await request(app)
      .get(`/api/surveys/${surveyId}/export?type=summary`)
      .set('Cookie', owner2Cookie);
    expect(nonOwnerExport.status).toBe(403);
    expect(nonOwnerExport.body.error.code).toBe('FORBIDDEN');

    const studentExport = await request(app)
      .get(`/api/surveys/${surveyId}/export?type=summary`)
      .set('Cookie', student1Cookie);
    expect(studentExport.status).toBe(403);

    // 10. CR-01: Expired closesAt rejects eligible new respondent (student3, CPE) with 409 SURVEY_EXPIRED
    const student3Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student3@pollipop.local', password: DEMO_PASSWORD });
    expect(student3Login.status).toBe(200);
    const student3Cookie = student3Login.headers['set-cookie'];

    await prisma.survey.update({
      where: { id: surveyId },
      data: { closesAt: new Date(Date.now() - 60 * 1000) },
    });

    const expiredSubmit = await request(app)
      .post(`/api/surveys/${surveyId}/responses`)
      .set('Cookie', student3Cookie)
      .send({
        answers: [
          { questionId: singleQ.id, optionId: singleOptExcellent },
          { questionId: multiQ.id, selectedOptionIds: [multiOptVsCode] },
          { questionId: ratingQ.id, ratingValue: 4 },
          { questionId: shortTextQ.id, textValue: 'Late submission' },
        ],
      });
    expect(expiredSubmit.status).toBe(409);
    expect(expiredSubmit.body.error.code).toBe('SURVEY_EXPIRED');

    // Restore future closesAt so the close lifecycle check isolates CLOSED state (409 SURVEY_NOT_OPEN)
    await prisma.survey.update({
      where: { id: surveyId },
      data: { closesAt: new Date(updatedClosesAt) },
    });

    // 11. F-02: Owner closes survey (PUBLISHED -> CLOSED); new respondent submission returns 409 SURVEY_NOT_OPEN
    const closeRes = await request(app)
      .post(`/api/surveys/${surveyId}/close`)
      .set('Cookie', owner1Cookie);
    expect(closeRes.status).toBe(200);
    expect(closeRes.body.status).toBe('CLOSED');
    expect(closeRes.body.closedAt).toBeDefined();

    const closedSubmit = await request(app)
      .post(`/api/surveys/${surveyId}/responses`)
      .set('Cookie', student3Cookie)
      .send({
        answers: [
          { questionId: singleQ.id, optionId: singleOptExcellent },
          { questionId: multiQ.id, selectedOptionIds: [multiOptVsCode] },
          { questionId: ratingQ.id, ratingValue: 4 },
          { questionId: shortTextQ.id, textValue: 'After manual close' },
        ],
      });
    expect(closedSubmit.status).toBe(409);
    expect(closedSubmit.body.error.code).toBe('SURVEY_NOT_OPEN');

    // 12. F-01: Logout invalidates session so subsequent GET /api/auth/me returns 401
    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', owner1Cookie);
    expect(logoutRes.status).toBe(200);

    const meAfterLogout = await request(app)
      .get('/api/auth/me')
      .set('Cookie', owner1Cookie);
    expect(meAfterLogout.status).toBe(401);
  });

  it('TEST-69c / AC-67: F-06 & F-08 ANONYMOUS Privacy Journey (Decoupled DB respondentId + PII-Free Summary & Raw CSV)', async () => {
    const owner1Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'owner1@pollipop.local', password: DEMO_PASSWORD });
    const owner1Cookie = owner1Login.headers['set-cookie'];

    const student1Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student1@pollipop.local', password: DEMO_PASSWORD });
    const student1Cookie = student1Login.headers['set-cookie'];

    // Create & publish ANONYMOUS survey with SHORT_TEXT
    const anonCreate = await request(app)
      .post('/api/surveys')
      .set('Cookie', owner1Cookie)
      .send({
        title: 'Sprint 3 E2E Anonymous Survey',
        mode: 'ANONYMOUS',
        targetDepartment: null,
        questions: [
          { text: 'Anonymous feedback', type: 'SHORT_TEXT', required: true },
        ],
      });
    expect(anonCreate.status).toBe(201);
    const anonSurveyId = anonCreate.body.id;
    const anonQId = anonCreate.body.questions[0].id;

    const anonPub = await request(app)
      .post(`/api/surveys/${anonSurveyId}/publish`)
      .set('Cookie', owner1Cookie);
    expect(anonPub.status).toBe(200);

    // Student1 submits anonymous response
    const anonSubmit = await request(app)
      .post(`/api/surveys/${anonSurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({
        answers: [{ questionId: anonQId, textValue: 'Great semester overall!' }],
      });
    expect(anonSubmit.status).toBe(201);

    // Verify DB decoupling: Response.respondentId is strictly null
    const dbResponses = await prisma.response.findMany({
      where: { surveyId: anonSurveyId },
    });
    expect(dbResponses).toHaveLength(1);
    expect(dbResponses[0].respondentId).toBeNull();

    // F-06 / BR-01 / AC-49: Anonymous participation sets answered: true and blocks duplicate submission with 409 ALREADY_SUBMITTED
    const anonList = await request(app).get('/api/surveys').set('Cookie', student1Cookie);
    expect(anonList.status).toBe(200);
    const anonItem = anonList.body.find((s: any) => s.id === anonSurveyId);
    expect(anonItem).toBeDefined();
    expect(anonItem.answered).toBe(true);

    const anonDup = await request(app)
      .post(`/api/surveys/${anonSurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({
        answers: [{ questionId: anonQId, textValue: 'Second anonymous attempt' }],
      });
    expect(anonDup.status).toBe(409);
    expect(anonDup.body.error.code).toBe('ALREADY_SUBMITTED');

    const dbCountAfterDup = await prisma.response.count({
      where: { surveyId: anonSurveyId },
    });
    expect(dbCountAfterDup).toBe(1);

    // Verify summary omits respondent PII
    const anonSummary = await request(app)
      .get(`/api/surveys/${anonSurveyId}/summary`)
      .set('Cookie', owner1Cookie);
    expect(anonSummary.status).toBe(200);
    expect(anonSummary.body.questions[0].shortTextAnswers).toEqual([
      { text: 'Great semester overall!' },
    ]);

    // Verify Raw CSV omits RespondentId/RespondentEmail/RespondentName and uses Anonymous #1
    const anonRawCsv = await request(app)
      .get(`/api/surveys/${anonSurveyId}/export?type=raw`)
      .set('Cookie', owner1Cookie);
    expect(anonRawCsv.status).toBe(200);
    expect(anonRawCsv.text).not.toContain('RespondentId');
    expect(anonRawCsv.text).not.toContain('RespondentEmail');
    expect(anonRawCsv.text).not.toContain('RespondentName');
    expect(anonRawCsv.text).not.toContain('student1@pollipop.local');
    expect(anonRawCsv.text).toContain('Anonymous #1');
    expect(anonRawCsv.text).toContain('Great semester overall!');
  });
});
