import { describe, it, expect } from 'vitest';
import {
  filterNoticeBoardSurveys,
  getCalendarSurveyPins,
  get24hReminderSurveys,
  CozySurveyInput,
} from './cozySurveyHelpers';

const NOW_MS = Date.parse('2026-11-29T12:00:00.000Z');
const IN_2_HOURS = new Date(NOW_MS + 2 * 60 * 60 * 1000).toISOString();
const IN_30_HOURS = new Date(NOW_MS + 30 * 60 * 60 * 1000).toISOString();
const PAST_1_HOUR = new Date(NOW_MS - 1 * 60 * 60 * 1000).toISOString();

describe('Feature F-06: Cozy UI Real-Data Wiring, Calendar Pins & 24h In-App Reminder (AC-47..AC-49)', () => {
  it('TEST-49 / AC-47: NoticeBoard renders eligible PUBLISHED and answered CLOSED surveys, never DRAFT or ineligible', () => {
    const surveys: CozySurveyInput[] = [
      {
        id: 's-draft',
        title: 'Draft Survey',
        description: null,
        mode: 'IDENTIFIED',
        status: 'DRAFT',
        targetDepartment: null,
        closesAt: IN_30_HOURS,
        isExpired: false,
        questionCount: 2,
        answered: false,
        responseId: null,
      },
      {
        id: 's-pub',
        title: 'Open Survey',
        description: null,
        mode: 'ANONYMOUS',
        status: 'PUBLISHED',
        targetDepartment: 'CPE',
        closesAt: IN_30_HOURS,
        isExpired: false,
        questionCount: 3,
        answered: false,
        responseId: null,
      },
      {
        id: 's-closed-answered',
        title: 'Answered Closed Survey',
        description: null,
        mode: 'IDENTIFIED',
        status: 'CLOSED',
        targetDepartment: null,
        closesAt: null,
        isExpired: false,
        questionCount: 1,
        answered: true,
        responseId: 'resp-1',
      },
      {
        id: 's-closed-unanswered',
        title: 'Closed Unanswered Survey',
        description: null,
        mode: 'IDENTIFIED',
        status: 'CLOSED',
        targetDepartment: null,
        closesAt: null,
        isExpired: false,
        questionCount: 1,
        answered: false,
        responseId: null,
      },
      {
        id: 's-other-dept',
        title: 'ECE Only Survey',
        description: null,
        mode: 'IDENTIFIED',
        status: 'PUBLISHED',
        targetDepartment: 'ECE',
        closesAt: IN_30_HOURS,
        isExpired: false,
        questionCount: 2,
        answered: false,
        responseId: null,
      },
    ];

    const visible = filterNoticeBoardSurveys(surveys, 'CPE');
    expect(visible.map((s) => s.id)).toEqual(['s-pub', 's-closed-answered']);
  });

  it('TEST-50 / AC-48: DeskCalendar displays pins on local closesAt date for eligible PUBLISHED surveys only', () => {
    const tomorrowUtc = '2026-11-30T10:00:00.000Z';
    const surveys: CozySurveyInput[] = [
      {
        id: 's-cal-active',
        title: 'Course Eval',
        description: null,
        mode: 'IDENTIFIED',
        status: 'PUBLISHED',
        targetDepartment: 'CPE',
        closesAt: tomorrowUtc,
        isExpired: false,
        questionCount: 2,
        answered: false,
        responseId: null,
      },
      {
        id: 's-cal-answered',
        title: 'Done Eval',
        description: null,
        mode: 'ANONYMOUS',
        status: 'PUBLISHED',
        targetDepartment: null,
        closesAt: tomorrowUtc,
        isExpired: false,
        questionCount: 2,
        answered: true,
        responseId: null,
      },
      {
        id: 's-cal-ineligible',
        title: 'ECE Eval',
        description: null,
        mode: 'IDENTIFIED',
        status: 'PUBLISHED',
        targetDepartment: 'ECE',
        closesAt: tomorrowUtc,
        isExpired: false,
        questionCount: 2,
        answered: false,
        responseId: null,
      },
      {
        id: 's-cal-draft',
        title: 'Draft Eval',
        description: null,
        mode: 'IDENTIFIED',
        status: 'DRAFT',
        targetDepartment: null,
        closesAt: tomorrowUtc,
        isExpired: false,
        questionCount: 2,
        answered: false,
        responseId: null,
      },
    ];

    const pins = getCalendarSurveyPins(surveys, 'CPE', NOW_MS);
    expect(pins).toHaveLength(2);
    expect(pins[0].surveyId).toBe('s-cal-active');
    expect(pins[0].pinTone).toBe('active');
    expect(pins[0].dateKey).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(pins[1].surveyId).toBe('s-cal-answered');
    expect(pins[1].pinTone).toBe('muted');
  });

  it('TEST-51 / AC-49: 24h In-App Reminder shows for <=24h unanswered eligible survey and auto-dismisses when answered, expired, or closed', () => {
    const baseSurvey: CozySurveyInput = {
      id: 's-urgent',
      title: 'Urgent Eval',
      description: null,
      mode: 'ANONYMOUS',
      status: 'PUBLISHED',
      targetDepartment: 'CPE',
      closesAt: IN_2_HOURS,
      isExpired: false,
      questionCount: 2,
      answered: false,
      responseId: null,
    };

    // Visible within 24h when unanswered & active
    const activeReminders = get24hReminderSurveys([baseSurvey], 'CPE', NOW_MS);
    expect(activeReminders).toHaveLength(1);
    expect(activeReminders[0].id).toBe('s-urgent');
    expect(activeReminders[0].remainingMs).toBe(2 * 60 * 60 * 1000);

    // Dismissed after answered === true
    expect(get24hReminderSurveys([{ ...baseSurvey, answered: true }], 'CPE', NOW_MS)).toHaveLength(0);

    // Dismissed when isExpired === true or closesAt <= now
    expect(get24hReminderSurveys([{ ...baseSurvey, isExpired: true }], 'CPE', NOW_MS)).toHaveLength(0);
    expect(get24hReminderSurveys([{ ...baseSurvey, closesAt: PAST_1_HOUR }], 'CPE', NOW_MS)).toHaveLength(0);

    // Dismissed when status === CLOSED
    expect(get24hReminderSurveys([{ ...baseSurvey, status: 'CLOSED' }], 'CPE', NOW_MS)).toHaveLength(0);

    // Not shown if > 24h away or ineligible department
    expect(get24hReminderSurveys([{ ...baseSurvey, closesAt: IN_30_HOURS }], 'CPE', NOW_MS)).toHaveLength(0);
    expect(get24hReminderSurveys([baseSurvey], 'ECE', NOW_MS)).toHaveLength(0);
  });
});
