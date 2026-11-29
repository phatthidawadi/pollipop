import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';
import { seedDatabase } from '../prisma/seed';

const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || 'ChangeMeInDev123!';

describe('Lab 6 Part D: Independent UAT Defect Regression Suite (#50, #51, #52)', () => {
  let ownerCookie: string[];
  let student1Cookie: string[];
  let identifiedSurveyId: string;
  let anonymousSurveyId: string;
  let identifiedQ1Id: string;
  let identifiedQ1Opt1Id: string;
  let anonymousQ1Id: string;

  beforeAll(async () => {
    await prisma.answer.deleteMany();
    await prisma.response.deleteMany();
    await prisma.surveyParticipation.deleteMany();
    await prisma.choiceOption.deleteMany();
    await prisma.question.deleteMany();
    await prisma.survey.deleteMany();
    await prisma.session.deleteMany();
    await seedDatabase();

    const ownerLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'owner1@pollipop.local', password: DEMO_PASSWORD });
    ownerCookie = ownerLogin.headers['set-cookie'] as unknown as string[];

    const studentLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student1@pollipop.local', password: DEMO_PASSWORD });
    student1Cookie = studentLogin.headers['set-cookie'] as unknown as string[];

    // Create 3-question IDENTIFIED survey and publish it
    const createIdentified = await request(app)
      .post('/api/surveys')
      .set('Cookie', ownerCookie)
      .send({
        title: '[REG-50/51] Identified Study Survey',
        description: 'Regression test survey with 3 questions',
        mode: 'IDENTIFIED',
        questions: [
          {
            text: 'Frequency of use',
            type: 'SINGLE_CHOICE',
            required: true,
            options: ['Daily', 'Weekly', 'Rarely'],
          },
          {
            text: 'Lighting rating',
            type: 'RATING',
            required: true,
          },
          {
            text: 'Optional aircon rating',
            type: 'RATING',
            required: false,
          },
        ],
      });
    identifiedSurveyId = createIdentified.body.id;
    identifiedQ1Id = createIdentified.body.questions[0].id;
    identifiedQ1Opt1Id = createIdentified.body.questions[0].options[0].id;

    await request(app)
      .post(`/api/surveys/${identifiedSurveyId}/publish`)
      .set('Cookie', ownerCookie);

    // Create 1-question ANONYMOUS survey and publish it
    const createAnon = await request(app)
      .post('/api/surveys')
      .set('Cookie', ownerCookie)
      .send({
        title: '[REG-51] Anonymous Cafeteria Survey',
        description: 'Regression test anonymous survey',
        mode: 'ANONYMOUS',
        questions: [
          {
            text: 'Cleanliness rating',
            type: 'RATING',
            required: true,
          },
        ],
      });
    anonymousSurveyId = createAnon.body.id;
    anonymousQ1Id = createAnon.body.questions[0].id;

    await request(app)
      .post(`/api/surveys/${anonymousSurveyId}/publish`)
      .set('Cookie', ownerCookie);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('REG-50 (DEF-P-01 / Issue #50): GET /api/surveys includes numeric questionCount for both OWNER and RESPONDENT', async () => {
    const ownerList = await request(app).get('/api/surveys').set('Cookie', ownerCookie);
    expect(ownerList.status).toBe(200);
    const ownerIdentified = ownerList.body.find((s: any) => s.id === identifiedSurveyId);
    const ownerAnon = ownerList.body.find((s: any) => s.id === anonymousSurveyId);
    expect(ownerIdentified).toBeDefined();
    expect(ownerIdentified.questionCount).toBe(3);
    expect(ownerAnon.questionCount).toBe(1);

    const respondentList = await request(app).get('/api/surveys').set('Cookie', student1Cookie);
    expect(respondentList.status).toBe(200);
    const respIdentified = respondentList.body.find((s: any) => s.id === identifiedSurveyId);
    const respAnon = respondentList.body.find((s: any) => s.id === anonymousSurveyId);
    expect(respIdentified).toBeDefined();
    expect(respIdentified.questionCount).toBe(3);
    expect(respAnon.questionCount).toBe(1);
  });

  it('REG-51 (DEF-P-02 / Issue #51): GET /api/surveys/:id exposes answered and responseId for RESPONDENT before and after submission', async () => {
    // Before submission: answered === false, responseId === null
    const beforeRes = await request(app)
      .get(`/api/surveys/${identifiedSurveyId}`)
      .set('Cookie', student1Cookie);
    expect(beforeRes.status).toBe(200);
    expect(beforeRes.body.answered).toBe(false);
    expect(beforeRes.body.responseId).toBeNull();

    // Submit IDENTIFIED response
    const q2Id = beforeRes.body.questions[1].id;
    const submitIdentified = await request(app)
      .post(`/api/surveys/${identifiedSurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({
        answers: [
          { questionId: identifiedQ1Id, optionId: identifiedQ1Opt1Id, ratingValue: null },
          { questionId: q2Id, optionId: null, ratingValue: 5 },
        ],
      });
    expect(submitIdentified.status).toBe(201);
    const createdResponseId = submitIdentified.body.id;

    // After IDENTIFIED submission: answered === true, responseId matches created response
    const afterIdentified = await request(app)
      .get(`/api/surveys/${identifiedSurveyId}`)
      .set('Cookie', student1Cookie);
    expect(afterIdentified.status).toBe(200);
    expect(afterIdentified.body.answered).toBe(true);
    expect(afterIdentified.body.responseId).toBe(createdResponseId);

    // Submit ANONYMOUS response
    const submitAnon = await request(app)
      .post(`/api/surveys/${anonymousSurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({
        answers: [{ questionId: anonymousQ1Id, optionId: null, ratingValue: 4 }],
      });
    expect(submitAnon.status).toBe(201);

    // After ANONYMOUS submission: answered === true, responseId === null (AC-36 privacy preserved)
    const afterAnon = await request(app)
      .get(`/api/surveys/${anonymousSurveyId}`)
      .set('Cookie', student1Cookie);
    expect(afterAnon.status).toBe(200);
    expect(afterAnon.body.answered).toBe(true);
    expect(afterAnon.body.responseId).toBeNull();
  });

  it('REG-52 (DEF-P-03 / Issue #52 / AC-02): POST /api/auth/login returns identical 401 error message for wrong password and unknown email', async () => {
    const wrongPassRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'owner1@pollipop.local', password: 'wrong-uat-password-123' });

    const unknownEmailRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'unknown.uat@pollipop.local', password: 'any-password-123' });

    expect(wrongPassRes.status).toBe(401);
    expect(unknownEmailRes.status).toBe(401);
    expect(wrongPassRes.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(unknownEmailRes.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(unknownEmailRes.body.error.message).toBe(wrongPassRes.body.error.message);
  });
});
