// F-07: Unit tests for MULTIPLE_CHOICE & SHORT_TEXT validation and summary aggregation
// AC-53..AC-56 / TEST-55..TEST-58
// Contracts: docs/sprints/sprint-2/contracts.md v1.1 § 2.3
// Issue: #72

import { describe, it, expect } from 'vitest';
import { validateAnswersAgainstQuestions, SurveyQuestionWithOptions } from '../src/validation';
import { calculateSurveySummary } from '../src/summary';

describe('Feature F-07 Unit Tests: MULTIPLE_CHOICE & SHORT_TEXT Validation & Summary (AC-53..AC-56)', () => {
  const questions: SurveyQuestionWithOptions[] = [
    {
      id: 'q-mc-req',
      text: 'Select preferred lab tools',
      type: 'MULTIPLE_CHOICE',
      required: true,
      options: [
        { id: 'opt-a', text: 'VS Code' },
        { id: 'opt-b', text: 'Docker' },
        { id: 'opt-c', text: 'Postman' },
      ],
    },
    {
      id: 'q-st-req',
      text: 'Course feedback',
      type: 'SHORT_TEXT',
      required: true,
      options: [],
    },
    {
      id: 'q-st-opt',
      text: 'Optional comment',
      type: 'SHORT_TEXT',
      required: false,
      options: [],
    },
  ];

  it('TEST-55 / AC-53: validates MULTIPLE_CHOICE, deduplicates repeated optionIds, and rejects cross-question/empty required', () => {
    // Valid multi-select with duplicate optionId -> deduplicated
    const validRes = validateAnswersAgainstQuestions(questions, [
      { questionId: 'q-mc-req', selectedOptionIds: ['opt-a', 'opt-b', 'opt-a'] } as any,
      { questionId: 'q-st-req', textValue: 'Great course!' } as any,
    ]);
    expect(validRes.valid).toBe(true);
    if (validRes.valid) {
      const mc = validRes.normalizedAnswers.find((a) => a.questionId === 'q-mc-req') as any;
      expect(mc.selectedOptionIds).toEqual(['opt-a', 'opt-b']);
    }

    // Empty array on required MULTIPLE_CHOICE -> invalid
    const emptyRes = validateAnswersAgainstQuestions(questions, [
      { questionId: 'q-mc-req', selectedOptionIds: [] } as any,
      { questionId: 'q-st-req', textValue: 'Great course!' } as any,
    ]);
    expect(emptyRes.valid).toBe(false);

    // Invalid / cross-question optionId -> invalid
    const badOptRes = validateAnswersAgainstQuestions(questions, [
      { questionId: 'q-mc-req', selectedOptionIds: ['opt-a', 'opt-from-other-q'] } as any,
      { questionId: 'q-st-req', textValue: 'Great course!' } as any,
    ]);
    expect(badOptRes.valid).toBe(false);
  });

  it('TEST-57 / AC-55: validates SHORT_TEXT required non-empty, max 1000 chars, and skips optional whitespace', () => {
    // Whitespace-only on required SHORT_TEXT -> invalid
    const wsReq = validateAnswersAgainstQuestions(questions, [
      { questionId: 'q-mc-req', selectedOptionIds: ['opt-a'] } as any,
      { questionId: 'q-st-req', textValue: '   ' } as any,
    ]);
    expect(wsReq.valid).toBe(false);

    // Over 1000 chars -> invalid
    const tooLong = validateAnswersAgainstQuestions(questions, [
      { questionId: 'q-mc-req', selectedOptionIds: ['opt-a'] } as any,
      { questionId: 'q-st-req', textValue: 'a'.repeat(1001) } as any,
    ]);
    expect(tooLong.valid).toBe(false);

    // Wrong field type (ratingValue or optionId sent for SHORT_TEXT) -> invalid
    const wrongField = validateAnswersAgainstQuestions(questions, [
      { questionId: 'q-mc-req', selectedOptionIds: ['opt-a'] } as any,
      { questionId: 'q-st-req', ratingValue: 5 } as any,
    ]);
    expect(wrongField.valid).toBe(false);

    // Optional SHORT_TEXT with whitespace -> skipped (not stored)
    const optWs = validateAnswersAgainstQuestions(questions, [
      { questionId: 'q-mc-req', selectedOptionIds: ['opt-a'] } as any,
      { questionId: 'q-st-req', textValue: '  Good lab  ' } as any,
      { questionId: 'q-st-opt', textValue: '   ' } as any,
    ]);
    expect(optWs.valid).toBe(true);
    if (optWs.valid) {
      expect(optWs.normalizedAnswers.find((a) => a.questionId === 'q-st-opt')).toBeUndefined();
      const st = optWs.normalizedAnswers.find((a) => a.questionId === 'q-st-req') as any;
      expect(st.textValue).toBe('Good lab');
    }
  });

  it('TEST-56 & TEST-58 / AC-54 & AC-56: summary computes MULTIPLE_CHOICE (>100% total) and uniform { text }[] SHORT_TEXT without PII', () => {
    const summary = calculateSurveySummary({
      id: 's-1',
      title: 'F-07 Summary Test',
      status: 'PUBLISHED',
      mode: 'ANONYMOUS',
      questions: [
        {
          id: 'q-mc',
          text: 'Select tools',
          type: 'MULTIPLE_CHOICE',
          required: true,
          orderIndex: 0,
          options: [
            { id: 'o1', text: 'VS Code', orderIndex: 0 },
            { id: 'o2', text: 'Docker', orderIndex: 1 },
            { id: 'o3', text: 'Git', orderIndex: 2 },
          ],
        },
        {
          id: 'q-st',
          text: 'Comments',
          type: 'SHORT_TEXT',
          required: false,
          orderIndex: 1,
          options: [],
        },
      ],
      responses: [
        {
          id: 'r1',
          answers: [
            { questionId: 'q-mc', selectedOptionIds: ['o1', 'o2'] } as any,
            { questionId: 'q-st', textValue: 'Very helpful' } as any,
          ],
        },
        {
          id: 'r2',
          answers: [
            { questionId: 'q-mc', selectedOptionIds: ['o2', 'o3'] } as any,
            { questionId: 'q-st', textValue: 'More examples please' } as any,
          ],
        },
      ],
    });

    const mcQ = summary.questions[0] as any;
    expect(mcQ.type).toBe('MULTIPLE_CHOICE');
    expect(mcQ.multiple_select).toBe(true);
    // o1: 1/2 (50%), o2: 2/2 (100%), o3: 1/2 (50%) -> sum = 200%
    expect(mcQ.options.find((o: any) => o.optionId === 'o1')?.percentage).toBe(50);
    expect(mcQ.options.find((o: any) => o.optionId === 'o2')?.percentage).toBe(100);
    expect(mcQ.options.find((o: any) => o.optionId === 'o3')?.percentage).toBe(50);

    const stQ = summary.questions[1] as any;
    expect(stQ.type).toBe('SHORT_TEXT');
    expect(stQ.shortTextAnswers).toEqual([
      { text: 'Very helpful' },
      { text: 'More examples please' },
    ]);
    for (const entry of stQ.shortTextAnswers) {
      expect(Object.keys(entry)).toEqual(['text']);
    }
  });
});
