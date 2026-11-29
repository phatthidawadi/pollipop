// F-07: Integration tests for Department Eligibility & SHORT_TEXT API
// AC-51, AC-52, AC-55, AC-56 / TEST-53, TEST-54, TEST-57, TEST-58
// Contracts: docs/sprints/sprint-2/contracts.md v1.1 § 2.3
// Issue: #72

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';
import { seedDatabase } from '../prisma/seed';

const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || 'ChangeMeInDev123!';

describe('Feature F-07: Department Eligibility & Extended Question Types API (TEST-53, TEST-54, TEST-57, TEST-58)', () => {
  let owner1Cookie: string[];
  let student1Cookie: string[]; // department = CPE

  let allDeptSurveyId: string;
  let cpeSurveyId: string;
  let eceSurveyId: string;
  let eceQuestionId: string;
  let eceOptId: string;
  let shortTextSurveyId: string;
  let shortTextQId: string;

  beforeAll(async () => {
    await prisma.answer.deleteMany();
    await prisma.response.deleteMany();
    await prisma.surveyParticipation.deleteMany();
    await prisma.choiceOption.deleteMany();
    await prisma.question.deleteMany();
    await prisma.survey.deleteMany();
    await prisma.session.deleteMany();
    await seedDatabase();

    // Ensure student1 has department = CPE
    await prisma.user.update({
      where: { email: 'student1@pollipop.local' },
      data: { department: 'CPE' },
    });

    const o1 = await request(app).post('/api/auth/login').send({ email: 'owner1@pollipop.local', password: DEMO_PASSWORD });
    owner1Cookie = o1.headers['set-cookie'];

    const s1 = await request(app).post('/api/auth/login').send({ email: 'student1@pollipop.local', password: DEMO_PASSWORD });
    student1Cookie = s1.headers['set-cookie'];

    // 1. All-department survey (targetDepartment = null)
    const rAll = await request(app)
      .post('/api/surveys')
      .set('Cookie', owner1Cookie)
      .send({
        title: 'All Dept Survey',
        mode: 'IDENTIFIED',
        targetDepartment: null,
        questions: [{ text: 'Q1', type: 'SINGLE_CHOICE', required: true, options: ['A', 'B'] }],
      });
    allDeptSurveyId = rAll.body.id;
    await request(app).post(`/api/surveys/${allDeptSurveyId}/publish`).set('Cookie', owner1Cookie);

    // 2. CPE-only survey
    const rCpe = await request(app)
      .post('/api/surveys')
      .set('Cookie', owner1Cookie)
      .send({
        title: 'CPE Only Survey',
        mode: 'IDENTIFIED',
        targetDepartment: 'CPE',
        questions: [{ text: 'Q1', type: 'SINGLE_CHOICE', required: true, options: ['A', 'B'] }],
      });
    cpeSurveyId = rCpe.body.id;
    await request(app).post(`/api/surveys/${cpeSurveyId}/publish`).set('Cookie', owner1Cookie);

    // 3. ECE-only survey
    const rEce = await request(app)
      .post('/api/surveys')
      .set('Cookie', owner1Cookie)
      .send({
        title: 'ECE Only Survey',
        mode: 'IDENTIFIED',
        targetDepartment: 'ECE',
        questions: [{ text: 'Q1', type: 'SINGLE_CHOICE', required: true, options: ['A', 'B'] }],
      });
    eceSurveyId = rEce.body.id;
    eceQuestionId = rEce.body.questions[0].id;
    eceOptId = rEce.body.questions[0].options[0].id;
    await request(app).post(`/api/surveys/${eceSurveyId}/publish`).set('Cookie', owner1Cookie);

    // 4. ANONYMOUS SHORT_TEXT survey (for TEST-57 & TEST-58)
    const rSt = await request(app)
      .post('/api/surveys')
      .set('Cookie', owner1Cookie)
      .send({
        title: 'Anonymous Short Text Survey',
        mode: 'ANONYMOUS',
        targetDepartment: 'CPE',
        questions: [{ text: 'Your feedback?', type: 'SHORT_TEXT', required: true }],
      });
    shortTextSurveyId = rSt.body.id;
    shortTextQId = rSt.body.questions[0].id;
    await request(app).post(`/api/surveys/${shortTextSurveyId}/publish`).set('Cookie', owner1Cookie);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  // TEST-53 / AC-51: GET /api/surveys filters out ECE survey for CPE student
  it('TEST-53 / AC-51: GET /api/surveys for CPE student includes null & CPE surveys and excludes ECE survey', async () => {
    const res = await request(app).get('/api/surveys').set('Cookie', student1Cookie);
    expect(res.status).toBe(200);
    const ids = res.body.map((s: any) => s.id);
    expect(ids).toContain(allDeptSurveyId);
    expect(ids).toContain(cpeSurveyId);
    expect(ids).not.toContain(eceSurveyId);
  });

  // TEST-54 / AC-52: Direct GET and POST to ECE survey by CPE student -> 403 DEPARTMENT_INELIGIBLE
  it('TEST-54 / AC-52: GET /api/surveys/:id and POST responses for ECE survey by CPE student return 403 DEPARTMENT_INELIGIBLE', async () => {
    const getRes = await request(app).get(`/api/surveys/${eceSurveyId}`).set('Cookie', student1Cookie);
    expect(getRes.status).toBe(403);
    expect(getRes.body.error.code).toBe('DEPARTMENT_INELIGIBLE');

    const postRes = await request(app)
      .post(`/api/surveys/${eceSurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({ answers: [{ questionId: eceQuestionId, optionId: eceOptId }] });
    expect(postRes.status).toBe(403);
    expect(postRes.body.error.code).toBe('DEPARTMENT_INELIGIBLE');
  });

  // TEST-57 & TEST-58 / AC-55 & AC-56: SHORT_TEXT submission + ANONYMOUS summary without PII
  it('TEST-57 & TEST-58 / AC-55 & AC-56: SHORT_TEXT rejects whitespace/1001-char, persists valid text, and summary omits PII', async () => {
    const wsRes = await request(app)
      .post(`/api/surveys/${shortTextSurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({ answers: [{ questionId: shortTextQId, textValue: '   ' }] });
    expect(wsRes.status).toBe(400);
    expect(wsRes.body.error.code).toBe('VALIDATION_ERROR');

    const longRes = await request(app)
      .post(`/api/surveys/${shortTextSurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({ answers: [{ questionId: shortTextQId, textValue: 'x'.repeat(1001) }] });
    expect(longRes.status).toBe(400);
    expect(longRes.body.error.code).toBe('VALIDATION_ERROR');

    const okRes = await request(app)
      .post(`/api/surveys/${shortTextSurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({ answers: [{ questionId: shortTextQId, textValue: 'Loved the labs!' }] });
    expect(okRes.status).toBe(201);

    const sumRes = await request(app)
      .get(`/api/surveys/${shortTextSurveyId}/summary`)
      .set('Cookie', owner1Cookie);
    expect(sumRes.status).toBe(200);
    const stQ = sumRes.body.questions[0];
    expect(stQ.type).toBe('SHORT_TEXT');
    expect(stQ.shortTextAnswers).toEqual([{ text: 'Loved the labs!' }]);
    expect(stQ.shortTextAnswers[0]).not.toHaveProperty('respondentId');
    expect(stQ.shortTextAnswers[0]).not.toHaveProperty('email');
    expect(stQ.shortTextAnswers[0]).not.toHaveProperty('name');
  });

  // TEST-55 & TEST-56 (HTTP Integration on PostgreSQL TEXT[] migration)
  const isPostgres = (process.env.DATABASE_URL || '').startsWith('postgres');
  const itPg = isPostgres ? it : it.skip;

  itPg('TEST-55 & TEST-56 / AC-53 & AC-54 (PostgreSQL): MULTIPLE_CHOICE POST, summary >100%, and GET /api/responses/:id options mapping', async () => {
    const mcCreate = await request(app)
      .post('/api/surveys')
      .set('Cookie', owner1Cookie)
      .send({
        title: 'F-07 Multiple Choice Integration Survey',
        mode: 'IDENTIFIED',
        targetDepartment: 'CPE',
        questions: [
          {
            text: 'Which tools do you use?',
            type: 'MULTIPLE_CHOICE',
            required: true,
            options: ['VS Code', 'Docker', 'Git'],
          },
        ],
      });
    expect(mcCreate.status).toBe(201);
    const mcSurveyId = mcCreate.body.id;
    const mcQId = mcCreate.body.questions[0].id;
    const [o1, o2, o3] = mcCreate.body.questions[0].options.map((o: any) => o.id);

    await request(app).post(`/api/surveys/${mcSurveyId}/publish`).set('Cookie', owner1Cookie);

    // Empty array for required MULTIPLE_CHOICE -> 400 VALIDATION_ERROR
    const emptyRes = await request(app)
      .post(`/api/surveys/${mcSurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({ answers: [{ questionId: mcQId, selectedOptionIds: [] }] });
    expect(emptyRes.status).toBe(400);
    expect(emptyRes.body.error.code).toBe('VALIDATION_ERROR');

    // Submit with duplicate optionId (deduped to [o1, o2])
    const sub1 = await request(app)
      .post(`/api/surveys/${mcSurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({ answers: [{ questionId: mcQId, selectedOptionIds: [o1, o2, o1] }] });
    expect(sub1.status).toBe(201);

    // Verify GET /api/responses/:id includes question.options for UI mapping
    const detailRes = await request(app)
      .get(`/api/responses/${sub1.body.id}`)
      .set('Cookie', student1Cookie);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.answers[0].selectedOptionIds).toEqual([o1, o2]);
    expect(detailRes.body.answers[0].question.options).toHaveLength(3);

    // Second student selects [o2, o3] -> o2 has 100%, o1/o3 have 50% (sum = 200%)
    const s2Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student2@pollipop.local', password: DEMO_PASSWORD });
    const sub2 = await request(app)
      .post(`/api/surveys/${mcSurveyId}/responses`)
      .set('Cookie', s2Login.headers['set-cookie'])
      .send({ answers: [{ questionId: mcQId, selectedOptionIds: [o2, o3] }] });
    expect(sub2.status).toBe(201);

    const sumRes = await request(app)
      .get(`/api/surveys/${mcSurveyId}/summary`)
      .set('Cookie', owner1Cookie);
    expect(sumRes.status).toBe(200);
    const mcSummary = sumRes.body.questions[0];
    expect(mcSummary.type).toBe('MULTIPLE_CHOICE');
    expect(mcSummary.multiple_select).toBe(true);
    expect(mcSummary.options.find((o: any) => o.optionId === o1).percentage).toBe(50);
    expect(mcSummary.options.find((o: any) => o.optionId === o2).percentage).toBe(100);
    expect(mcSummary.options.find((o: any) => o.optionId === o3).percentage).toBe(50);
  });
});
