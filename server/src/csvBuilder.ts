/**
 * F-08: CSV Export Helper — Survey Results CSV Builder
 * Covers AC-57–AC-62 / TEST-59–TEST-64
 * RFC-4180 quoting + formula injection sanitization per contracts v1.1 §2.1
 */

export interface CsvQuestionRow {
  id: string;
  text: string;
  type: string;
  options: { id: string; text: string }[];
}

export interface CsvAnswerRow {
  questionId: string;
  optionId?: string | null;
  ratingValue?: number | null;
  textValue?: string | null;
  selectedOptionIds?: string[];
}

export interface CsvResponseRow {
  id: string;
  submittedAt: Date;
  respondentId?: string | null;
  respondentEmail?: string | null;
  respondentName?: string | null;
  answers: CsvAnswerRow[];
}

export interface CsvSurveyData {
  id: string;
  title: string;
  mode: string;
  questions: CsvQuestionRow[];
  responses: CsvResponseRow[];
}

/**
 * Sanitize a cell value for safe CSV output:
 * 1. Prefix formula-injection characters (=, +, -, @) with single quote
 * 2. Enclose in double-quotes if contains comma, double-quote, CR, or LF
 *    (RFC-4180 §2.6–2.7, with internal " escaped as "")
 */
export function sanitizeCsvCell(val: string | number | null | undefined): string {
  if (val === null || val === undefined) return '';
  let str = String(val);

  // Formula injection guard (AC-60)
  if (/^[=+\-@]/.test(str)) {
    str = "'" + str;
  }

  // RFC-4180 quoting: if cell contains comma, double-quote, CR, or LF — wrap in quotes
  if (/[,"\r\n]/.test(str)) {
    str = '"' + str.replace(/"/g, '""') + '"';
  }

  return str;
}

/**
 * Build a CSV row string from an array of cell values.
 */
function buildRow(cells: (string | number | null | undefined)[]): string {
  return cells.map(sanitizeCsvCell).join(',');
}

/**
 * Build Summary CSV (type=summary):
 * Header: Question,Type,Option/Metric,Count,Percentage
 * One row per option (SINGLE_CHOICE/MULTIPLE_CHOICE), or metric rows for RATING/SHORT_TEXT
 */
export function buildSummaryCsv(survey: CsvSurveyData, surveyId: string, dateStr: string): {
  content: string;
  filename: string;
} {
  const totalResponses = survey.responses.length;
  const lines: string[] = ['Question,Type,Option/Metric,Count,Percentage'];

  for (const q of survey.questions) {
    if (q.type === 'SINGLE_CHOICE' || q.type === 'MULTIPLE_CHOICE') {
      for (const opt of q.options) {
        let count = 0;
        if (q.type === 'SINGLE_CHOICE') {
          count = survey.responses.filter((r) =>
            r.answers.some((a) => a.questionId === q.id && a.optionId === opt.id)
          ).length;
        } else {
          // MULTIPLE_CHOICE — count responses where selectedOptionIds includes this opt
          count = survey.responses.filter((r) =>
            r.answers.some(
              (a) => a.questionId === q.id && Array.isArray(a.selectedOptionIds) && a.selectedOptionIds.includes(opt.id)
            )
          ).length;
        }
        const pct = totalResponses > 0 ? ((count / totalResponses) * 100).toFixed(2) + '%' : '0.00%';
        lines.push(buildRow([q.text, q.type, opt.text, count, pct]));
      }
    } else if (q.type === 'RATING') {
      const ratings = survey.responses
        .flatMap((r) => r.answers.filter((a) => a.questionId === q.id && a.ratingValue != null))
        .map((a) => a.ratingValue as number);
      const mean = ratings.length > 0 ? (ratings.reduce((s, v) => s + v, 0) / ratings.length).toFixed(2) : '';
      lines.push(buildRow([q.text, 'RATING', 'Mean', mean, '']));
      for (let star = 1; star <= 5; star++) {
        const c = ratings.filter((v) => v === star).length;
        const pct = ratings.length > 0 ? ((c / ratings.length) * 100).toFixed(2) + '%' : '0.00%';
        lines.push(buildRow([q.text, 'RATING', `${star} star`, c, pct]));
      }
    } else if (q.type === 'SHORT_TEXT') {
      const textAnswers = survey.responses.filter((r) =>
        r.answers.some((a) => a.questionId === q.id && a.textValue)
      ).length;
      lines.push(buildRow([q.text, 'SHORT_TEXT', 'Total responses', textAnswers, '']));
    }
  }

  return {
    content: lines.join('\r\n') + '\r\n',
    filename: `pollipop-survey-${surveyId}-summary-${dateStr}.csv`,
  };
}

/**
 * Build Raw CSV (type=raw):
 * IDENTIFIED: ResponseId,RespondentId,RespondentEmail,RespondentName,SubmittedAt,[QuestionTexts...]
 * ANONYMOUS:  ResponseId,Respondent,SubmittedAt,[QuestionTexts...]
 * Row ordering for ANONYMOUS is randomized (Fisher-Yates) to prevent re-identification.
 */
export function buildRawCsv(survey: CsvSurveyData, surveyId: string, dateStr: string): {
  content: string;
  filename: string;
} {
  const isAnonymous = survey.mode === 'ANONYMOUS';
  const questionHeaders = survey.questions.map((q) => q.text);

  let headerCells: string[];
  if (isAnonymous) {
    headerCells = ['ResponseId', 'Respondent', 'SubmittedAt', ...questionHeaders];
  } else {
    headerCells = ['ResponseId', 'RespondentId', 'RespondentEmail', 'RespondentName', 'SubmittedAt', ...questionHeaders];
  }

  const lines: string[] = [buildRow(headerCells)];

  // Shuffle responses for anonymous mode (Fisher-Yates)
  const responses = [...survey.responses];
  if (isAnonymous) {
    for (let i = responses.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [responses[i], responses[j]] = [responses[j], responses[i]];
    }
  }

  responses.forEach((r, idx) => {
    const answerCells = survey.questions.map((q) => {
      const answer = r.answers.find((a) => a.questionId === q.id);
      if (!answer) return '';

      if (q.type === 'SINGLE_CHOICE') {
        const opt = q.options.find((o) => o.id === answer.optionId);
        return opt ? opt.text : '';
      } else if (q.type === 'MULTIPLE_CHOICE') {
        const ids = answer.selectedOptionIds || [];
        return q.options.filter((o) => ids.includes(o.id)).map((o) => o.text).join('; ');
      } else if (q.type === 'RATING') {
        return answer.ratingValue != null ? String(answer.ratingValue) : '';
      } else if (q.type === 'SHORT_TEXT') {
        return answer.textValue || '';
      }
      return '';
    });

    let rowCells: (string | null | undefined)[];
    if (isAnonymous) {
      rowCells = [r.id, `Anonymous #${idx + 1}`, r.submittedAt.toISOString(), ...answerCells];
    } else {
      rowCells = [
        r.id,
        r.respondentId || '',
        r.respondentEmail || '',
        r.respondentName || '',
        r.submittedAt.toISOString(),
        ...answerCells,
      ];
    }
    lines.push(buildRow(rowCells));
  });

  return {
    content: lines.join('\r\n') + '\r\n',
    filename: `pollipop-survey-${surveyId}-raw-${dateStr}.csv`,
  };
}
