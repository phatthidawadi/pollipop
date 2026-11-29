import { z, ZodError } from 'zod';

export interface ValidationErrorDetail {
  field: string;
  message: string;
}

export function formatZodError(error: ZodError): ValidationErrorDetail[] {
  return error.issues.map((issue) => ({
    field: issue.path.join('.') || 'root',
    message: issue.message,
  }));
}

export const loginSchema = z.object({
  email: z
    .string({
      required_error: 'กรุณากรอกอีเมล',
      invalid_type_error: 'รูปแบบอีเมลไม่ถูกต้อง',
    })
    .trim()
    .min(1, 'กรุณากรอกอีเมล')
    .email('รูปแบบอีเมลไม่ถูกต้อง'),
  password: z
    .string({
      required_error: 'กรุณากรอกรหัสผ่าน',
      invalid_type_error: 'กรุณากรอกรหัสผ่าน',
    })
    .min(1, 'กรุณากรอกรหัสผ่าน'),
});

export const questionInputSchema = z
  .object({
    text: z
      .string({
        required_error: 'กรุณากรอกข้อความคำถาม',
        invalid_type_error: 'ข้อความคำถามต้องเป็นตัวอักษร',
      })
      .trim()
      .min(1, 'ข้อความคำถามต้องไม่ว่างเปล่า')
      .max(500, 'ข้อความคำถามต้องมีความยาวไม่เกิน 500 ตัวอักษร'),
    type: z.enum(['SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'RATING', 'SHORT_TEXT'], {
      required_error: 'กรุณาระบุประเภทคำถาม',
      invalid_type_error: 'ประเภทคำถามต้องเป็น SINGLE_CHOICE, MULTIPLE_CHOICE, RATING หรือ SHORT_TEXT เท่านั้น',
      message: 'ประเภทคำถามต้องเป็น SINGLE_CHOICE, MULTIPLE_CHOICE, RATING หรือ SHORT_TEXT เท่านั้น',
    }),
    required: z
      .boolean({
        invalid_type_error: 'ค่า required ต้องเป็น boolean',
      })
      .optional()
      .default(true),
    options: z
      .array(
        z
          .string({
            required_error: 'กรุณากรอกข้อความตัวเลือก',
            invalid_type_error: 'ข้อความตัวเลือกต้องเป็นตัวอักษร',
          })
          .trim()
          .min(1, 'ข้อความตัวเลือกต้องไม่ว่างเปล่า')
          .max(200, 'ข้อความตัวเลือกต้องยาวไม่เกิน 200 ตัวอักษร')
      )
      .optional(),
  })
  .superRefine((q, ctx) => {
    if (q.type === 'SINGLE_CHOICE' || q.type === 'MULTIPLE_CHOICE') {
      if (!q.options || q.options.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['options'],
          message: 'คำถามแบบตัวเลือกต้องมีตัวเลือกอย่างน้อย 2 ตัวเลือก',
        });
      } else if (q.options.length > 10) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['options'],
          message: 'คำถามแบบตัวเลือกมีตัวเลือกได้ไม่เกิน 10 ตัวเลือก',
        });
      }
    }
  });

const STRICT_ISO_8601_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(Z|([+-])(\d{2}):(\d{2}))$/;

export function parseStrictIso8601Timestamp(value: string): number | null {
  const match = STRICT_ISO_8601_REGEX.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  if (hour > 23 || minute > 59 || second > 59) return null;

  if (match[8] !== 'Z') {
    const tzHour = Number(match[10]);
    const tzMinute = Number(match[11]);
    if (tzHour > 23 || tzMinute > 59) return null;
  }

  // Reject calendar rollover dates such as 2027-02-30
  const calendarCheck = new Date(Date.UTC(year, month - 1, day));
  if (
    calendarCheck.getUTCFullYear() !== year ||
    calendarCheck.getUTCMonth() !== month - 1 ||
    calendarCheck.getUTCDate() !== day
  ) {
    return null;
  }

  const parsedMs = Date.parse(value);
  return Number.isNaN(parsedMs) ? null : parsedMs;
}

export function isSurveyExpired(
  closesAt: Date | string | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!closesAt) return false;
  const closesAtMs = closesAt instanceof Date ? closesAt.getTime() : Date.parse(closesAt);
  if (Number.isNaN(closesAtMs)) return false;
  return nowMs >= closesAtMs;
}

export const createSurveySchema = z.object({
  title: z
    .string({
      required_error: 'กรุณากรอกชื่อแบบสอบถาม',
      invalid_type_error: 'ชื่อแบบสอบถามต้องเป็นตัวอักษร',
    })
    .trim()
    .min(1, 'ชื่อแบบสอบถามต้องมีความยาวอย่างน้อย 1 ตัวอักษร')
    .max(200, 'ชื่อแบบสอบถามต้องมีความยาวไม่เกิน 200 ตัวอักษร'),
  description: z
    .string({
      invalid_type_error: 'คำอธิบายต้องเป็นตัวอักษร',
    })
    .trim()
    .max(1000, 'คำอธิบายต้องมีความยาวไม่เกิน 1000 ตัวอักษร')
    .nullable()
    .optional(),
  mode: z
    .enum(['IDENTIFIED', 'ANONYMOUS'], {
      invalid_type_error: 'โหมดแบบสอบถามต้องเป็น IDENTIFIED หรือ ANONYMOUS',
      message: 'โหมดแบบสอบถามต้องเป็น IDENTIFIED หรือ ANONYMOUS',
    })
    .optional()
    .default('IDENTIFIED'),
  targetDepartment: z.string().trim().max(100).nullable().optional(),
  closesAt: z
    .union([z.string(), z.null()], {
      invalid_type_error: 'วันเวลาปิดรับคำตอบต้องเป็นข้อความ ISO-8601 หรือ null',
    })
    .optional()
    .superRefine((val, ctx) => {
      if (val === undefined || val === null) return;
      const trimmed = val.trim();
      if (!trimmed) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'รูปแบบวันเวลาปิดรับคำตอบไม่ถูกต้อง (ต้องเป็น ISO-8601)',
        });
        return;
      }
      const parsedMs = parseStrictIso8601Timestamp(trimmed);
      if (parsedMs === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'รูปแบบวันเวลาปิดรับคำตอบไม่ถูกต้อง (ต้องเป็น ISO-8601 ที่ถูกต้องตามปฏิทิน)',
        });
        return;
      }
      if (parsedMs <= Date.now()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'วันเวลาปิดรับคำตอบต้องเป็นเวลาในอนาคต',
        });
      }
    }),
  questions: z
    .array(questionInputSchema, {
      required_error: 'กรุณาเพิ่มคำถามอย่างน้อย 1 ข้อ',
      invalid_type_error: 'รายการคำถามต้องเป็น Array',
    })
    .min(1, 'แบบสอบถามต้องมีคำถามอย่างน้อย 1 ข้อ')
    .max(50, 'แบบสอบถามมีคำถามได้ไม่เกิน 50 ข้อ'),
});

export function normalizeTargetDepartment(val: string | null | undefined): string | null {
  if (val === undefined || val === null) return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed.toUpperCase() === 'ALL') return null;
  return trimmed;
}

// F-05: updateSurveySchema — PUT /api/surveys/:id (AC-43–AC-46)
export const updateSurveySchema = z.object({
  title: z
    .string({
      required_error: 'กรุณากรอกชื่อแบบสอบถาม',
      invalid_type_error: 'ชื่อแบบสอบถามต้องเป็นตัวอักษร',
    })
    .trim()
    .min(1, 'ชื่อแบบสอบถามต้องมีความยาวอย่างน้อย 1 ตัวอักษร')
    .max(200, 'ชื่อแบบสอบถามต้องมีความยาวไม่เกิน 200 ตัวอักษร'),
  description: z
    .string({ invalid_type_error: 'คำอธิบายต้องเป็นตัวอักษร' })
    .trim()
    .max(1000, 'คำอธิบายต้องมีความยาวไม่เกิน 1000 ตัวอักษร')
    .nullable()
    .optional(),
  mode: z
    .enum(['IDENTIFIED', 'ANONYMOUS'], {
      invalid_type_error: 'โหมดแบบสอบถามต้องเป็น IDENTIFIED หรือ ANONYMOUS',
      message: 'โหมดแบบสอบถามต้องเป็น IDENTIFIED หรือ ANONYMOUS',
    })
    .optional()
    .default('IDENTIFIED'),
  targetDepartment: z.string().trim().max(100).nullable().optional(),
  closesAt: z
    .union([z.string(), z.null()], {
      invalid_type_error: 'วันเวลาปิดรับคำตอบต้องเป็นข้อความ ISO-8601 หรือ null',
    })
    .optional()
    .superRefine((val, ctx) => {
      if (val === undefined || val === null) return;
      const trimmed = val.trim();
      if (!trimmed) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'รูปแบบวันเวลาปิดรับคำตอบไม่ถูกต้อง (ต้องเป็น ISO-8601)' });
        return;
      }
      const parsedMs = parseStrictIso8601Timestamp(trimmed);
      if (parsedMs === null) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'รูปแบบวันเวลาปิดรับคำตอบไม่ถูกต้อง (ต้องเป็น ISO-8601 ที่ถูกต้องตามปฏิทิน)' });
        return;
      }
      if (parsedMs <= Date.now()) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'วันเวลาปิดรับคำตอบต้องเป็นเวลาในอนาคต' });
      }
    }),
  questions: z
    .array(questionInputSchema, {
      required_error: 'กรุณาเพิ่มคำถามอย่างน้อย 1 ข้อ',
      invalid_type_error: 'รายการคำถามต้องเป็น Array',
    })
    .min(1, 'แบบสอบถามต้องมีคำถามอย่างน้อย 1 ข้อ')
    .max(50, 'แบบสอบถามมีคำถามได้ไม่เกิน 50 ข้อ'),
});

export const submitResponsePayloadSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z
        .string({
          required_error: 'กรุณาระบุรหัสคำถาม (questionId)',
        })
        .min(1, 'กรุณาระบุรหัสคำถาม (questionId)'),
      optionId: z.string().nullable().optional(),
      selectedOptionIds: z.array(z.string()).nullable().optional(),
      ratingValue: z.number().nullable().optional(),
      textValue: z.string().nullable().optional(),
    }),
    {
      required_error: 'กรุณาส่งรายการคำตอบ (answers)',
      invalid_type_error: 'รายการคำตอบต้องเป็น Array',
    }
  ),
});

export interface SurveyQuestionWithOptions {
  id: string;
  text: string;
  type: string;
  required: boolean;
  options: { id: string; text: string }[];
}

export interface NormalizedAnswerInput {
  questionId: string;
  optionId: string | null;
  selectedOptionIds: string[];
  ratingValue: number | null;
  textValue: string | null;
}

export function validateAnswersAgainstQuestions(
  questions: SurveyQuestionWithOptions[],
  rawAnswers: {
    questionId: string;
    optionId?: string | null;
    selectedOptionIds?: string[] | null;
    ratingValue?: number | null;
    textValue?: string | null;
  }[]
): { valid: true; normalizedAnswers: NormalizedAnswerInput[] } | { valid: false; details: ValidationErrorDetail[] } {
  const details: ValidationErrorDetail[] = [];
  const questionMap = new Map(questions.map((q) => [q.id, q]));
  const answerByQuestionId = new Map<
    string,
    {
      index: number;
      optionId?: string | null;
      selectedOptionIds?: string[] | null;
      ratingValue?: number | null;
      textValue?: string | null;
    }
  >();

  rawAnswers.forEach((ans, idx) => {
    const q = questionMap.get(ans.questionId);
    if (!q) {
      details.push({
        field: `answers.${idx}.questionId`,
        message: 'ไม่พบคำถามที่ระบุในแบบสอบถามนี้',
      });
      return;
    }
    if (answerByQuestionId.has(ans.questionId)) {
      details.push({
        field: `answers.${idx}.questionId`,
        message: 'ห้ามส่งคำตอบซ้ำในคำถามข้อเดียวกัน',
      });
      return;
    }
    answerByQuestionId.set(ans.questionId, { index: idx, ...ans });
  });

  const normalizedAnswers: NormalizedAnswerInput[] = [];

  for (const q of questions) {
    const submitted = answerByQuestionId.get(q.id);
    const hasOption = submitted?.optionId !== undefined && submitted?.optionId !== null && submitted?.optionId !== '';
    const hasSelectedOptions = Array.isArray(submitted?.selectedOptionIds) && submitted.selectedOptionIds.length > 0;
    const hasRating = submitted?.ratingValue !== undefined && submitted?.ratingValue !== null;
    const trimmedText = typeof submitted?.textValue === 'string' ? submitted.textValue.trim() : '';
    const hasText = trimmedText.length > 0;

    if (!hasOption && !hasSelectedOptions && !hasRating && !hasText) {
      if (q.required) {
        details.push({
          field: submitted ? `answers.${submitted.index}` : `questions.${q.id}`,
          message: `กรุณาตอบคำถามข้อบังคับ: "${q.text}"`,
        });
      }
      // For required: false, skipping or sending null/empty/whitespace is allowed (BR-09 / AC-26 / F-07)
      continue;
    }

    if (q.type === 'SINGLE_CHOICE') {
      if (!hasOption || typeof submitted?.optionId !== 'string') {
        details.push({
          field: `answers.${submitted?.index ?? 0}.optionId`,
          message: 'กรุณาเลือกตัวเลือกสำหรับคำถามแบบตัวเลือกเดียว',
        });
        continue;
      }
      const validOptionIds = new Set(q.options.map((opt) => opt.id));
      if (!validOptionIds.has(submitted.optionId)) {
        details.push({
          field: `answers.${submitted.index}.optionId`,
          message: 'ตัวเลือกที่ระบุไม่ตรงกับคำถามข้อนี้',
        });
        continue;
      }
      normalizedAnswers.push({
        questionId: q.id,
        optionId: submitted.optionId,
        selectedOptionIds: [],
        ratingValue: null,
        textValue: null,
      });
    } else if (q.type === 'MULTIPLE_CHOICE') {
      if (!hasSelectedOptions || !Array.isArray(submitted?.selectedOptionIds)) {
        details.push({
          field: `answers.${submitted?.index ?? 0}.selectedOptionIds`,
          message: 'กรุณาเลือกตัวเลือกอย่างน้อย 1 ตัวเลือกสำหรับคำถามแบบหลายตัวเลือก',
        });
        continue;
      }
      const validOptionIds = new Set(q.options.map((opt) => opt.id));
      const invalidOpt = submitted.selectedOptionIds.find((optId) => !validOptionIds.has(optId));
      if (invalidOpt) {
        details.push({
          field: `answers.${submitted.index}.selectedOptionIds`,
          message: 'ตัวเลือกที่ระบุไม่ตรงกับคำถามข้อนี้',
        });
        continue;
      }
      // Deduplicate repeated optionIds per F-07 contracts v1.1
      const deduped = Array.from(new Set(submitted.selectedOptionIds));
      normalizedAnswers.push({
        questionId: q.id,
        optionId: null,
        selectedOptionIds: deduped,
        ratingValue: null,
        textValue: null,
      });
    } else if (q.type === 'RATING') {
      const rating = submitted?.ratingValue;
      if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
        details.push({
          field: `answers.${submitted?.index ?? 0}.ratingValue`,
          message: 'คะแนนความพึงพอใจต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 5 เท่านั้น',
        });
        continue;
      }
      normalizedAnswers.push({
        questionId: q.id,
        optionId: null,
        selectedOptionIds: [],
        ratingValue: rating,
        textValue: null,
      });
    } else if (q.type === 'SHORT_TEXT') {
      if (hasSelectedOptions || hasOption || hasRating || !hasText) {
        details.push({
          field: `answers.${submitted?.index ?? 0}.textValue`,
          message: 'คำถามแบบข้อความสั้นต้องส่งคำตอบเป็น textValue เท่านั้น',
        });
        continue;
      }
      if (trimmedText.length > 1000) {
        details.push({
          field: `answers.${submitted?.index ?? 0}.textValue`,
          message: 'คำตอบข้อความสั้นต้องมีความยาวไม่เกิน 1,000 ตัวอักษร',
        });
        continue;
      }
      normalizedAnswers.push({
        questionId: q.id,
        optionId: null,
        selectedOptionIds: [],
        ratingValue: null,
        textValue: trimmedText,
      });
    }
  }

  if (details.length > 0) {
    return { valid: false, details };
  }

  return { valid: true, normalizedAnswers };
}

