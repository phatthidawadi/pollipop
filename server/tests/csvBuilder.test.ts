import { describe, it, expect } from 'vitest';
import { sanitizeCsvCell, buildSummaryCsv, buildRawCsv, CsvSurveyData } from '../src/csvBuilder';

describe('csvBuilder unit tests (F-08 / AC-57..AC-60)', () => {
  it('sanitizeCsvCell prefixes formula injection characters (=, +, -, @) and quotes RFC-4180 characters', () => {
    expect(sanitizeCsvCell('=SUM(A1:A10)')).toBe("'=SUM(A1:A10)");
    expect(sanitizeCsvCell('+1+1')).toBe("'+1+1");
    expect(sanitizeCsvCell('-cmd')).toBe("'-cmd");
    expect(sanitizeCsvCell('@evil')).toBe("'@evil");
    expect(sanitizeCsvCell('hello, world')).toBe('"hello, world"');
    expect(sanitizeCsvCell('say "hi"')).toBe('"say ""hi"""');
    expect(sanitizeCsvCell('=CMD("a,b")')).toBe('"\'=CMD(""a,b"")"');
    expect(sanitizeCsvCell(null)).toBe('');
  });

  const sampleSurvey: CsvSurveyData = {
    id: 'survey-1',
    title: 'Course Eval',
    mode: 'IDENTIFIED',
    questions: [
      {
        id: 'q1',
        text: 'How effective were the lectures?',
        type: 'SINGLE_CHOICE',
        options: [
          { id: 'o1', text: 'Excellent' },
          { id: 'o2', text: 'Good' },
        ],
      },
      {
        id: 'q2',
        text: 'Overall rating',
        type: 'RATING',
        options: [],
      },
      {
        id: 'q3',
        text: 'Comments',
        type: 'SHORT_TEXT',
        options: [],
      },
    ],
    responses: [
      {
        id: 'r1',
        submittedAt: new Date('2026-11-29T10:00:00.000Z'),
        respondentId: 'u1',
        respondentEmail: 'student1@pollipop.local',
        respondentName: 'Student One',
        answers: [
          { questionId: 'q1', optionId: 'o1' },
          { questionId: 'q2', ratingValue: 5 },
          { questionId: 'q3', textValue: '=SUM(A1:A10)' },
        ],
      },
      {
        id: 'r2',
        submittedAt: new Date('2026-11-29T11:00:00.000Z'),
        respondentId: 'u2',
        respondentEmail: 'student2@pollipop.local',
        respondentName: 'Student Two',
        answers: [
          { questionId: 'q1', optionId: 'o2' },
          { questionId: 'q2', ratingValue: 3 },
          { questionId: 'q3', textValue: 'Great, thanks!' },
        ],
      },
    ],
  };

  it('buildSummaryCsv produces expected header, counts, percentages, and rating mean', () => {
    const { content, filename } = buildSummaryCsv(sampleSurvey, 'survey-1', '20261129');
    expect(filename).toBe('pollipop-survey-survey-1-summary-20261129.csv');
    expect(content).toContain('Question,Type,Option/Metric,Count,Percentage');
    expect(content).toContain('How effective were the lectures?,SINGLE_CHOICE,Excellent,1,50.00%');
    expect(content).toContain('How effective were the lectures?,SINGLE_CHOICE,Good,1,50.00%');
    expect(content).toContain('Overall rating,RATING,Mean,4.00,');
    expect(content).toContain('Comments,SHORT_TEXT,Total responses,2,');
  });

  it('buildRawCsv IDENTIFIED includes RespondentEmail/Name and sanitizes injection + commas', () => {
    const { content, filename } = buildRawCsv(sampleSurvey, 'survey-1', '20261129');
    expect(filename).toBe('pollipop-survey-survey-1-raw-20261129.csv');
    expect(content).toContain('ResponseId,RespondentId,RespondentEmail,RespondentName,SubmittedAt');
    expect(content).toContain('student1@pollipop.local');
    expect(content).toContain("'=SUM(A1:A10)");
    expect(content).toContain('"Great, thanks!"');
  });

  it('buildRawCsv ANONYMOUS removes PII columns and uses Anonymous #N', () => {
    const anonSurvey: CsvSurveyData = {
      ...sampleSurvey,
      mode: 'ANONYMOUS',
      responses: sampleSurvey.responses.map((r) => ({
        ...r,
        respondentId: null,
        respondentEmail: null,
        respondentName: null,
      })),
    };
    const { content } = buildRawCsv(anonSurvey, 'survey-1', '20261129');
    expect(content).toContain('ResponseId,Respondent,SubmittedAt');
    expect(content).not.toContain('RespondentEmail');
    expect(content).not.toContain('RespondentName');
    expect(content).not.toContain('student1@pollipop.local');
    expect(content).toContain('Anonymous #1');
    expect(content).toContain('Anonymous #2');
  });
});
