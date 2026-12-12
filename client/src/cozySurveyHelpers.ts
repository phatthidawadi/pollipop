export interface CozySurveyInput {
  id: string;
  title: string;
  description: string | null;
  mode: string;
  status: string;
  targetDepartment?: string | null;
  closesAt?: string | null;
  isExpired?: boolean;
  questionCount: number;
  answered: boolean;
  responseId: string | null;
}

export interface CalendarSurveyPin {
  surveyId: string;
  title: string;
  dateKey: string;
  closesAt: string;
  answered: boolean;
  isExpired: boolean;
  pinTone: 'active' | 'muted';
}

export interface ReminderSurveyItem extends CozySurveyInput {
  closesAt: string;
  remainingMs: number;
}

const ONE_DAY_MS = 86_400_000;

export function isDepartmentEligible(
  targetDepartment: string | null | undefined,
  userDepartment: string | null | undefined
): boolean {
  if (!targetDepartment) return true;
  if (!userDepartment) return false;
  return targetDepartment === userDepartment;
}

export function toLocalDateKey(isoOrDate: string | Date): string | null {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return null;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * AC-47: NoticeBoard renders only department-eligible surveys that are
 * PUBLISHED or already answered (including CLOSED / isExpired for View My Submission).
 * DRAFT and department-ineligible surveys never appear.
 */
export function filterNoticeBoardSurveys<T extends CozySurveyInput>(
  surveys: T[],
  userDepartment: string | null | undefined
): T[] {
  return surveys.filter((s) => {
    if (s.status === 'DRAFT') return false;
    if (!isDepartmentEligible(s.targetDepartment, userDepartment)) return false;
    return s.status === 'PUBLISHED' || s.answered === true;
  });
}

/**
 * AC-48: DeskCalendar displays deadline pins on the local closesAt date cell
 * for each department-eligible PUBLISHED survey with a non-null closesAt.
 */
export function getCalendarSurveyPins(
  surveys: CozySurveyInput[],
  userDepartment: string | null | undefined,
  nowMs: number = Date.now()
): CalendarSurveyPin[] {
  const pins: CalendarSurveyPin[] = [];
  for (const s of surveys) {
    if (s.status !== 'PUBLISHED') continue;
    if (!isDepartmentEligible(s.targetDepartment, userDepartment)) continue;
    if (!s.closesAt) continue;

    const dateKey = toLocalDateKey(s.closesAt);
    if (!dateKey) continue;

    const closesAtMs = Date.parse(s.closesAt);
    const expired = Boolean(s.isExpired) || (!Number.isNaN(closesAtMs) && nowMs >= closesAtMs);

    pins.push({
      surveyId: s.id,
      title: s.title,
      dateKey,
      closesAt: s.closesAt,
      answered: Boolean(s.answered),
      isExpired: expired,
      pinTone: s.answered || expired ? 'muted' : 'active',
    });
  }
  return pins;
}

/**
 * AC-49: 24h In-App Reminder returns eligible PUBLISHED surveys closing within
 * 24h (0 < closesAt - now <= 86,400,000 ms) that are not answered and not expired.
 */
export function get24hReminderSurveys<T extends CozySurveyInput>(
  surveys: T[],
  userDepartment: string | null | undefined,
  nowMs: number = Date.now()
): (T & { closesAt: string; remainingMs: number })[] {
  const urgent: (T & { closesAt: string; remainingMs: number })[] = [];
  for (const s of surveys) {
    if (s.status !== 'PUBLISHED') continue;
    if (s.answered) continue;
    if (s.isExpired) continue;
    if (!isDepartmentEligible(s.targetDepartment, userDepartment)) continue;
    if (!s.closesAt) continue;

    const closesAtMs = Date.parse(s.closesAt);
    if (Number.isNaN(closesAtMs)) continue;

    const remainingMs = closesAtMs - nowMs;
    if (remainingMs > 0 && remainingMs <= ONE_DAY_MS) {
      urgent.push({ ...s, closesAt: s.closesAt, remainingMs });
    }
  }
  return urgent.sort((a, b) => a.remainingMs - b.remainingMs);
}

export function formatRemainingHoursMinutes(remainingMs: number, lang: 'th' | 'en'): string {
  const totalMinutes = Math.max(1, Math.floor(remainingMs / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (lang === 'th') {
    if (hours > 0) return `${hours} ชั่วโมง ${minutes} นาที`;
    return `${minutes} นาที`;
  }
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

/**
 * F-09a (AC-63): Returns eligible PUBLISHED unanswered surveys without a closesAt deadline
 * so DeskCalendar can display them in an "Open Surveys (No Deadline)" reminder section.
 */
export function getOpenNoDeadlineSurveys<T extends CozySurveyInput>(
  surveys: T[],
  userDepartment: string | null | undefined
): T[] {
  return surveys.filter((s) => {
    if (s.status !== 'PUBLISHED') return false;
    if (s.answered) return false;
    if (s.isExpired) return false;
    if (s.closesAt) return false;
    return isDepartmentEligible(s.targetDepartment, userDepartment);
  });
}

/**
 * F-09a (AC-63): Convert pointer drag pixel deltas into clamped [-40, 40] percentage offsets
 * for StudentProfileCard direct drag-to-reposition photo framing.
 */
export function computeDraggedPhotoOffset(
  startX: number,
  startY: number,
  deltaPxX: number,
  deltaPxY: number,
  frameWidth: number,
  frameHeight: number
): { x: number; y: number } {
  if (frameWidth <= 0 || frameHeight <= 0) {
    return { x: startX, y: startY };
  }
  const rawX = Math.round(startX + (deltaPxX / frameWidth) * 100);
  const rawY = Math.round(startY + (deltaPxY / frameHeight) * 100);
  return {
    x: Math.max(-40, Math.min(40, rawX)),
    y: Math.max(-40, Math.min(40, rawY)),
  };
}

function hexToRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * F-09a (AC-63): WCAG 2.1 contrast ratio between two hex colors (1.0 to 21.0).
 */
export function getWcagContrastRatio(hexForeground: string, hexBackground: string): number {
  const l1 = hexToRelativeLuminance(hexForeground);
  const l2 = hexToRelativeLuminance(hexBackground);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function meetsWcagAA(hexForeground: string, hexBackground: string, isLargeText = false): boolean {
  const threshold = isLargeText ? 3.0 : 4.5;
  return getWcagContrastRatio(hexForeground, hexBackground) >= threshold;
}

/**
 * F-09a (AC-64): Keyboard navigation helpers for mouse-free interactive controls & modals.
 */
export function isActivationKey(key: string): boolean {
  return key === 'Enter' || key === ' ';
}

export function isDismissKey(key: string): boolean {
  return key === 'Escape';
}
