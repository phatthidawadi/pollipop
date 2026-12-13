import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';
import { seedDatabase } from '../prisma/seed';

const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || 'ChangeMeInDev123!';

describe('Feature F-08: Survey Results CSV Export (TEST-59..TEST-64 / AC-57..AC-62)', () => {
  let owner1Cookie: string[];
  let owner2Cookie: string[];
  let student1Cookie: string[];

  let identifiedSurveyId: string;
  let anonymousSurveyId: string;
  let singleChoiceQId: string;
  let opt1Id: string;
  let opt2Id: string;

  beforeAll(async () => {
    await prisma.answer.deleteMany();
    await prisma.response.deleteMany();
    await prisma.surveyParticipation.deleteMany();
    await prisma.choiceOption.deleteMany();
    await prisma.question.deleteMany();
    await prisma.survey.deleteMany();
    await prisma.session.deleteMany();
    await seedDatabase();

    // Authenticate users
    const o1 = await request(app).post('/api/auth/login').send({ email: 'owner1@pollipop.local', password: DEMO_PASSWORD });
    owner1Cookie = o1.headers['set-cookie'];

    const o2 = await request(app).post('/api/auth/login').send({ email: 'owner2@pollipop.local', password: DEMO_PASSWORD });
    owner2Cookie = o2.headers['set-cookie'];

    const s1 = await request(app).post('/api/auth/login').send({ email: 'student1@pollipop.local', password: DEMO_PASSWORD });
    student1Cookie = s1.headers['set-cookie'];

    // Create IDENTIFIED survey with one SINGLE_CHOICE question
    const createRes = await request(app)
      .post('/api/surveys')
      .set('Cookie', owner1Cookie)
      .send({
        title: 'F-08 Identified Export Survey',
        mode: 'IDENTIFIED',
        questions: [
          {
            text: 'How effective were the lectures?',
            type: 'SINGLE_CHOICE',
            required: true,
            options: ['Excellent', 'Good', 'Poor'],
          },
        ],
      });
    identifiedSurveyId = createRes.body.id;
    singleChoiceQId = createRes.body.questions[0].id;
    opt1Id = createRes.body.questions[0].options[0].id; // Excellent
    opt2Id = createRes.body.questions[0].options[1].id; // Good

    // Publish IDENTIFIED survey
    await request(app).post(`/api/surveys/${identifiedSurveyId}/publish`).set('Cookie', owner1Cookie);

    // Submit 2 responses (student1 → Excellent, student2 → Good)
    await request(app)
      .post(`/api/surveys/${identifiedSurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({ answers: [{ questionId: singleChoiceQId, optionId: opt1Id }] });

    const s2 = await request(app).post('/api/auth/login').send({ email: 'student2@pollipop.local', password: DEMO_PASSWORD });
    await request(app)
      .post(`/api/surveys/${identifiedSurveyId}/responses`)
      .set('Cookie', s2.headers['set-cookie'])
      .send({ answers: [{ questionId: singleChoiceQId, optionId: opt2Id }] });

    // Create ANONYMOUS survey
    const anonRes = await request(app)
      .post('/api/surveys')
      .set('Cookie', owner1Cookie)
      .send({
        title: 'F-08 Anonymous Export Survey',
        mode: 'ANONYMOUS',
        questions: [
          {
            text: 'Rate your experience',
            type: 'RATING',
            required: true,
          },
        ],
      });
    anonymousSurveyId = anonRes.body.id;
    const ratingQId = anonRes.body.questions[0].id;

    // Publish ANONYMOUS survey
    await request(app).post(`/api/surveys/${anonymousSurveyId}/publish`).set('Cookie', owner1Cookie);

    // Submit 2 responses to anonymous survey
    await request(app)
      .post(`/api/surveys/${anonymousSurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({ answers: [{ questionId: ratingQId, ratingValue: 4 }] });

    const s2b = await request(app).post('/api/auth/login').send({ email: 'student2@pollipop.local', password: DEMO_PASSWORD });
    await request(app)
      .post(`/api/surveys/${anonymousSurveyId}/responses`)
      .set('Cookie', s2b.headers['set-cookie'])
      .send({ answers: [{ questionId: ratingQId, ratingValue: 5 }] });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  // TEST-59 / AC-57: Summary CSV — correct headers and row data
  it('TEST-59 / AC-57: GET /export?type=summary returns 200 with text/csv and correct rows', async () => {
    const res = await request(app)
      .get(`/api/surveys/${identifiedSurveyId}/export?type=summary`)
      .set('Cookie', owner1Cookie);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.headers['content-disposition']).toMatch(/attachment/);
    expect(res.headers['content-disposition']).toMatch(/pollipop-survey/);

    const csv = res.text;
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Question,Type,Option/Metric,Count,Percentage');
    expect(csv).toContain('How effective were the lectures?');
    expect(csv).toContain('Excellent');
    expect(csv).toContain('Good');
    // Counts: Excellent=1 (50%), Good=1 (50%)
    expect(csv).toMatch(/1.*50\.00%/);
  });

  // TEST-60 / AC-58: Raw CSV IDENTIFIED — includes RespondentEmail and RespondentName
  it('TEST-60 / AC-58: GET /export?type=raw on IDENTIFIED survey includes respondent PII columns', async () => {
    const res = await request(app)
      .get(`/api/surveys/${identifiedSurveyId}/export?type=raw`)
      .set('Cookie', owner1Cookie);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);

    const csv = res.text;
    expect(csv).toContain('RespondentEmail');
    expect(csv).toContain('RespondentName');
    expect(csv).toContain('student1@pollipop.local');
    expect(csv).toContain('Student 1 (Respondent A)');
  });

  // TEST-61 / AC-59: Raw CSV ANONYMOUS — no PII, uses Anonymous #N label
  it('TEST-61 / AC-59: GET /export?type=raw on ANONYMOUS survey replaces PII with Anonymous #N', async () => {
    const res = await request(app)
      .get(`/api/surveys/${anonymousSurveyId}/export?type=raw`)
      .set('Cookie', owner1Cookie);

    expect(res.status).toBe(200);
    const csv = res.text;

    // No PII columns or values
    expect(csv).not.toContain('RespondentId');
    expect(csv).not.toContain('RespondentEmail');
    expect(csv).not.toContain('RespondentName');
    expect(csv).not.toContain('student1@pollipop.local');
    // Has Anonymous #1 and Anonymous #2 labels
    expect(csv).toContain('Anonymous #1');
    expect(csv).toContain('Anonymous #2');
  });

  // TEST-62 / AC-60: CSV injection guard — =SUM(...) prefixed with '
  it('TEST-62 / AC-60: Cell values starting with = are prefixed with single quote in CSV output', async () => {
    // Create a SHORT_TEXT survey with injection payload
    const injSurvey = await request(app)
      .post('/api/surveys')
      .set('Cookie', owner1Cookie)
      .send({
        title: 'F-08 Injection Test Survey',
        mode: 'IDENTIFIED',
        questions: [{ text: 'Open question', type: 'SHORT_TEXT', required: true }],
      });
    const injSurveyId = injSurvey.body.id;
    const injQId = injSurvey.body.questions[0].id;

    await request(app).post(`/api/surveys/${injSurveyId}/publish`).set('Cookie', owner1Cookie);

    const student1User = await prisma.user.findUnique({ where: { email: 'student1@pollipop.local' } });
    await prisma.response.create({
      data: {
        surveyId: injSurveyId,
        respondentId: student1User?.id ?? null,
        answers: {
          create: [{ questionId: injQId, textValue: '=SUM(A1:A10)' }],
        },
      },
    });

    const res = await request(app)
      .get(`/api/surveys/${injSurveyId}/export?type=raw`)
      .set('Cookie', owner1Cookie);

    expect(res.status).toBe(200);
    expect(res.text).toContain("'=SUM(A1:A10)");
  });

  // TEST-63 / AC-61: Non-owner OWNER gets 403 FORBIDDEN
  it('TEST-63 / AC-61: Non-owner OWNER gets 403 FORBIDDEN on /export', async () => {
    const res = await request(app)
      .get(`/api/surveys/${identifiedSurveyId}/export?type=summary`)
      .set('Cookie', owner2Cookie);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  // TEST-63b / AC-61: RESPONDENT gets 403 FORBIDDEN
  it('TEST-63b / AC-61: RESPONDENT gets 403 FORBIDDEN on /export', async () => {
    const res = await request(app)
      .get(`/api/surveys/${identifiedSurveyId}/export?type=summary`)
      .set('Cookie', student1Cookie);

    expect(res.status).toBe(403);
  });

  // TEST-64 / AC-62: Missing type param → 400 VALIDATION_ERROR
  it('TEST-64 / AC-62: GET /export with no type param returns 400 VALIDATION_ERROR', async () => {
    const res = await request(app)
      .get(`/api/surveys/${identifiedSurveyId}/export`)
      .set('Cookie', owner1Cookie);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  // TEST-64b / AC-62: Invalid type param → 400 VALIDATION_ERROR
  it('TEST-64b / AC-62: GET /export?type=full returns 400 VALIDATION_ERROR', async () => {
    const res = await request(app)
      .get(`/api/surveys/${identifiedSurveyId}/export?type=full`)
      .set('Cookie', owner1Cookie);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  // TEST-59b: Unauthenticated request → 401
  it('TEST-59b: Unauthenticated GET /export returns 401', async () => {
    const res = await request(app)
      .get(`/api/surveys/${identifiedSurveyId}/export?type=summary`);

    expect(res.status).toBe(401);
  });
});
