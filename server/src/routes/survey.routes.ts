import { Router, Request, Response } from 'express';
import { prisma } from '../prisma';
import { requireAuth, requireRole, setNoStoreHeaders } from '../auth';
import { createSurveySchema, updateSurveySchema, normalizeTargetDepartment, formatZodError, isSurveyExpired } from '../validation';
import { buildSummaryCsv, buildRawCsv } from '../csvBuilder';
import { submitSurveyResponseHandler } from './response.routes';
import { calculateSurveySummary } from '../summary';

export const surveyRouter = Router();

// F-02: POST /api/surveys (AC-09, AC-10, AC-11, AC-12, AC-13 / TEST-09..TEST-13)
surveyRouter.post('/', requireAuth, requireRole('OWNER'), async (req: Request, res: Response) => {
  setNoStoreHeaders(res);

  const parsed = createSurveySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'ข้อมูลการสร้างแบบสอบถามไม่ถูกต้อง',
        details: formatZodError(parsed.error),
      },
    });
  }

  const { title, description, mode, targetDepartment, closesAt, questions } = parsed.data;
  const ownerId = req.user!.id;
  const parsedClosesAt = closesAt ? new Date(closesAt) : null;
  const normalizedDept = normalizeTargetDepartment(targetDepartment);

  try {
    const survey = await prisma.$transaction(async (tx) => {
      const createdSurvey = await tx.survey.create({
        data: {
          title,
          description: description || null,
          mode: mode || 'IDENTIFIED',
          status: 'DRAFT',
          targetDepartment: normalizedDept,
          closesAt: parsedClosesAt,
          ownerId,
        },
      });

      for (let qIdx = 0; qIdx < questions.length; qIdx++) {
        const q = questions[qIdx];
        const createdQuestion = await tx.question.create({
          data: {
            surveyId: createdSurvey.id,
            text: q.text,
            type: q.type,
            required: q.required ?? true,
            orderIndex: qIdx,
          },
        });

        if ((q.type === 'SINGLE_CHOICE' || q.type === 'MULTIPLE_CHOICE') && q.options && q.options.length > 0) {
          for (let optIdx = 0; optIdx < q.options.length; optIdx++) {
            await tx.choiceOption.create({
              data: {
                questionId: createdQuestion.id,
                text: q.options[optIdx],
                orderIndex: optIdx,
              },
            });
          }
        }
      }

      return await tx.survey.findUnique({
        where: { id: createdSurvey.id },
        include: {
          questions: {
            include: { options: { orderBy: { orderIndex: 'asc' } } },
            orderBy: { orderIndex: 'asc' },
          },
        },
      });
    });

    return res.status(201).json({
      ...survey,
      isExpired: isSurveyExpired(survey?.closesAt),
    });
  } catch (error) {
    console.error('Failed to create survey:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'เกิดข้อผิดพลาดในการสร้างแบบสอบถาม',
      },
    });
  }
});

// F-02: GET /api/surveys (AC-17, AC-18 / TEST-17, TEST-18)
surveyRouter.get('/', requireAuth, async (req: Request, res: Response) => {
  setNoStoreHeaders(res);
  const currentUser = req.user!;

  try {
    if (currentUser.role === 'OWNER') {
      const surveys = await prisma.survey.findMany({
        where: { ownerId: currentUser.id },
        include: {
          _count: {
            select: { responses: true, questions: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      const result = surveys.map((s) => ({
        id: s.id,
        title: s.title,
        description: s.description,
        status: s.status,
        mode: s.mode,
        targetDepartment: s.targetDepartment,
        closesAt: s.closesAt,
        isExpired: isSurveyExpired(s.closesAt),
        createdAt: s.createdAt,
        responseCount: s._count.responses,
        questionCount: s._count.questions,
      }));

      return res.status(200).json(result);
    } else {
      // RESPONDENT: PUBLISHED and CLOSED surveys matching department eligibility (AC-18, AC-51 / F-07)
      const surveys = await prisma.survey.findMany({
        where: {
          status: { in: ['PUBLISHED', 'CLOSED'] },
          OR: [{ targetDepartment: null }, { targetDepartment: currentUser.department }],
        },
        include: {
          _count: {
            select: { questions: true },
          },
          participations: {
            where: { userId: currentUser.id },
          },
          responses: {
            where: { respondentId: currentUser.id },
            select: { id: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      const result = surveys.map((s) => {
        const hasParticipated = s.participations.length > 0 || s.responses.length > 0;
        const responseId = s.responses.length > 0 ? s.responses[0].id : null;

        return {
          id: s.id,
          title: s.title,
          description: s.description,
          status: s.status,
          mode: s.mode,
          targetDepartment: s.targetDepartment,
          closesAt: s.closesAt,
          isExpired: isSurveyExpired(s.closesAt),
          createdAt: s.createdAt,
          questionCount: s._count.questions,
          answered: hasParticipated,
          responseId,
        };
      });

      return res.status(200).json(result);
    }
  } catch (error) {
    console.error('Failed to list surveys:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'เกิดข้อผิดพลาดในการดึงรายการแบบสอบถาม',
      },
    });
  }
});

// F-02: GET /api/surveys/:id (AC-16, AC-19 / TEST-16, TEST-19)
surveyRouter.get('/:id', requireAuth, async (req: Request, res: Response) => {
  setNoStoreHeaders(res);
  const { id } = req.params;
  const currentUser = req.user!;

  try {
    const survey = await prisma.survey.findUnique({
      where: { id },
      include: {
        questions: {
          include: {
            options: { orderBy: { orderIndex: 'asc' } },
          },
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    if (!survey) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'ไม่พบแบบสอบถามที่ระบุ',
        },
      });
    }

    if (currentUser.role === 'OWNER') {
      if (survey.ownerId !== currentUser.id) {
        return res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'คุณไม่มีสิทธิ์เข้าถึงแบบสอบถามนี้',
          },
        });
      }
      return res.status(200).json({
        ...survey,
        isExpired: isSurveyExpired(survey.closesAt),
      });
    } else {
      // RESPONDENT: Hide DRAFT surveys (BR-07 / AC-19)
      if (survey.status === 'DRAFT') {
        return res.status(404).json({
          error: {
            code: 'NOT_FOUND',
            message: 'ไม่พบแบบสอบถามที่ระบุ',
          },
        });
      }

      // F-07 (AC-52): Department eligibility guard
      if (survey.targetDepartment && survey.targetDepartment !== currentUser.department) {
        return res.status(403).json({
          error: {
            code: 'DEPARTMENT_INELIGIBLE',
            message: 'แบบสอบถามนี้จำกัดสิทธิ์เฉพาะภาควิชาที่กำหนดเท่านั้น',
          },
        });
      }

      // Annotate respondent participation & own responseId (DEF-P-02 / Issue #51, preserves AC-36)
      const [participation, ownResponse] = await Promise.all([
        prisma.surveyParticipation.findFirst({
          where: { surveyId: survey.id, userId: currentUser.id },
          select: { id: true },
        }),
        prisma.response.findFirst({
          where: { surveyId: survey.id, respondentId: currentUser.id },
          select: { id: true },
        }),
      ]);

      return res.status(200).json({
        ...survey,
        isExpired: isSurveyExpired(survey.closesAt),
        answered: Boolean(participation || ownResponse),
        responseId: ownResponse ? ownResponse.id : null,
      });
    }
  } catch (error) {
    console.error('Failed to get survey details:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'เกิดข้อผิดพลาดในการดึงรายละเอียดแบบสอบถาม',
      },
    });
  }
});

// F-05: PUT /api/surveys/:id — Edit Draft Survey (AC-43–AC-46 / TEST-45–TEST-48)
surveyRouter.put('/:id', requireAuth, requireRole('OWNER'), async (req: Request, res: Response) => {
  setNoStoreHeaders(res);
  const { id } = req.params;
  const currentUser = req.user!;

  const parsed = updateSurveySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'ข้อมูลการแก้ไขแบบสอบถามไม่ถูกต้อง',
        details: formatZodError(parsed.error),
      },
    });
  }

  const { title, description, mode, targetDepartment, closesAt, questions } = parsed.data;

  try {
    const survey = await prisma.survey.findUnique({ where: { id } });

    if (!survey) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'ไม่พบแบบสอบถามที่ระบุ' } });
    }

    if (survey.ownerId !== currentUser.id) {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'คุณไม่มีสิทธิ์แก้ไขแบบสอบถามนี้' } });
    }

    if (survey.status !== 'DRAFT') {
      return res.status(409).json({
        error: { code: 'SURVEY_NOT_DRAFT', message: 'สามารถแก้ไขได้เฉพาะแบบสอบถามที่อยู่ในสถานะฉบับร่าง (DRAFT) เท่านั้น' },
      });
    }

    const parsedClosesAt = closesAt ? new Date(closesAt) : null;
    const normalizedDept = normalizeTargetDepartment(targetDepartment);

    const updated = await prisma.$transaction(async (tx) => {
      await tx.survey.update({
        where: { id },
        data: {
          title,
          description: description ?? null,
          mode: mode ?? 'IDENTIFIED',
          targetDepartment: normalizedDept,
          closesAt: parsedClosesAt,
        },
      });

      await tx.question.deleteMany({ where: { surveyId: id } });

      for (let qIdx = 0; qIdx < questions.length; qIdx++) {
        const q = questions[qIdx];
        const createdQuestion = await tx.question.create({
          data: {
            surveyId: id,
            text: q.text,
            type: q.type,
            required: q.required ?? true,
            orderIndex: qIdx,
          },
        });

        if ((q.type === 'SINGLE_CHOICE' || q.type === 'MULTIPLE_CHOICE') && q.options && q.options.length > 0) {
          for (let optIdx = 0; optIdx < q.options.length; optIdx++) {
            await tx.choiceOption.create({
              data: { questionId: createdQuestion.id, text: q.options[optIdx], orderIndex: optIdx },
            });
          }
        }
      }

      return tx.survey.findUnique({
        where: { id },
        include: {
          questions: {
            include: { options: { orderBy: { orderIndex: 'asc' } } },
            orderBy: { orderIndex: 'asc' },
          },
        },
      });
    });

    return res.status(200).json({
      ...updated,
      isExpired: isSurveyExpired(updated?.closesAt),
    });
  } catch (error) {
    console.error('Failed to update survey:', error);
    return res.status(500).json({
      error: { code: 'INTERNAL_SERVER_ERROR', message: 'เกิดข้อผิดพลาดในการแก้ไขแบบสอบถาม' },
    });
  }
});

// F-02: POST /api/surveys/:id/publish (AC-14, AC-15, AC-16 / TEST-14..TEST-16)
surveyRouter.post('/:id/publish', requireAuth, requireRole('OWNER'), async (req: Request, res: Response) => {
  setNoStoreHeaders(res);
  const { id } = req.params;
  const currentUser = req.user!;

  try {
    const survey = await prisma.survey.findUnique({
      where: { id },
    });

    if (!survey) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'ไม่พบแบบสอบถามที่ระบุ',
        },
      });
    }

    if (survey.ownerId !== currentUser.id) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'คุณไม่มีสิทธิ์เผยแพร่แบบสอบถามนี้',
        },
      });
    }

    if (survey.status !== 'DRAFT') {
      return res.status(409).json({
        error: {
          code: 'INVALID_STATE_TRANSITION',
          message: 'แบบสอบถามต้องอยู่ในสถานะฉบับร่าง (DRAFT) ก่อนทำการเผยแพร่',
        },
      });
    }

    if (isSurveyExpired(survey.closesAt)) {
      return res.status(409).json({
        error: {
          code: 'SURVEY_DEADLINE_PASSED',
          message: 'ไม่สามารถเผยแพร่แบบสอบถามที่เลยกำหนดเวลาปิดรับคำตอบแล้วได้',
        },
      });
    }

    const updated = await prisma.survey.update({
      where: { id },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date(),
      },
      include: {
        questions: {
          include: { options: { orderBy: { orderIndex: 'asc' } } },
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    return res.status(200).json({
      ...updated,
      isExpired: isSurveyExpired(updated.closesAt),
    });
  } catch (error) {
    console.error('Failed to publish survey:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'เกิดข้อผิดพลาดในการเผยแพร่แบบสอบถาม',
      },
    });
  }
});

// F-02: POST /api/surveys/:id/close (AC-22, AC-35 / TEST-22, TEST-35)
surveyRouter.post('/:id/close', requireAuth, requireRole('OWNER'), async (req: Request, res: Response) => {
  setNoStoreHeaders(res);
  const { id } = req.params;
  const currentUser = req.user!;

  try {
    const survey = await prisma.survey.findUnique({
      where: { id },
    });

    if (!survey) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'ไม่พบแบบสอบถามที่ระบุ',
        },
      });
    }

    if (survey.ownerId !== currentUser.id) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'คุณไม่มีสิทธิ์ปิดรับคำตอบแบบสอบถามนี้',
        },
      });
    }

    if (survey.status !== 'PUBLISHED') {
      return res.status(409).json({
        error: {
          code: 'INVALID_STATE_TRANSITION',
          message: 'แบบสอบถามต้องอยู่ในสถานะเผยแพร่ (PUBLISHED) ก่อนทำการปิดรับคำตอบ',
        },
      });
    }

    const updated = await prisma.survey.update({
      where: { id },
      data: {
        status: 'CLOSED',
        closedAt: new Date(),
      },
      include: {
        questions: {
          include: { options: { orderBy: { orderIndex: 'asc' } } },
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    return res.status(200).json({
      ...updated,
      isExpired: isSurveyExpired(updated.closesAt),
    });
  } catch (error) {
    console.error('Failed to close survey:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'เกิดข้อผิดพลาดในการปิดรับคำตอบแบบสอบถาม',
      },
    });
  }
});

// F-03: POST /api/surveys/:id/responses (AC-20..AC-26, AC-36 / TEST-20..TEST-26, TEST-36, TEST-37)
surveyRouter.post('/:id/responses', requireAuth, requireRole('RESPONDENT'), submitSurveyResponseHandler);

// F-04: GET /api/surveys/:id/summary (AC-30..AC-34 / TEST-30..TEST-34)
surveyRouter.get('/:id/summary', requireAuth, requireRole('OWNER'), async (req: Request, res: Response) => {
  setNoStoreHeaders(res);
  const { id } = req.params;
  const currentUser = req.user!;

  try {
    const survey = await prisma.survey.findUnique({
      where: { id },
      include: {
        questions: {
          include: {
            options: { orderBy: { orderIndex: 'asc' } },
          },
          orderBy: { orderIndex: 'asc' },
        },
        responses: {
          include: {
            answers: true,
          },
          orderBy: { submittedAt: 'asc' },
        },
      },
    });

    if (!survey) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'ไม่พบแบบสอบถามที่ระบุ',
        },
      });
    }

    // BR-04 / AC-32: Ownership isolation - only authoring OWNER can view results
    if (survey.ownerId !== currentUser.id) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'คุณไม่มีสิทธิ์เข้าถึงผลสรุปของแบบสอบถามนี้',
        },
      });
    }

    const summary = calculateSurveySummary(survey);
    return res.status(200).json(summary);
  } catch (error) {
    console.error('Failed to get survey summary:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'เกิดข้อผิดพลาดในการดึงผลสรุปของแบบสอบถาม',
      },
    });
  }
});

// F-08: GET /api/surveys/:id/export?type=summary|raw (AC-57..AC-62 / TEST-59..TEST-64)
surveyRouter.get('/:id/export', requireAuth, requireRole('OWNER'), async (req: Request, res: Response) => {
  setNoStoreHeaders(res);
  const { id } = req.params;
  const currentUser = req.user!;
  const exportType = req.query.type;

  if (exportType !== 'summary' && exportType !== 'raw') {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'กรุณาระบุพารามิเตอร์ type เป็น summary หรือ raw เท่านั้น',
      },
    });
  }

  try {
    const survey = await prisma.survey.findUnique({
      where: { id },
      include: {
        questions: {
          include: {
            options: { orderBy: { orderIndex: 'asc' } },
          },
          orderBy: { orderIndex: 'asc' },
        },
        responses: {
          include: {
            answers: true,
            respondent: {
              select: { id: true, email: true, name: true },
            },
          },
          orderBy: { submittedAt: 'asc' },
        },
      },
    });

    if (!survey) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'ไม่พบแบบสอบถามที่ระบุ',
        },
      });
    }

    if (survey.ownerId !== currentUser.id) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'คุณไม่มีสิทธิ์ส่งออกข้อมูลแบบสอบถามนี้',
        },
      });
    }

    const csvData = {
      id: survey.id,
      title: survey.title,
      mode: survey.mode,
      questions: survey.questions.map((q) => ({
        id: q.id,
        text: q.text,
        type: q.type,
        options: q.options.map((o) => ({ id: o.id, text: o.text })),
      })),
      responses: survey.responses.map((r) => ({
        id: r.id,
        submittedAt: r.submittedAt,
        respondentId: r.respondentId,
        respondentEmail: r.respondent?.email ?? null,
        respondentName: r.respondent?.name ?? null,
        answers: r.answers.map((a) => ({
          questionId: a.questionId,
          optionId: a.optionId,
          ratingValue: a.ratingValue,
          textValue: a.textValue,
          selectedOptionIds: (a as { selectedOptionIds?: string[] }).selectedOptionIds ?? [],
        })),
      })),
    };

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const result =
      exportType === 'summary'
        ? buildSummaryCsv(csvData, survey.id, dateStr)
        : buildRawCsv(csvData, survey.id, dateStr);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    return res.status(200).send(`\uFEFF${result.content}`);
  } catch (error) {
    console.error('Failed to export survey CSV:', error);
    return res.status(500).json({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'เกิดข้อผิดพลาดในการส่งออกไฟล์ CSV',
      },
    });
  }
});



