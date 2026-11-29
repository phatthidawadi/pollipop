import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';
import { seedDatabase } from '../prisma/seed';

const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD || 'ChangeMeInDev123!';

const baseQuestion = {
  text: 'Overall satisfaction rating',
  type: 'RATING' as const,
  required: true,
};

describe('Lab 7 Part B: CR-01 closesAt Automatic Deadline Enforcement (AC-39..AC-42 / TEST-41..TEST-44)', () => {
  let ownerCookie: string[];
  let student1Cookie: string[];
  let student2Cookie: string[];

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

    const student1Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student1@pollipop.local', password: DEMO_PASSWORD });
    student1Cookie = student1Login.headers['set-cookie'] as unknown as string[];

    const student2Login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student2@pollipop.local', password: DEMO_PASSWORD });
    student2Cookie = student2Login.headers['set-cookie'] as unknown as string[];
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('TEST-41 (AC-39): POST /api/surveys validates and persists optional future ISO-8601 closesAt while preserving null/omitted behavior and RBAC', async () => {
    const futureIso = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    // (a) Valid future ISO-8601 closesAt -> 201 Created with persisted closesAt & isExpired: false
    const validRes = await request(app)
      .post('/api/surveys')
      .set('Cookie', ownerCookie)
      .send({
        title: '[TEST-41] Future Deadline Survey',
        description: 'Has valid future closesAt',
        mode: 'IDENTIFIED',
        closesAt: futureIso,
        questions: [baseQuestion],
      });
    expect(validRes.status).toBe(201);
    expect(validRes.body.closesAt).toBe(futureIso);
    expect(validRes.body.isExpired).toBe(false);

    // (b) Null and omitted closesAt -> 201 Created with closesAt: null & isExpired: false
    const nullRes = await request(app)
      .post('/api/surveys')
      .set('Cookie', ownerCookie)
      .send({
        title: '[TEST-41] Null Deadline Survey',
        mode: 'IDENTIFIED',
        closesAt: null,
        questions: [baseQuestion],
      });
    expect(nullRes.status).toBe(201);
    expect(nullRes.body.closesAt).toBeNull();
    expect(nullRes.body.isExpired).toBe(false);

    const omittedRes = await request(app)
      .post('/api/surveys')
      .set('Cookie', ownerCookie)
      .send({
        title: '[TEST-41] Omitted Deadline Survey',
        mode: 'IDENTIFIED',
        questions: [baseQuestion],
      });
    expect(omittedRes.status).toBe(201);
    expect(omittedRes.body.closesAt).toBeNull();
    expect(omittedRes.body.isExpired).toBe(false);

    // (c) Malformed, non-ISO, and invalid calendar rollover dates -> 400 VALIDATION_ERROR (field: "closesAt")
    for (const invalidClosesAt of [
      'not-a-date',
      '2027/12/31',
      'December 31, 2099',
      '2027-02-30T10:00:00Z',
    ]) {
      const malformedRes = await request(app)
        .post('/api/surveys')
        .set('Cookie', ownerCookie)
        .send({
          title: '[TEST-41] Malformed Deadline Survey',
          mode: 'IDENTIFIED',
          closesAt: invalidClosesAt,
          questions: [baseQuestion],
        });
      expect(malformedRes.status).toBe(400);
      expect(malformedRes.body.error.code).toBe('VALIDATION_ERROR');
      expect(malformedRes.body.error.details.some((d: any) => d.field === 'closesAt')).toBe(true);
    }

    // (d) Past timestamp -> 400 VALIDATION_ERROR (field: "closesAt")
    const pastIso = new Date(Date.now() - 60 * 1000).toISOString();
    const pastRes = await request(app)
      .post('/api/surveys')
      .set('Cookie', ownerCookie)
      .send({
        title: '[TEST-41] Past Deadline Survey',
        mode: 'IDENTIFIED',
        closesAt: pastIso,
        questions: [baseQuestion],
      });
    expect(pastRes.status).toBe(400);
    expect(pastRes.body.error.code).toBe('VALIDATION_ERROR');
    expect(pastRes.body.error.details.some((d: any) => d.field === 'closesAt')).toBe(true);

    // (d2) Exact current timestamp (closesAt === now) -> 400 VALIDATION_ERROR
    const fixedNow = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(fixedNow);
    const exactNowRes = await request(app)
      .post('/api/surveys')
      .set('Cookie', ownerCookie)
      .send({
        title: '[TEST-41] Exact Now Deadline Survey',
        mode: 'IDENTIFIED',
        closesAt: new Date(fixedNow).toISOString(),
        questions: [baseQuestion],
      });
    expect(exactNowRes.status).toBe(400);
    expect(exactNowRes.body.error.code).toBe('VALIDATION_ERROR');
    expect(exactNowRes.body.error.details.some((d: any) => d.field === 'closesAt')).toBe(true);

    // (e) RBAC: RESPONDENT still receives 403 FORBIDDEN
    const forbiddenRes = await request(app)
      .post('/api/surveys')
      .set('Cookie', student1Cookie)
      .send({
        title: '[TEST-41] Student Unauthorized Survey',
        mode: 'IDENTIFIED',
        closesAt: futureIso,
        questions: [baseQuestion],
      });
    expect(forbiddenRes.status).toBe(403);
    expect(forbiddenRes.body.error.code).toBe('FORBIDDEN');
  });

  it('TEST-42 (AC-40): POST /api/surveys/:id/publish rejects DRAFT survey when now >= closesAt (exact boundary & past) with 409 SURVEY_DEADLINE_PASSED', async () => {
    const futureIso = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
    const createRes = await request(app)
      .post('/api/surveys')
      .set('Cookie', ownerCookie)
      .send({
        title: '[TEST-42] Draft With Deadline',
        mode: 'IDENTIFIED',
        closesAt: futureIso,
        questions: [baseQuestion],
      });
    expect(createRes.status).toBe(201);
    const surveyId = createRes.body.id;

    // Exact boundary: now === closesAt
    const exactMs = Date.now();
    await prisma.survey.update({
      where: { id: surveyId },
      data: { closesAt: new Date(exactMs) },
    });
    vi.spyOn(Date, 'now').mockReturnValue(exactMs);

    const exactPubRes = await request(app)
      .post(`/api/surveys/${surveyId}/publish`)
      .set('Cookie', ownerCookie);
    expect(exactPubRes.status).toBe(409);
    expect(exactPubRes.body.error.code).toBe('SURVEY_DEADLINE_PASSED');
    expect(exactPubRes.body.error.message).toBe(
      'ไม่สามารถเผยแพร่แบบสอบถามที่เลยกำหนดเวลาปิดรับคำตอบแล้วได้'
    );

    vi.restoreAllMocks();

    // Past deadline: now > closesAt
    await prisma.survey.update({
      where: { id: surveyId },
      data: { closesAt: new Date(Date.now() - 60 * 1000) },
    });

    const pastPubRes = await request(app)
      .post(`/api/surveys/${surveyId}/publish`)
      .set('Cookie', ownerCookie);
    expect(pastPubRes.status).toBe(409);
    expect(pastPubRes.body.error.code).toBe('SURVEY_DEADLINE_PASSED');

    // Verify DB record remained DRAFT with publishedAt: null
    const dbSurvey = await prisma.survey.findUnique({ where: { id: surveyId } });
    expect(dbSurvey?.status).toBe('DRAFT');
    expect(dbSurvey?.publishedAt).toBeNull();
  });

  it('TEST-43 (AC-41): POST /api/surveys/:id/responses enforces exact boundary now >= closesAt with 409 SURVEY_EXPIRED and zero DB writes, while preserving active & null-deadline surveys', async () => {
    const futureIso = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();

    // (a) Active PUBLISHED survey with future closesAt (now < closesAt) -> 201 Created
    const activeCreate = await request(app)
      .post('/api/surveys')
      .set('Cookie', ownerCookie)
      .send({
        title: '[TEST-43] Active Future Survey',
        mode: 'IDENTIFIED',
        closesAt: futureIso,
        questions: [baseQuestion],
      });
    const activeSurveyId = activeCreate.body.id;
    const activeQ1Id = activeCreate.body.questions[0].id;
    await request(app).post(`/api/surveys/${activeSurveyId}/publish`).set('Cookie', ownerCookie);

    const activeSubmit = await request(app)
      .post(`/api/surveys/${activeSurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({ answers: [{ questionId: activeQ1Id, ratingValue: 5 }] });
    expect(activeSubmit.status).toBe(201);

    // (b1) Exact boundary now === closesAt -> 409 SURVEY_EXPIRED with 0 DB writes
    const boundaryCreate = await request(app)
      .post('/api/surveys')
      .set('Cookie', ownerCookie)
      .send({
        title: '[TEST-43] Exact Boundary Survey',
        mode: 'IDENTIFIED',
        closesAt: futureIso,
        questions: [baseQuestion],
      });
    const boundarySurveyId = boundaryCreate.body.id;
    const boundaryQ1Id = boundaryCreate.body.questions[0].id;
    await request(app).post(`/api/surveys/${boundarySurveyId}/publish`).set('Cookie', ownerCookie);

    const exactMs = Date.now();
    await prisma.survey.update({
      where: { id: boundarySurveyId },
      data: { closesAt: new Date(exactMs) },
    });
    vi.spyOn(Date, 'now').mockReturnValue(exactMs);

    const boundarySubmit = await request(app)
      .post(`/api/surveys/${boundarySurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({ answers: [{ questionId: boundaryQ1Id, ratingValue: 4 }] });
    expect(boundarySubmit.status).toBe(409);
    expect(boundarySubmit.body.error.code).toBe('SURVEY_EXPIRED');
    expect(boundarySubmit.body.error.message).toBe('แบบสอบถามนี้หมดเวลารับคำตอบแล้ว');

    vi.restoreAllMocks();

    // (b2) Past deadline now > closesAt -> 409 SURVEY_EXPIRED with 0 DB writes
    await prisma.survey.update({
      where: { id: boundarySurveyId },
      data: { closesAt: new Date(Date.now() - 60 * 1000) },
    });

    const pastSubmit = await request(app)
      .post(`/api/surveys/${boundarySurveyId}/responses`)
      .set('Cookie', student2Cookie)
      .send({ answers: [{ questionId: boundaryQ1Id, ratingValue: 3 }] });
    expect(pastSubmit.status).toBe(409);
    expect(pastSubmit.body.error.code).toBe('SURVEY_EXPIRED');
    expect(pastSubmit.body.error.message).toBe('แบบสอบถามนี้หมดเวลารับคำตอบแล้ว');

    const [respCount, partCount, ansCount] = await Promise.all([
      prisma.response.count({ where: { surveyId: boundarySurveyId } }),
      prisma.surveyParticipation.count({ where: { surveyId: boundarySurveyId } }),
      prisma.answer.count({ where: { questionId: boundaryQ1Id } }),
    ]);
    expect(respCount).toBe(0);
    expect(partCount).toBe(0);
    expect(ansCount).toBe(0);

    // (c) Preserved Sprint 1 manual-close survey (closesAt: null) -> 201 Created
    const nullCreate = await request(app)
      .post('/api/surveys')
      .set('Cookie', ownerCookie)
      .send({
        title: '[TEST-43] Manual Close Survey',
        mode: 'IDENTIFIED',
        questions: [baseQuestion],
      });
    const nullSurveyId = nullCreate.body.id;
    const nullQ1Id = nullCreate.body.questions[0].id;
    await request(app).post(`/api/surveys/${nullSurveyId}/publish`).set('Cookie', ownerCookie);

    const nullSubmit = await request(app)
      .post(`/api/surveys/${nullSurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({ answers: [{ questionId: nullQ1Id, ratingValue: 5 }] });
    expect(nullSubmit.status).toBe(201);

    // (d) Manually CLOSED survey still returns 409 SURVEY_NOT_OPEN (distinct from SURVEY_EXPIRED)
    await request(app).post(`/api/surveys/${boundarySurveyId}/close`).set('Cookie', ownerCookie);
    const closedSubmit = await request(app)
      .post(`/api/surveys/${boundarySurveyId}/responses`)
      .set('Cookie', student1Cookie)
      .send({ answers: [{ questionId: boundaryQ1Id, ratingValue: 5 }] });
    expect(closedSubmit.status).toBe(409);
    expect(closedSubmit.body.error.code).toBe('SURVEY_NOT_OPEN');
  });

  it('TEST-44 (AC-42): Survey read & lifecycle APIs expose closesAt and accurate computed isExpired for OWNER and RESPONDENT', async () => {
    const futureIso = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();

    const activeCreate = await request(app)
      .post('/api/surveys')
      .set('Cookie', ownerCookie)
      .send({
        title: '[TEST-44] Active DTO Survey',
        mode: 'IDENTIFIED',
        closesAt: futureIso,
        questions: [baseQuestion],
      });
    const activeId = activeCreate.body.id;

    const pubRes = await request(app)
      .post(`/api/surveys/${activeId}/publish`)
      .set('Cookie', ownerCookie);
    expect(pubRes.status).toBe(200);
    expect(pubRes.body.closesAt).toBe(futureIso);
    expect(pubRes.body.isExpired).toBe(false);

    const expiredCreate = await request(app)
      .post('/api/surveys')
      .set('Cookie', ownerCookie)
      .send({
        title: '[TEST-44] Expired DTO Survey',
        mode: 'IDENTIFIED',
        closesAt: futureIso,
        questions: [baseQuestion],
      });
    const expiredId = expiredCreate.body.id;
    await request(app).post(`/api/surveys/${expiredId}/publish`).set('Cookie', ownerCookie);

    const pastDate = new Date(Date.now() - 120 * 1000);
    await prisma.survey.update({
      where: { id: expiredId },
      data: { closesAt: pastDate },
    });

    // OWNER list & detail
    const ownerList = await request(app).get('/api/surveys').set('Cookie', ownerCookie);
    expect(ownerList.status).toBe(200);
    const ownerActive = ownerList.body.find((s: any) => s.id === activeId);
    const ownerExpired = ownerList.body.find((s: any) => s.id === expiredId);
    expect(ownerActive.closesAt).toBe(futureIso);
    expect(ownerActive.isExpired).toBe(false);
    expect(ownerExpired.closesAt).toBe(pastDate.toISOString());
    expect(ownerExpired.isExpired).toBe(true);

    const ownerDetail = await request(app).get(`/api/surveys/${expiredId}`).set('Cookie', ownerCookie);
    expect(ownerDetail.status).toBe(200);
    expect(ownerDetail.body.closesAt).toBe(pastDate.toISOString());
    expect(ownerDetail.body.isExpired).toBe(true);

    // RESPONDENT list & detail
    const respList = await request(app).get('/api/surveys').set('Cookie', student1Cookie);
    expect(respList.status).toBe(200);
    const respActive = respList.body.find((s: any) => s.id === activeId);
    const respExpired = respList.body.find((s: any) => s.id === expiredId);
    expect(respActive.closesAt).toBe(futureIso);
    expect(respActive.isExpired).toBe(false);
    expect(respExpired.closesAt).toBe(pastDate.toISOString());
    expect(respExpired.isExpired).toBe(true);

    const respDetail = await request(app).get(`/api/surveys/${expiredId}`).set('Cookie', student1Cookie);
    expect(respDetail.status).toBe(200);
    expect(respDetail.body.closesAt).toBe(pastDate.toISOString());
    expect(respDetail.body.isExpired).toBe(true);

    // Close DTO also exposes closesAt & isExpired
    const closeRes = await request(app)
      .post(`/api/surveys/${activeId}/close`)
      .set('Cookie', ownerCookie);
    expect(closeRes.status).toBe(200);
    expect(closeRes.body.closesAt).toBe(futureIso);
    expect(closeRes.body.isExpired).toBe(false);
  });
});
