import React, { useEffect, useMemo, useState } from 'react';
import { UserProfile } from '../AuthContext';
import { useLanguage } from '../i18n';
import {
  CalendarSurveyPin,
  CozySurveyInput,
  formatRemainingHoursMinutes,
  get24hReminderSurveys,
  getCalendarSurveyPins,
  getOpenNoDeadlineSurveys,
  isDismissKey,
} from '../cozySurveyHelpers';
import {
  PuffyBowCharm,
  PuffyLollipopCharm,
  PuffyPuddingCharm,
  PuffyStarCharm,
  PuffyWrappedCandyCharm,
  ScrapbookCloverSticker,
} from './CandyCharms';

export type CalendarThemeId = 'strawberry' | 'sky' | 'butter' | 'clover';
export type CalendarStickerId = 'lollipop' | 'candy' | 'pudding' | 'bow' | 'clover' | 'star';

export interface PlannerTask {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  done: boolean;
  note?: string;
}

export interface DeskCalendarConfig {
  theme: CalendarThemeId;
  sticker: CalendarStickerId;
  notes: Record<string, string>; // YYYY-MM-DD -> note
  tasks: PlannerTask[];
}

export const CALENDAR_THEMES: Record<
  CalendarThemeId,
  { headerBg: string; accent: string; softBg: string; border: string; labelKey: string }
> = {
  strawberry: {
    headerBg: '#F4A6C7',
    accent: '#D9669A',
    softBg: '#FFF7FA',
    border: '#F2C3D8',
    labelKey: 'calThemePink',
  },
  sky: {
    headerBg: '#9ED2F5',
    accent: '#4F94C9',
    softBg: '#F4FAFF',
    border: '#BFE0F7',
    labelKey: 'calThemeSky',
  },
  butter: {
    headerBg: '#F7DC8C',
    accent: '#C99532',
    softBg: '#FFFDF3',
    border: '#F3DF9F',
    labelKey: 'calThemeButter',
  },
  clover: {
    headerBg: '#A6DBA8',
    accent: '#549B59',
    softBg: '#F5FCF5',
    border: '#C2E8C4',
    labelKey: 'calThemeClover',
  },
};

export function getTodayDateKey() {
  const now = new Date();
  return toDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

function getDefaultCalendarConfig(): DeskCalendarConfig {
  const todayKey = getTodayDateKey();
  return {
    theme: 'strawberry',
    sticker: 'lollipop',
    notes: {},
    tasks: [
      { id: 'pt-1', title: 'อ่านทบทวนบทเรียน', date: todayKey, done: true },
      { id: 'pt-2', title: 'ตอบแบบสอบถามบนบอร์ด', date: todayKey, done: false },
    ],
  };
}

function getCalStorageKey(userId: string) {
  return `pollipop_desk_calendar_${userId}`;
}

export function loadCalendarConfig(user: UserProfile | null): DeskCalendarConfig {
  const fallback = getDefaultCalendarConfig();
  if (!user) return fallback;
  try {
    const raw = window.localStorage.getItem(getCalStorageKey(user.id));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      ...parsed,
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
    };
  } catch {
    return fallback;
  }
}

export function hasCalendarActivity(config: DeskCalendarConfig, dateKey: string): boolean {
  if (config.notes[dateKey]?.trim()) return true;
  return config.tasks.some((t) => t.date === dateKey);
}

export function saveCalendarConfig(userId: string, config: DeskCalendarConfig) {
  window.localStorage.setItem(getCalStorageKey(userId), JSON.stringify(config));
}

function toDateKey(year: number, monthIndex: number, day: number) {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

const CalendarStickerIcon: React.FC<{ sticker: CalendarStickerId; size?: number }> = ({
  sticker,
  size = 22,
}) => {
  switch (sticker) {
    case 'candy':
      return <PuffyWrappedCandyCharm size={size * 1.1} tone="pink" />;
    case 'pudding':
      return <PuffyPuddingCharm size={size} />;
    case 'bow':
      return <PuffyBowCharm size={size * 1.1} />;
    case 'clover':
      return <ScrapbookCloverSticker size={size} />;
    case 'star':
      return <PuffyStarCharm size={size} />;
    default:
      return <PuffyLollipopCharm size={size} />;
  }
};

const TH_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
];
const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const TH_MONTHS_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const EN_MONTHS_SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export const DeskCalendarMini: React.FC<{
  config: DeskCalendarConfig;
  onClick: () => void;
}> = ({ config, onClick }) => {
  const { lang, t } = useLanguage();
  const today = useMemo(() => new Date(), []);
  const year = today.getFullYear();
  const month = today.getMonth();
  const currentDay = today.getDate();

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const theme = CALENDAR_THEMES[config.theme] || CALENDAR_THEMES.strawberry;

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <button
      type="button"
      className="desk-item-btn desk-calendar-obj"
      onClick={onClick}
      aria-label={t('deskLabelCalendar')}
      data-testid="desk-calendar-btn"
    >
      <span className="desk-hover-tag">{t('deskLabelCalendar')}</span>
      <div
        className="mini-cal-stand"
        style={
          {
            '--cal-header': theme.headerBg,
            '--cal-accent': theme.accent,
            '--cal-bg': theme.softBg,
            '--cal-border': theme.border,
          } as React.CSSProperties
        }
      >
        {/* Spiral Wire Rings */}
        <div className="mini-cal-rings" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>

        {/* Paper Header */}
        <div className="mini-cal-header">
          <span className="mini-cal-month">
            {lang === 'th' ? TH_MONTHS_SHORT[month] : EN_MONTHS_SHORT[month]} {year}
          </span>
          <span className="mini-cal-sticker" aria-hidden="true">
            <CalendarStickerIcon sticker={config.sticker} size={18} />
          </span>
        </div>

        {/* Compact Month Grid with Real Today Highlighted */}
        <div className="mini-cal-grid" aria-hidden="true">
          {cells.slice(0, 35).map((day, idx) => (
            <span
              key={idx}
              className={`mini-cal-cell ${day === currentDay ? 'is-today' : ''} ${
                day && config.notes[toDateKey(year, month, day)] ? 'has-note' : ''
              }`}
            >
              {day ?? ''}
            </span>
          ))}
        </div>

        {/* Wooden / Pastel Easel Base */}
        <div className="mini-cal-base" aria-hidden="true" />
      </div>
    </button>
  );
};

export const DeskCalendarModal: React.FC<{
  user: UserProfile | null;
  config: DeskCalendarConfig;
  surveys?: CozySurveyInput[];
  onOpenSurvey?: (surveyId: string) => void;
  onSave: (next: DeskCalendarConfig) => void;
  onClose: () => void;
}> = ({ user, config, surveys = [], onOpenSurvey, onSave, onClose }) => {
  const { lang, t } = useLanguage();
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState(
    toDateKey(today.getFullYear(), today.getMonth(), today.getDate())
  );
  const [draft, setDraft] = useState<DeskCalendarConfig>(config);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isDismissKey(e.key)) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const urgentReminders = useMemo(
    () => get24hReminderSurveys(surveys, user?.department ?? null),
    [surveys, user?.department]
  );

  const openNoDeadlineSurveys = useMemo(
    () => getOpenNoDeadlineSurveys(surveys, user?.department ?? null),
    [surveys, user?.department]
  );

  const surveyPinsByDate = useMemo(() => {
    const map = new Map<string, CalendarSurveyPin[]>();
    const pins = getCalendarSurveyPins(surveys, user?.department ?? null);
    for (const pin of pins) {
      const existing = map.get(pin.dateKey) || [];
      existing.push(pin);
      map.set(pin.dateKey, existing);
    }
    return map;
  }, [surveys, user?.department]);

  const selectedDatePins = surveyPinsByDate.get(selectedKey) || [];

  const theme = CALENDAR_THEMES[draft.theme] || CALENDAR_THEMES.strawberry;
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const todayKey = toDateKey(today.getFullYear(), today.getMonth(), today.getDate());

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const dayHeaders = lang === 'th'
    ? ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleNoteChange = (val: string) => {
    setDraft((prev) => {
      const nextNotes = { ...prev.notes };
      if (val.trim()) nextNotes[selectedKey] = val;
      else delete nextNotes[selectedKey];
      return { ...prev, notes: nextNotes };
    });
    setSavedNotice(false);
  };

  const handleCommitSave = () => {
    if (user) saveCalendarConfig(user.id, draft);
    onSave(draft);
    setSavedNotice(true);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t('calModalTitle')}
      onClick={onClose}
    >
      <div
        className="cal-modal-sheet"
        style={
          {
            '--cal-header': theme.headerBg,
            '--cal-accent': theme.accent,
            '--cal-bg': theme.softBg,
            '--cal-border': theme.border,
          } as React.CSSProperties
        }
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cal-modal-top">
          <div className="cal-modal-title-group">
            <CalendarStickerIcon sticker={draft.sticker} size={30} />
            <div>
              <h3 className="cal-modal-title">{t('calModalTitle')}</h3>
              <span className="cal-modal-sub">{t('calModalSub')}</span>
            </div>
          </div>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            {t('closeModalBtn')}
          </button>
        </div>

        <div className="cal-modal-body">
          {/* Left: Full Month Grid */}
          <div className="cal-board-panel">
            <div className="cal-month-nav">
              <button type="button" className="cal-nav-btn" onClick={handlePrevMonth} aria-label="Previous month">
                ‹
              </button>
              <strong className="cal-month-label">
                {lang === 'th' ? TH_MONTHS[viewMonth] : EN_MONTHS[viewMonth]} {viewYear}
              </strong>
              <button type="button" className="cal-nav-btn" onClick={handleNextMonth} aria-label="Next month">
                ›
              </button>
            </div>

            <div className="cal-weekdays">
              {dayHeaders.map((dh) => (
                <span key={dh}>{dh}</span>
              ))}
            </div>

            <div className="cal-days-grid">
              {cells.map((day, idx) => {
                if (!day) return <span key={idx} className="cal-day-empty" />;
                const key = toDateKey(viewYear, viewMonth, day);
                const isToday = key === todayKey;
                const isSelected = key === selectedKey;
                const pinsOnDay = surveyPinsByDate.get(key) || [];
                const hasActivePin = pinsOnDay.some((p) => p.pinTone === 'active');
                const hasActivity = hasCalendarActivity(draft, key) || pinsOnDay.length > 0;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`cal-day-btn ${isToday ? 'is-today' : ''} ${
                      isSelected ? 'is-selected' : ''
                    } ${hasActivity ? 'has-note' : ''}`}
                    onClick={() => setSelectedKey(key)}
                    data-testid={`cal-day-${key}`}
                  >
                    <span>{day}</span>
                    {pinsOnDay.length > 0 && (
                      <i
                        className="cal-heart-dot"
                        style={{ color: hasActivePin ? '#d9669a' : '#9ca3af' }}
                        title={pinsOnDay.map((p) => p.title).join(', ')}
                        data-testid={`cal-pin-${key}`}
                        aria-hidden="true"
                      >
                        ●
                      </i>
                    )}
                    {pinsOnDay.length === 0 && hasActivity && (
                      <i className="cal-heart-dot" aria-hidden="true">
                        ♥
                      </i>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Live Survey Deadline Reminders + Note + Calendar Decoration */}
          <div className="cal-side-panel">
            <div className="cal-detail-card">
              <div className="cal-detail-date-row">
                <div className="cal-detail-date">
                  {t('calSelectedDate')}: <strong>{selectedKey}</strong>
                </div>
              </div>

              {urgentReminders.length > 0 && (
                <div
                  data-testid="calendar-urgent-24h"
                  role="status"
                  style={{
                    marginTop: '0.5rem',
                    marginBottom: '0.5rem',
                    padding: '0.5rem 0.65rem',
                    borderRadius: '10px',
                    background: '#fef3c7',
                    border: '1px solid #f59e0b',
                    color: '#1e293b',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem',
                  }}
                >
                  <strong style={{ fontSize: '0.78rem' }}>
                    {lang === 'th' ? '⚠️ ใกล้ปิดรับภายใน 24 ชม.' : '⚠️ Closing within 24h'}
                  </strong>
                  {urgentReminders.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className="cal-open-planner-link"
                      style={{ textAlign: 'left', justifyContent: 'space-between', display: 'flex', width: '100%', color: '#1e293b' }}
                      onClick={() => onOpenSurvey?.(s.id)}
                      data-testid={`cal-urgent-link-${s.id}`}
                    >
                      <span>{s.title}</span>
                      <span>{formatRemainingHoursMinutes(s.remainingMs, lang)} →</span>
                    </button>
                  ))}
                </div>
              )}

              {selectedDatePins.length > 0 && (
                <div
                  data-testid="calendar-survey-pins"
                  style={{
                    marginTop: '0.5rem',
                    marginBottom: '0.5rem',
                    padding: '0.5rem 0.65rem',
                    borderRadius: '10px',
                    background: 'rgba(244, 166, 199, 0.14)',
                    border: '1px solid rgba(217, 102, 154, 0.25)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem',
                  }}
                >
                  <strong style={{ fontSize: '0.78rem' }}>
                    {lang === 'th' ? 'กำหนดปิดรับแบบสอบถาม' : 'Survey Deadlines'}
                  </strong>
                  {selectedDatePins.map((pin) => (
                    <button
                      key={pin.surveyId}
                      type="button"
                      className="cal-open-planner-link"
                      style={{ textAlign: 'left', justifyContent: 'space-between', display: 'flex', width: '100%' }}
                      onClick={() => onOpenSurvey?.(pin.surveyId)}
                      data-testid={`cal-survey-link-${pin.surveyId}`}
                    >
                      <span>{pin.title}</span>
                      <span>
                        {pin.answered
                          ? lang === 'th' ? '✓ ตอบแล้ว' : '✓ Answered'
                          : pin.isExpired
                          ? lang === 'th' ? 'หมดเขต' : 'Expired'
                          : lang === 'th' ? 'เปิดรับ →' : 'Open →'}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {openNoDeadlineSurveys.length > 0 && (
                <div
                  data-testid="calendar-no-deadline-surveys"
                  style={{
                    marginTop: '0.5rem',
                    marginBottom: '0.5rem',
                    padding: '0.5rem 0.65rem',
                    borderRadius: '10px',
                    background: 'rgba(186, 230, 253, 0.2)',
                    border: '1px solid rgba(56, 189, 248, 0.35)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem',
                  }}
                >
                  <strong style={{ fontSize: '0.78rem' }}>
                    {lang === 'th' ? 'แบบสอบถามเปิดรับ (ไม่กำหนดวันปิด)' : 'Open Surveys (No Deadline)'}
                  </strong>
                  {openNoDeadlineSurveys.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className="cal-open-planner-link"
                      style={{ textAlign: 'left', justifyContent: 'space-between', display: 'flex', width: '100%' }}
                      onClick={() => onOpenSurvey?.(s.id)}
                      data-testid={`cal-open-survey-link-${s.id}`}
                    >
                      <span>{s.title}</span>
                      <span>{lang === 'th' ? 'ตอบเลย →' : 'Open →'}</span>
                    </button>
                  ))}
                </div>
              )}

              <textarea
                className="textarea cal-note-input"
                rows={2}
                placeholder={t('calNotePlaceholder')}
                value={draft.notes[selectedKey] || ''}
                onChange={(e) => handleNoteChange(e.target.value)}
              />
            </div>

            <div className="cal-decorate-card">
              <div className="cal-decorate-label">{t('calThemeTitle')}</div>
              <div className="chip-group">
                {(Object.keys(CALENDAR_THEMES) as CalendarThemeId[]).map((tid) => (
                  <button
                    key={tid}
                    type="button"
                    className={`preset-chip ${draft.theme === tid ? 'active' : ''}`}
                    onClick={() => {
                      setDraft((p) => ({ ...p, theme: tid }));
                      setSavedNotice(false);
                    }}
                  >
                    <span
                      className="preset-dot"
                      style={{ background: CALENDAR_THEMES[tid].headerBg }}
                    />
                    <span>{t(CALENDAR_THEMES[tid].labelKey)}</span>
                  </button>
                ))}
              </div>

              <div className="cal-decorate-label" style={{ marginTop: '0.75rem' }}>
                {t('calStickerTitle')}
              </div>
              <div className="chip-group">
                {(['lollipop', 'candy', 'pudding', 'bow', 'clover', 'star'] as CalendarStickerId[]).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      className={`option-chip ${draft.sticker === st ? 'active' : ''}`}
                      onClick={() => {
                        setDraft((p) => ({ ...p, sticker: st }));
                        setSavedNotice(false);
                      }}
                    >
                      <CalendarStickerIcon sticker={st} size={18} />
                    </button>
                  )
                )}
              </div>
            </div>

            {savedNotice && <div className="cal-saved-msg">{t('calSavedMsg')}</div>}

            <div className="cal-modal-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleCommitSave}
                data-testid="save-calendar-btn"
              >
                {t('calSaveBtn')}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  const def = getDefaultCalendarConfig();
                  setDraft((prev) => ({
                    ...prev,
                    theme: def.theme,
                    sticker: def.sticker,
                  }));
                  setSavedNotice(false);
                }}
              >
                {t('resetCardBtn')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
