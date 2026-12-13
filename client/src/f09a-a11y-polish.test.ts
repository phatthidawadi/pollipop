import { describe, it, expect } from 'vitest';
import deskSrc from './components/CozyDeskScene.tsx?raw';
import calSrc from './components/DeskCalendar.tsx?raw';
import appSrc from './App.tsx?raw';
import cardSrc from './components/StudentProfileCard.tsx?raw';
import noticeSrc from './components/NoticeBoard.tsx?raw';
import i18nSrc from './i18n.tsx?raw';
import {
  CozySurveyInput,
  getOpenNoDeadlineSurveys,
  computeDraggedPhotoOffset,
  getWcagContrastRatio,
  meetsWcagAA,
  isActivationKey,
  isDismissKey,
} from './cozySurveyHelpers';

describe('Feature F-09a: WCAG AA Accessibility, Keyboard Navigation & Cozy UI Final Polish (TEST-65, TEST-66 / AC-63, AC-64)', () => {
  it('TEST-65a / AC-63: getOpenNoDeadlineSurveys returns only eligible PUBLISHED unanswered surveys without closesAt', () => {
    const surveys: CozySurveyInput[] = [
      {
        id: 'open-no-deadline',
        title: 'General Campus Feedback',
        description: null,
        mode: 'ANONYMOUS',
        status: 'PUBLISHED',
        targetDepartment: null,
        closesAt: null,
        isExpired: false,
        questionCount: 2,
        answered: false,
        responseId: null,
      },
      {
        id: 'open-with-deadline',
        title: 'Has Deadline',
        description: null,
        mode: 'IDENTIFIED',
        status: 'PUBLISHED',
        targetDepartment: 'CPE',
        closesAt: '2026-12-20T12:00:00.000Z',
        isExpired: false,
        questionCount: 2,
        answered: false,
        responseId: null,
      },
      {
        id: 'answered-no-deadline',
        title: 'Already Answered',
        description: null,
        mode: 'IDENTIFIED',
        status: 'PUBLISHED',
        targetDepartment: 'CPE',
        closesAt: null,
        isExpired: false,
        questionCount: 2,
        answered: true,
        responseId: 'resp-1',
      },
      {
        id: 'ineligible-dept',
        title: 'ECE Only',
        description: null,
        mode: 'IDENTIFIED',
        status: 'PUBLISHED',
        targetDepartment: 'ECE',
        closesAt: null,
        isExpired: false,
        questionCount: 2,
        answered: false,
        responseId: null,
      },
      {
        id: 'draft-no-deadline',
        title: 'Draft Survey',
        description: null,
        mode: 'IDENTIFIED',
        status: 'DRAFT',
        targetDepartment: 'CPE',
        closesAt: null,
        isExpired: false,
        questionCount: 2,
        answered: false,
        responseId: null,
      },
    ];

    const result = getOpenNoDeadlineSurveys(surveys, 'CPE');
    expect(result.map((s) => s.id)).toEqual(['open-no-deadline']);
  });

  it('TEST-65b / AC-63: computeDraggedPhotoOffset converts pointer drag deltas into clamped photoX/photoY percentages', () => {
    // Dragging +20px right and -10px up inside a 100x100 frame from (0, 0) -> (+20%, -10%)
    expect(computeDraggedPhotoOffset(0, 0, 20, -10, 100, 100)).toEqual({ x: 20, y: -10 });
    // Clamped to [-40, 40] range
    expect(computeDraggedPhotoOffset(30, -30, 50, -50, 100, 100)).toEqual({ x: 40, y: -40 });
    // Zero-dimension frame safely returns start values
    expect(computeDraggedPhotoOffset(5, -5, 20, 20, 0, 0)).toEqual({ x: 5, y: -5 });
  });

  it('TEST-65c / AC-63: Cozy UI interactive text/surface pairs meet WCAG AA contrast (>= 4.5:1) and mock planner / board sidebar clutter are removed', () => {
    // Core Cozy UI accessible contrast pairs
    expect(getWcagContrastRatio('#2B1E2E', '#FFF8FB')).toBeGreaterThanOrEqual(4.5);
    expect(meetsWcagAA('#2B1E2E', '#FFF8FB')).toBe(true); // primary text on pastel surface
    expect(meetsWcagAA('#FFFFFF', '#9D174D')).toBe(true); // white text on primary rose button
    expect(meetsWcagAA('#5B465E', '#FFFFFF')).toBe(true); // muted text on white card
    expect(meetsWcagAA('#1E293B', '#FEF3C7')).toBe(true); // reminder banner text on amber bg

    // Verify MyPlannerModal removed from CozyDeskScene & DeskCalendar
    expect(deskSrc).not.toContain('MyPlannerModal');
    expect(deskSrc).not.toContain('deskLabelPlanner');

    expect(calSrc).not.toContain('onOpenPlannerForDate');
    expect(calSrc).not.toContain('อ่านทบทวนบทเรียน');
    expect(calSrc).not.toContain('config.tasks.some');
    expect(calSrc).toContain('getOpenNoDeadlineSurveys');

    // Verify /surveys?view=board removes CozyWindow & StudentProfileCardView sidebar
    expect(appSrc).not.toContain('<CozyWindow />');
    expect(appSrc).not.toContain('<StudentProfileCardView config={savedCard} compact showEditLink />');

    // Verify StudentProfileCard supports pointer drag-to-reposition and full uncropped photo (object-fit: contain)
    expect(cardSrc).toContain('onPointerDown');
    expect(cardSrc).toContain('computeDraggedPhotoOffset');
    expect(cardSrc).toContain("objectFit: 'contain'");

    // Verify Thai & English modes preserve strict TH/EN localization (Issue #93, #96)
    expect(deskSrc).not.toContain('<h1>Your little campus corner</h1>');
    expect(deskSrc).toContain("objectFit: 'contain'");
    expect(noticeSrc).not.toContain('<div className="board-plaque-sub">CAMPUS NOTICEBOARD</div>');
    expect(i18nSrc).toContain("deskScreenHeader: 'บอร์ดประกาศมหาลัย Pollipop'");
    expect(i18nSrc).toContain("roomWelcomeScript: 'A little room for campus voices'");
    expect(i18nSrc).toContain("deskScreenHeader: 'Pollipop Campus Board'");
    expect(appSrc).toContain('data-testid="nav-manage-link"');
    expect(appSrc).toContain('data-testid="nav-create-link"');
  });

  it('TEST-66 / AC-64: Keyboard navigation helpers and modal Escape/focus-visible support exist for mouse-free journeys', () => {
    expect(isActivationKey('Enter')).toBe(true);
    expect(isActivationKey(' ')).toBe(true);
    expect(isActivationKey('Tab')).toBe(false);

    expect(isDismissKey('Escape')).toBe(true);
    expect(isDismissKey('Enter')).toBe(false);

    // Verify Escape & activation key handling exists in Cozy UI modals and cards
    expect(noticeSrc).toContain('isDismissKey');
    expect(noticeSrc).toContain('isActivationKey');
    expect(noticeSrc).toContain('tabIndex={0}');
    expect(calSrc).toContain('isDismissKey');
    expect(deskSrc).toContain('isDismissKey');
  });
});
