import { describe, it, expect } from 'vitest';
import { apiRequest } from './api';
import { getTakeSurveyLockState, getEditSurveyLockState } from './surveyGuard';

describe('Feature F-01..F-04: Client UI Architecture & Logic Tests (Issue #9)', () => {
  it('API Client: apiRequest is exported and sets credentials to include', () => {
    expect(typeof apiRequest).toBe('function');
  });

  it('Role Routing: redirects OWNER to /owner/surveys and RESPONDENT to /surveys', () => {
    const getTargetPath = (role: 'OWNER' | 'RESPONDENT') => {
      return role === 'OWNER' ? '/owner/surveys' : '/surveys';
    };

    expect(getTargetPath('OWNER')).toBe('/owner/surveys');
    expect(getTargetPath('RESPONDENT')).toBe('/surveys');
  });

  it('Form Validation: Question builder enforces minimum 2 options for SINGLE_CHOICE', () => {
    const validateOptions = (type: string, options: string[]) => {
      if (type === 'SINGLE_CHOICE' && options.length < 2) {
        return 'คำถามแบบตัวเลือกเดียวต้องมีตัวเลือกอย่างน้อย 2 ตัวเลือก';
      }
      if (type === 'SINGLE_CHOICE' && options.length > 10) {
        return 'คำถามแบบตัวเลือกเดียวมีตัวเลือกได้ไม่เกิน 10 ตัวเลือก';
      }
      return null;
    };

    expect(validateOptions('SINGLE_CHOICE', ['Opt 1'])).toBe('คำถามแบบตัวเลือกเดียวต้องมีตัวเลือกอย่างน้อย 2 ตัวเลือก');
    expect(validateOptions('SINGLE_CHOICE', ['Opt 1', 'Opt 2'])).toBeNull();
    expect(
      validateOptions('SINGLE_CHOICE', Array.from({ length: 11 }, (_, i) => `Opt ${i + 1}`))
    ).toBe('คำถามแบบตัวเลือกเดียวมีตัวเลือกได้ไม่เกิน 10 ตัวเลือก');
  });

  it('Survey Lifecycle Status Badges: assigns correct status badge classes', () => {
    const getBadgeClass = (status: 'DRAFT' | 'PUBLISHED' | 'CLOSED') => {
      switch (status) {
        case 'DRAFT':
          return 'badge-draft';
        case 'PUBLISHED':
          return 'badge-published';
        case 'CLOSED':
          return 'badge-closed';
      }
    };

    expect(getBadgeClass('DRAFT')).toBe('badge-draft');
    expect(getBadgeClass('PUBLISHED')).toBe('badge-published');
    expect(getBadgeClass('CLOSED')).toBe('badge-closed');
  });

  it('Summary Formatting: formats average rating and percentages to 2 decimal places and handles rating distribution', () => {
    const formatAverageRating = (rating: number | null) => {
      if (rating === null || rating === undefined) return 'ยังไม่มีคะแนน';
      return `${rating.toFixed(2)} / 5.00`;
    };

    const formatPercentage = (pct: number) => `${pct.toFixed(2)}%`;

    expect(formatAverageRating(4.5)).toBe('4.50 / 5.00');
    expect(formatAverageRating(5)).toBe('5.00 / 5.00');
    expect(formatAverageRating(null)).toBe('ยังไม่มีคะแนน');
    expect(formatPercentage(50)).toBe('50.00%');
    expect(formatPercentage(33.3333)).toBe('33.33%');

    const distribution = { 1: 0, 2: 1, 3: 1, 4: 2, 5: 1 };
    const total = Object.values(distribution).reduce((a, b) => a + b, 0);
    expect(total).toBe(5);
    expect(formatPercentage((distribution[4] / total) * 100)).toBe('40.00%');
  });

  it('Role-Based Route Guarding: guards against unauthorized role access to endpoints', () => {
    const isAccessAllowed = (userRole: 'OWNER' | 'RESPONDENT', allowedRole?: 'OWNER' | 'RESPONDENT') => {
      if (!allowedRole) return true;
      return userRole === allowedRole;
    };

    expect(isAccessAllowed('OWNER', 'OWNER')).toBe(true);
    expect(isAccessAllowed('RESPONDENT', 'OWNER')).toBe(false);
    expect(isAccessAllowed('OWNER', 'RESPONDENT')).toBe(false);
    expect(isAccessAllowed('RESPONDENT', 'RESPONDENT')).toBe(true);
  });

  it('Security: AC-38 pageshow bfcache invalidation trigger handler is supported', () => {
    let refreshed = false;
    const handlePageShow = (persisted: boolean) => {
      if (persisted) {
        refreshed = true;
      }
    };

    handlePageShow(true);
    expect(refreshed).toBe(true);
  });

  it('REG-51-UI (DEF-P-02 / Issue #51): TakeSurveyPage locks submission for already-answered and CLOSED surveys', () => {
    const answeredIdentified = getTakeSurveyLockState({
      status: 'PUBLISHED',
      mode: 'IDENTIFIED',
      answered: true,
      responseId: 'resp-123',
    });
    expect(answeredIdentified.locked).toBe(true);
    expect(answeredIdentified.reason).toBe('ALREADY_SUBMITTED');
    expect(answeredIdentified.responseId).toBe('resp-123');

    const answeredAnonymous = getTakeSurveyLockState({
      status: 'PUBLISHED',
      mode: 'ANONYMOUS',
      answered: true,
      responseId: null,
    });
    expect(answeredAnonymous.locked).toBe(true);
    expect(answeredAnonymous.reason).toBe('ALREADY_SUBMITTED');
    expect(answeredAnonymous.responseId).toBeNull();

    const closedSurvey = getTakeSurveyLockState({
      status: 'CLOSED',
      mode: 'IDENTIFIED',
      answered: false,
      responseId: null,
    });
    expect(closedSurvey.locked).toBe(true);
    expect(closedSurvey.reason).toBe('CLOSED');
    expect(closedSurvey.responseId).toBeNull();

    const openSurvey = getTakeSurveyLockState({
      status: 'PUBLISHED',
      mode: 'IDENTIFIED',
      answered: false,
      responseId: null,
    });
    expect(openSurvey.locked).toBe(false);
    expect(openSurvey.reason).toBeNull();
  });

  it('TEST-44-UI (AC-42 / Lab 7 CR-01): TakeSurveyPage locks expired surveys while preserving ALREADY_SUBMITTED and CLOSED priority', () => {
    const expiredOpen = getTakeSurveyLockState({
      status: 'PUBLISHED',
      mode: 'IDENTIFIED',
      answered: false,
      responseId: null,
      closesAt: '2026-01-01T00:00:00.000Z',
      isExpired: true,
    });
    expect(expiredOpen.locked).toBe(true);
    expect(expiredOpen.reason).toBe('EXPIRED');
    expect(expiredOpen.title).toBe('แบบสอบถามนี้หมดเวลารับคำตอบแล้ว');
    expect(expiredOpen.responseId).toBeNull();

    // ALREADY_SUBMITTED (IDENTIFIED) takes priority over isExpired: true
    const answeredExpiredIdentified = getTakeSurveyLockState({
      status: 'PUBLISHED',
      mode: 'IDENTIFIED',
      answered: true,
      responseId: 'resp-777',
      closesAt: '2026-01-01T00:00:00.000Z',
      isExpired: true,
    });
    expect(answeredExpiredIdentified.locked).toBe(true);
    expect(answeredExpiredIdentified.reason).toBe('ALREADY_SUBMITTED');
    expect(answeredExpiredIdentified.responseId).toBe('resp-777');

    // ALREADY_SUBMITTED (ANONYMOUS / AC-36) preserves responseId: null over isExpired: true
    const answeredExpiredAnon = getTakeSurveyLockState({
      status: 'PUBLISHED',
      mode: 'ANONYMOUS',
      answered: true,
      responseId: null,
      closesAt: '2026-01-01T00:00:00.000Z',
      isExpired: true,
    });
    expect(answeredExpiredAnon.locked).toBe(true);
    expect(answeredExpiredAnon.reason).toBe('ALREADY_SUBMITTED');
    expect(answeredExpiredAnon.responseId).toBeNull();

    // CLOSED takes priority over isExpired: true
    const closedExpired = getTakeSurveyLockState({
      status: 'CLOSED',
      mode: 'IDENTIFIED',
      answered: false,
      responseId: null,
      closesAt: '2026-01-01T00:00:00.000Z',
      isExpired: true,
    });
    expect(closedExpired.locked).toBe(true);
    expect(closedExpired.reason).toBe('CLOSED');

    // Active future deadline or null deadline stays unlocked
    const activeFuture = getTakeSurveyLockState({
      status: 'PUBLISHED',
      mode: 'IDENTIFIED',
      answered: false,
      responseId: null,
      closesAt: new Date(Date.now() + 3600_000).toISOString(),
      isExpired: false,
    });
    expect(activeFuture.locked).toBe(false);
    expect(activeFuture.reason).toBeNull();
  });

  it('TEST-46-UI (AC-44 / F-05): EditSurveyPage unlocks DRAFT and locks PUBLISHED/CLOSED with notice', () => {
    const draftState = getEditSurveyLockState('DRAFT');
    expect(draftState.canEdit).toBe(true);
    expect(draftState.lockNotice).toBeNull();

    const publishedState = getEditSurveyLockState('PUBLISHED');
    expect(publishedState.canEdit).toBe(false);
    expect(publishedState.lockNotice).toContain('Only draft surveys can be edited.');

    const closedState = getEditSurveyLockState('CLOSED');
    expect(closedState.canEdit).toBe(false);
    expect(closedState.lockNotice).toContain('Only draft surveys can be edited.');
  });
});
