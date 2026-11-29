// F-05: Draft Survey Editing — PUT /api/surveys/:id
// AC-43–AC-46 / TEST-45–TEST-48
// Contracts: docs/sprints/sprint-2/contracts.md v1.1 § 2.1
// Issue: #70

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';
import { seedDatabase } from '../prisma/seed';

const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || 'ChangeMeInDev123!';

const VALID_UPDATE_PAYLOAD = {
  title: 'Updated Survey Title',
  description: 'Updated description',
  mode: 'IDENTIFIED' as const,
  questions: [
    {
      text: 'Updated question 1 (reordered)',
      type: 'SINGLE_CHOICE' as const,
      required: true,
      options: ['Option A', 'Option B', 'Option C'],
    },
    {
      text: 'Overall rating (1-5)',
      type: 'RATING' as const,
      required: true,
    },
  ],
};

describe('Feature F-05: Draft Survey Editing — PUT /api/surveys/:id (TEST-45–TEST-48)', () => {
  let owner1Cookie: string[];
  let owner2Cookie: string[];
  let student1Cookie: string[];
  let draftSurveyId: string;

  beforeAll(async () => {
    await prisma.answer.deleteMany();
    await prisma.response.deleteMany();
    await prisma.surveyParticipation.deleteMany();
    await prisma.choiceOption.deleteMany();
    await prisma.question.deleteMany();
    await prisma.survey.deleteMany();
    await prisma.session.deleteMany();
    await seedDatabase();

    const o1 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'owner1@pollipop.local', password: DEMO_PASSWORD });
    owner1Cookie = o1.headers['set-cookie'];

    const o2 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'owner2@pollipop.local', password: DEMO_PASSWORD });
    owner2Cookie = o2.headers['set-cookie'];

    const s1 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student1@pollipop.local', password: DEMO_PASSWORD });
    student1Cookie = s1.headers['set-cookie'];
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await prisma.answer.deleteMany();
    await prisma.response.deleteMany();
    await prisma.surveyParticipation.deleteMany();
    await prisma.choiceOption.deleteMany();
    await prisma.question.deleteMany();
    await prisma.survey.deleteMany();

    const res = await request(app)
      .post('/api/surveys')
      .set('Cookie', owner1Cookie)
      .send({
        title: 'Original Survey Title',
        description: 'Original description',
        mode: 'IDENTIFIED',
        questions: [
          { text: 'Original question?', type: 'SINGLE_CHOICE', required: true, options: ['Yes', 'No'] },
        ],
      });
    draftSurveyId = res.body.id;
  });

  // AC-43 / TEST-45: Owner edits DRAFT — succeeds, GET reflects changes
  it('TEST-45 / AC-43: OWNER can PUT a DRAFT survey with updated title and reordered questions; GET reflects all changes', async () => {
    const putRes = await request(app)
      .put(`/api/surveys/${draftSurveyId}`)
      .set('Cookie', owner1Cookie)
      .send(VALID_UPDATE_PAYLOAD);

    expect(putRes.status).toBe(200);
    expect(putRes.body.title).toBe('Updated Survey Title');
    expect(putRes.body.description).toBe('Updated description');
    expect(putRes.body.questions).toHaveLength(2);
    expect(putRes.body.questions[0].text).toBe('Updated question 1 (reordered)');
    expect(putRes.body.questions[0].type).toBe('SINGLE_CHOICE');
    expect(putRes.body.questions[0].options).toHaveLength(3);
    expect(putRes.body.questions[1].type).toBe('RATING');

    const getRes = await request(app).get(`/api/surveys/${draftSurveyId}`).set('Cookie', owner1Cookie);
    expect(getRes.status).toBe(200);
    expect(getRes.body.title).toBe('Updated Survey Title');
    expect(getRes.body.questions).toHaveLength(2);
    expect(getRes.body.questions[0].orderIndex).toBe(0);
    expect(getRes.body.questions[1].orderIndex).toBe(1);
  });

  // AC-43 / TEST-45b: targetDepartment normalization ("" / "ALL" -> null) and closesAt
  it('TEST-45b / AC-43: PUT updates targetDepartment, normalizes "" and "ALL" to null, and updates closesAt', async () => {
    const future = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const setDeptRes = await request(app)
      .put(`/api/surveys/${draftSurveyId}`)
      .set('Cookie', owner1Cookie)
      .send({ ...VALID_UPDATE_PAYLOAD, targetDepartment: 'CPE', closesAt: future });

    expect(setDeptRes.status).toBe(200);
    expect(setDeptRes.body.targetDepartment).toBe('CPE');
    expect(setDeptRes.body.closesAt).not.toBeNull();

    const allDeptRes = await request(app)
      .put(`/api/surveys/${draftSurveyId}`)
      .set('Cookie', owner1Cookie)
      .send({ ...VALID_UPDATE_PAYLOAD, targetDepartment: 'ALL', closesAt: null });

    expect(allDeptRes.status).toBe(200);
    expect(allDeptRes.body.targetDepartment).toBeNull();
    expect(allDeptRes.body.closesAt).toBeNull();

    const emptyDeptRes = await request(app)
      .put(`/api/surveys/${draftSurveyId}`)
      .set('Cookie', owner1Cookie)
      .send({ ...VALID_UPDATE_PAYLOAD, targetDepartment: '   ' });

    expect(emptyDeptRes.status).toBe(200);
    expect(emptyDeptRes.body.targetDepartment).toBeNull();
  });

  // AC-44 / TEST-46: PUT on PUBLISHED returns 409 SURVEY_NOT_DRAFT
  it('TEST-46 / AC-44: PUT on a PUBLISHED survey returns 409 SURVEY_NOT_DRAFT without mutation', async () => {
    await request(app).post(`/api/surveys/${draftSurveyId}/publish`).set('Cookie', owner1Cookie);

    const putRes = await request(app)
      .put(`/api/surveys/${draftSurveyId}`)
      .set('Cookie', owner1Cookie)
      .send(VALID_UPDATE_PAYLOAD);

    expect(putRes.status).toBe(409);
    expect(putRes.body.error.code).toBe('SURVEY_NOT_DRAFT');

    const checkRes = await request(app).get(`/api/surveys/${draftSurveyId}`).set('Cookie', owner1Cookie);
    expect(checkRes.body.title).toBe('Original Survey Title');
  });

  // AC-44 / TEST-46b: PUT on CLOSED returns 409 SURVEY_NOT_DRAFT
  it('TEST-46b / AC-44: PUT on a CLOSED survey returns 409 SURVEY_NOT_DRAFT', async () => {
    await request(app).post(`/api/surveys/${draftSurveyId}/publish`).set('Cookie', owner1Cookie);
    await request(app).post(`/api/surveys/${draftSurveyId}/close`).set('Cookie', owner1Cookie);

    const putRes = await request(app)
      .put(`/api/surveys/${draftSurveyId}`)
      .set('Cookie', owner1Cookie)
      .send(VALID_UPDATE_PAYLOAD);

    expect(putRes.status).toBe(409);
    expect(putRes.body.error.code).toBe('SURVEY_NOT_DRAFT');
  });

  // AC-45 / TEST-47: Different OWNER returns 403 FORBIDDEN
  it('TEST-47 / AC-45: A different OWNER gets 403 FORBIDDEN on PUT', async () => {
    const putRes = await request(app)
      .put(`/api/surveys/${draftSurveyId}`)
      .set('Cookie', owner2Cookie)
      .send(VALID_UPDATE_PAYLOAD);

    expect(putRes.status).toBe(403);
    expect(putRes.body.error.code).toBe('FORBIDDEN');
  });

  // AC-45 / TEST-47b: RESPONDENT returns 403 FORBIDDEN
  it('TEST-47b / AC-45: A RESPONDENT gets 403 FORBIDDEN on PUT', async () => {
    const putRes = await request(app)
      .put(`/api/surveys/${draftSurveyId}`)
      .set('Cookie', student1Cookie)
      .send(VALID_UPDATE_PAYLOAD);

    expect(putRes.status).toBe(403);
  });

  // AC-46 / TEST-48: Invalid closesAt (past timestamp) returns 400 VALIDATION_ERROR
  it('TEST-48 / AC-46: PUT with past closesAt returns 400 VALIDATION_ERROR', async () => {
    const putRes = await request(app)
      .put(`/api/surveys/${draftSurveyId}`)
      .set('Cookie', owner1Cookie)
      .send({ ...VALID_UPDATE_PAYLOAD, closesAt: '2020-01-01T00:00:00.000Z' });

    expect(putRes.status).toBe(400);
    expect(putRes.body.error.code).toBe('VALIDATION_ERROR');
  });

  // AC-46 / TEST-48b: Malformed closesAt returns 400 VALIDATION_ERROR
  it('TEST-48b / AC-46: PUT with malformed closesAt returns 400 VALIDATION_ERROR', async () => {
    const putRes = await request(app)
      .put(`/api/surveys/${draftSurveyId}`)
      .set('Cookie', owner1Cookie)
      .send({ ...VALID_UPDATE_PAYLOAD, closesAt: 'not-a-date' });

    expect(putRes.status).toBe(400);
    expect(putRes.body.error.code).toBe('VALIDATION_ERROR');
  });

  // Unauthenticated PUT returns 401
  it('TEST-45c / AC-43: Unauthenticated PUT returns 401', async () => {
    const putRes = await request(app)
      .put(`/api/surveys/${draftSurveyId}`)
      .send(VALID_UPDATE_PAYLOAD);

    expect(putRes.status).toBe(401);
  });

  // F-05 v1.1: PUT supports all 4 question types (including MULTIPLE_CHOICE and SHORT_TEXT)
  it('TEST-45d / AC-43: PUT supports MULTIPLE_CHOICE (with options) and SHORT_TEXT question types', async () => {
    const putRes = await request(app)
      .put(`/api/surveys/${draftSurveyId}`)
      .set('Cookie', owner1Cookie)
      .send({
        title: 'All Four Types Survey',
        description: 'Supports F-07 question types in draft editor',
        mode: 'ANONYMOUS',
        questions: [
          { text: 'Pick one', type: 'SINGLE_CHOICE', required: true, options: ['A', 'B'] },
          { text: 'Pick many', type: 'MULTIPLE_CHOICE', required: true, options: ['X', 'Y', 'Z'] },
          { text: 'Rate 1-5', type: 'RATING', required: false },
          { text: 'Any comment?', type: 'SHORT_TEXT', required: false },
        ],
      });

    expect(putRes.status).toBe(200);
    expect(putRes.body.questions).toHaveLength(4);
    expect(putRes.body.questions[1].type).toBe('MULTIPLE_CHOICE');
    expect(putRes.body.questions[1].options).toHaveLength(3);
    expect(putRes.body.questions[3].type).toBe('SHORT_TEXT');
  });
});
