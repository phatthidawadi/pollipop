import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  CozySurveyInput,
  getOpenNoDeadlineSurveys,
  computeDraggedPhotoOffset,
  getWcagContrastRatio,
  meetsWcagAA,
  isActivationKey,
  isDismissKey,
} from './cozySurveyHelpers';

const SRC_DIR = path.resolve(__dirname);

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
    const deskSrc = fs.readFileSync(path.join(SRC_DIR, 'components', 'CozyDeskScene.tsx'), 'utf8');
    expect(deskSrc).not.toContain('MyPlannerModal');
    expect(deskSrc).not.toContain('deskLabelPlanner');

    const calSrc = fs.readFileSync(path.join(SRC_DIR, 'components', 'DeskCalendar.tsx'), 'utf8');
    expect(calSrc).not.toContain('onOpenPlannerForDate');
    expect(calSrc).toContain('getOpenNoDeadlineSurveys');

    // Verify /surveys?view=board removes CozyWindow & StudentProfileCardView sidebar
    const appSrc = fs.readFileSync(path.join(SRC_DIR, 'App.tsx'), 'utf8');
    expect(appSrc).not.toContain('<CozyWindow />');
    expect(appSrc).not.toContain('<StudentProfileCardView config={savedCard} compact showEditLink />');

    // Verify StudentProfileCard supports pointer drag-to-reposition
    const cardSrc = fs.readFileSync(path.join(SRC_DIR, 'components', 'StudentProfileCard.tsx'), 'utf8');
    expect(cardSrc).toContain('onPointerDown');
    expect(cardSrc).toContain('computeDraggedPhotoOffset');
  });

  it('TEST-66 / AC-64: Keyboard navigation helpers and modal Escape/focus-visible support exist for mouse-free journeys', () => {
    expect(isActivationKey('Enter')).toBe(true);
    expect(isActivationKey(' ')).toBe(true);
    expect(isActivationKey('Tab')).toBe(false);

    expect(isDismissKey('Escape')).toBe(true);
    expect(isDismissKey('Enter')).toBe(false);

    // Verify Escape key handling exists in modals and :focus-visible outline exists in styles.css
    const noticeSrc = fs.readFileSync(path.join(SRC_DIR, 'components', 'NoticeBoard.tsx'), 'utf8');
    expect(noticeSrc).toContain('isDismissKey');

    const calSrc = fs.readFileSync(path.join(SRC_DIR, 'components', 'DeskCalendar.tsx'), 'utf8');
    expect(calSrc).toContain('isDismissKey');

    const cssSrc = fs.readFileSync(path.join(SRC_DIR, 'styles.css'), 'utf8');
    expect(cssSrc).toContain(':focus-visible');
  });
});
