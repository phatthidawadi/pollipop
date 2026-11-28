import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserProfile } from '../AuthContext';
import { useLanguage } from '../i18n';
import { useTheme } from '../ThemeContext';
import {
  PuffyBowCharm,
  PuffyLollipopCharm,
  PuffyMacaronCharm,
  PuffyPuddingCharm,
  PuffyStarCharm,
  PuffyWrappedCandyCharm,
  SatinCornerBow,
} from './CandyCharms';
import {
  CALENDAR_THEMES,
  DeskCalendarConfig,
  DeskCalendarModal,
  hasCalendarActivity,
  loadCalendarConfig,
} from './DeskCalendar';
import { MyPlannerModal } from './MyPlannerModal';
import { BoardSurveyItem } from './NoticeBoard';
import { StudentCardConfig, StudentProfileCardView } from './StudentProfileCard';
import './desk-scene.css';

interface CozyDeskSceneProps {
  user: UserProfile | null;
  surveys: BoardSurveyItem[];
  savedCard: StudentCardConfig;
  onOpenBoard: () => void;
}

const TH_MONTHS_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const EN_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const CozyDeskScene: React.FC<CozyDeskSceneProps> = ({
  user,
  surveys,
  savedCard,
  onOpenBoard,
}) => {
  const { theme, toggleTheme, curtainClosed, toggleCurtain } = useTheme();
  const { lang, t, localizeSampleText } = useLanguage();

  const [isZooming, setIsZooming] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [plannerInitialDate, setPlannerInitialDate] = useState<string | undefined>(undefined);
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [calendarConfig, setCalendarConfig] = useState<DeskCalendarConfig>(() =>
    loadCalendarConfig(user)
  );

  useEffect(() => {
    setCalendarConfig(loadCalendarConfig(user));
  }, [user]);

  const isDark = theme === 'dark';
  const today = useMemo(() => new Date(), []);
  const calYear = today.getFullYear();
  const calMonth = today.getMonth();
  const calDay = today.getDate();
  const calTheme = CALENDAR_THEMES[calendarConfig.theme] || CALENDAR_THEMES.strawberry;

  const miniCalCells = useMemo(() => {
    const first = new Date(calYear, calMonth, 1).getDay();
    const total = new Date(calYear, calMonth + 1, 0).getDate();
    const arr: (number | null)[] = [];
    for (let i = 0; i < first; i++) arr.push(null);
    for (let d = 1; d <= total; d++) arr.push(d);
    return arr.slice(0, 35);
  }, [calYear, calMonth]);

  const handleOpenComputer = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onOpenBoard();
      return;
    }
    setIsZooming(true);
    window.setTimeout(() => {
      onOpenBoard();
      setIsZooming(false);
    }, 250);
  };

  const handleOpenNotebook = () => {
    setPlannerInitialDate(undefined);
    setPlannerOpen(true);
  };

  const previewTasks = calendarConfig.tasks.slice(0, 3);

  const previewSurveys = surveys.slice(0, 3);

  return (
    <section
      className={`desk-canvas-shell ${isDark ? 'is-night' : 'is-day'} ${
        isZooming ? 'is-zooming' : ''
      }`}
      aria-label="Pollipop Personal Pastel Desk"
      data-testid="cozy-desk-scene"
    >
      {/* =================================================================
          DESKTOP: UNIFIED PROPORTIONAL 1200x760 ILLUSTRATED ROOM STAGE
         ================================================================= */}
      <div className="desk-stage-aspect">
        {/* Layer 1: Unified Architectural Room & Furniture SVG (Exact 1200x760 Proportions) */}
        <svg
          className="desk-room-svg"
          viewBox="0 0 1200 760"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            {/* Wall & Floor Gradients */}
            <linearGradient id="wall-day" x1="0" y1="0" x2="0" y2="590" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDEBF2" />
              <stop offset="60%" stopColor="#F9DCE9" />
              <stop offset="100%" stopColor="#F4CEDF" />
            </linearGradient>
            <linearGradient id="wall-night" x1="0" y1="0" x2="0" y2="590" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#261E3A" />
              <stop offset="65%" stopColor="#1E172E" />
              <stop offset="100%" stopColor="#171124" />
            </linearGradient>
            <linearGradient id="floor-day" x1="0" y1="590" x2="0" y2="760" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EAD6C8" />
              <stop offset="100%" stopColor="#DEC5B4" />
            </linearGradient>
            <linearGradient id="floor-night" x1="0" y1="590" x2="0" y2="760" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#241C32" />
              <stop offset="100%" stopColor="#1B1426" />
            </linearGradient>
            {/* Desk Surface Gradient */}
            <linearGradient id="desk-top-day" x1="600" y1="350" x2="600" y2="514" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FCF4EF" />
              <stop offset="55%" stopColor="#F6E8E0" />
              <stop offset="100%" stopColor="#EEDBD1" />
            </linearGradient>
            <linearGradient id="desk-top-night" x1="600" y1="350" x2="600" y2="514" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34294A" />
              <stop offset="55%" stopColor="#2B213E" />
              <stop offset="100%" stopColor="#221932" />
            </linearGradient>
            {/* Sunbeam Gradient */}
            <linearGradient id="sun-ray" x1="120" y1="100" x2="480" y2="480" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFBE6" stopOpacity="0.42" />
              <stop offset="65%" stopColor="#FFF7DC" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#FFF7DC" stopOpacity="0" />
            </linearGradient>
            {/* Night Lamp Ambient Glow */}
            <radialGradient id="lamp-ambient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFD996" stopOpacity="0.42" />
              <stop offset="55%" stopColor="#FFB87A" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#FFB87A" stopOpacity="0" />
            </radialGradient>
            {/* Gingham Pattern for Desk Mat */}
            <pattern id="mat-gingham" width="18" height="18" patternUnits="userSpaceOnUse">
              <rect width="18" height="18" fill={isDark ? '#382B4D' : '#FFF7FA'} />
              <rect width="9" height="18" fill={isDark ? '#4B3766' : '#FAD2E3'} fillOpacity="0.55" />
              <rect width="18" height="9" fill={isDark ? '#4B3766' : '#FAD2E3'} fillOpacity="0.55" />
            </pattern>
          </defs>

          {/* Back Wall */}
          <rect x="0" y="0" width="1200" height="590" fill={isDark ? 'url(#wall-night)' : 'url(#wall-day)'} />
          {/* Right Room Corner Wall Plane for Natural Depth */}
          <polygon
            points="1095,0 1200,0 1200,635 1095,590"
            fill={isDark ? '#140F20' : '#EFC4D7'}
            fillOpacity={isDark ? '0.55' : '0.42'}
          />
          <line
            x1="1095"
            y1="0"
            x2="1095"
            y2="590"
            stroke={isDark ? '#34294A' : '#E7B9CE'}
            strokeWidth="1.5"
          />

          {/* Baseboard & Light Wood Floor */}
          <rect x="0" y="574" width="1095" height="18" fill={isDark ? '#34294A' : '#FFF9F7'} />
          <polygon
            points="1095,574 1200,618 1200,636 1095,592"
            fill={isDark ? '#2A203D' : '#F2E0E6'}
          />
          <rect x="0" y="592" width="1200" height="168" fill={isDark ? 'url(#floor-night)' : 'url(#floor-day)'} />
          {/* Subtle Floor Planks */}
          <line x1="0" y1="635" x2="1200" y2="635" stroke={isDark ? '#2E2440' : '#D9BFAE'} strokeOpacity="0.45" />
          <line x1="0" y1="685" x2="1200" y2="685" stroke={isDark ? '#2E2440' : '#D9BFAE'} strokeOpacity="0.45" />
          <line x1="0" y1="732" x2="1200" y2="732" stroke={isDark ? '#2E2440' : '#D9BFAE'} strokeOpacity="0.45" />

          {/* Soft Sunlight Beam in Daytime */}
          {!isDark && !curtainClosed && (
            <polygon points="90,85 280,85 520,515 110,515" fill="url(#sun-ray)" />
          )}

          {/* Warm Night Lamp Glow */}
          {isDark && <circle cx="826" cy="285" r="220" fill="url(#lamp-ambient)" />}

          {/* RIGHT WALL FLOATING SHELF (3 Pastel Books + Potted Plant + Framed Lollipop) */}
          <g>
            {/* Shelf Shadow */}
            <rect x="866" y="160" width="202" height="12" rx="6" fill={isDark ? '#0D0917' : '#D9A7BE'} fillOpacity="0.28" />
            {/* Books */}
            <rect x="896" y="96" width="18" height="58" rx="3" fill="#B8DDF9" stroke="#FFFFFF" strokeWidth="1.2" />
            <rect x="916" y="88" width="20" height="66" rx="3" fill="#FBE6A6" stroke="#FFFFFF" strokeWidth="1.2" />
            <rect x="938" y="92" width="22" height="62" rx="3" fill="#F8B9D4" stroke="#FFFFFF" strokeWidth="1.2" />
            {/* Plant Pot & Leaves */}
            <ellipse cx="1014" cy="116" rx="22" ry="14" fill="#9FD38B" />
            <ellipse cx="1002" cy="110" rx="16" ry="11" fill="#82BC6F" />
            <ellipse cx="1028" cy="114" rx="15" ry="10" fill="#B2DF9F" />
            <path d="M1032 122C1046 135 1048 164 1038 188" stroke="#7BB669" strokeWidth="3" strokeLinecap="round" />
            <circle cx="1044" cy="146" r="5" fill="#9FD38B" />
            <circle cx="1044" cy="168" r="4.5" fill="#8CC479" />
            <path d="M994 124H1034L1028 154H1000L994 124Z" fill="#FFF7FA" stroke="#E9CDD8" strokeWidth="1.5" />
            {/* Wooden Shelf Plank */}
            <rect x="862" y="152" width="208" height="12" rx="5" fill={isDark ? '#493B63' : '#FFF9F4'} stroke={isDark ? '#5B4B7A' : '#E5CFC4'} strokeWidth="1.5" />
            {/* Mini Framed Art on Wall */}
            <rect x="942" y="188" width="52" height="62" rx="8" fill={isDark ? '#3A2E52' : '#FFFBF8'} stroke={isDark ? '#5C4A7D' : '#F0C7D7'} strokeWidth="4" />
            <circle cx="968" cy="214" r="11" fill="#FFC5DF" stroke="#E589B3" strokeWidth="1.4" />
            <line x1="968" y1="225" x2="968" y2="239" stroke="#D9C1AD" strokeWidth="2.5" strokeLinecap="round" />
          </g>

          {/* UNDER-DESK: Oval Pastel Rug */}
          <ellipse cx="475" cy="672" rx="235" ry="48" fill={isDark ? '#453257' : '#F4C4D8'} />
          <ellipse cx="475" cy="672" rx="196" ry="36" fill={isDark ? '#332542' : '#F7E7EA'} />
          <ellipse cx="475" cy="672" rx="224" ry="44" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="5 5" />

          {/* UNDER-DESK: Cute Round Tufted Pastel Pink Stool */}
          <g>
            {/* Stool Contact Shadow */}
            <ellipse cx="412" cy="678" rx="74" ry="16" fill={isDark ? '#0B0714' : '#C9A2B2'} fillOpacity="0.32" />
            {/* Stool 4 Wooden Legs */}
            <line x1="364" y1="612" x2="348" y2="674" stroke={isDark ? '#473A61' : '#E6CFC2'} strokeWidth="11" strokeLinecap="round" />
            <line x1="460" y1="612" x2="476" y2="674" stroke={isDark ? '#473A61' : '#E6CFC2'} strokeWidth="11" strokeLinecap="round" />
            <line x1="382" y1="616" x2="376" y2="660" stroke={isDark ? '#382D4F' : '#D5BCB0'} strokeWidth="9" strokeLinecap="round" />
            <line x1="442" y1="616" x2="448" y2="660" stroke={isDark ? '#382D4F' : '#D5BCB0'} strokeWidth="9" strokeLinecap="round" />
            {/* Tufted Pink Cushion */}
            <rect x="338" y="562" width="148" height="58" rx="28" fill={isDark ? '#694775' : '#F5A6C8'} stroke={isDark ? '#835B91' : '#FFE4F0'} strokeWidth="2" />
            <ellipse cx="412" cy="576" rx="68" ry="18" fill={isDark ? '#7B5489' : '#FFC4DE'} />
          </g>

          {/* DESK ARCHITECTURE: Left Turned Leg + Back Leg + Right 3-Drawer Pedestal */}
          <g>
            {/* Left Back Leg */}
            <rect x="172" y="528" width="18" height="108" rx="6" fill={isDark ? '#322647' : '#DFC6B9'} />
            {/* Left Front Turned Leg */}
            <ellipse cx="116" cy="698" rx="22" ry="6" fill={isDark ? '#090612' : '#BFA397'} fillOpacity="0.35" />
            <rect x="102" y="528" width="28" height="18" rx="6" fill={isDark ? '#45385E' : '#F1DFD6'} />
            <rect x="106" y="544" width="20" height="148" rx="8" fill={isDark ? '#3D3154' : '#F6E8E0'} stroke={isDark ? '#4D3F69' : '#E2C9BD'} strokeWidth="1.2" />
            <rect x="103" y="684" width="26" height="12" rx="6" fill={isDark ? '#34294A' : '#E3CBC0'} />

            {/* Right 3-Drawer Pedestal */}
            <rect x="832" y="690" width="212" height="12" rx="6" fill={isDark ? '#090612' : '#BFA397'} fillOpacity="0.32" />
            <rect x="834" y="526" width="208" height="170" rx="8" fill={isDark ? '#302544' : '#F3E3DA'} stroke={isDark ? '#463861' : '#E2C9BD'} strokeWidth="1.5" />
            {/* Drawer 1 */}
            <rect x="848" y="538" width="180" height="44" rx="6" fill={isDark ? '#3B2E54' : '#FAF0EA'} stroke={isDark ? '#514170' : '#E2CBC0'} strokeWidth="1.4" />
            <circle cx="938" cy="560" r="7" fill="#F296BE" stroke="#FFF4F9" strokeWidth="1.5" />
            {/* Drawer 2 */}
            <rect x="848" y="588" width="180" height="44" rx="6" fill={isDark ? '#3B2E54' : '#FAF0EA'} stroke={isDark ? '#514170' : '#E2CBC0'} strokeWidth="1.4" />
            <circle cx="938" cy="610" r="7" fill="#F296BE" stroke="#FFF4F9" strokeWidth="1.5" />
            {/* Drawer 3 */}
            <rect x="848" y="638" width="180" height="44" rx="6" fill={isDark ? '#3B2E54' : '#FAF0EA'} stroke={isDark ? '#514170' : '#E2CBC0'} strokeWidth="1.4" />
            <circle cx="938" cy="660" r="7" fill="#F296BE" stroke="#FFF4F9" strokeWidth="1.5" />
          </g>

          {/* TRAPEZOID PERSPECTIVE CREAM-WOOD DESK TOP */}
          <g>
            {/* Desk Drop Shadow on Wall/Floor */}
            <polygon points="56,530 1144,530 1126,544 74,544" fill={isDark ? '#090512' : '#BF9BA8'} fillOpacity="0.22" />
            {/* Main Tabletop Surface */}
            <polygon
              points="150,354 1050,354 1144,510 56,510"
              fill={isDark ? 'url(#desk-top-night)' : 'url(#desk-top-day)'}
              stroke={isDark ? '#4D3E6B' : '#FFFFFF'}
              strokeWidth="2"
            />
            {/* Front Thickness Lip */}
            <rect x="56" y="510" width="1088" height="20" rx="6" fill={isDark ? '#3D3057' : '#E9D6CC'} stroke={isDark ? '#4F406E' : '#DFC7BC'} strokeWidth="1.2" />
          </g>

          {/* FRONT-CENTER: Scalloped Pink Gingham Desk Mat + Mechanical Keyboard + Mouse */}
          <g>
            <polygon
              points="418,408 758,408 776,490 400,490"
              fill="url(#mat-gingham)"
              stroke={isDark ? '#664D85' : '#F3B8D2'}
              strokeWidth="2.5"
              strokeDasharray="6 3"
            />
            {/* Keyboard Body */}
            <rect x="444" y="418" width="224" height="58" rx="11" fill={isDark ? '#45365E' : '#FAD0E2'} stroke={isDark ? '#635087' : '#FFF7FA'} strokeWidth="2" />
            {/* Keyboard Keys (4 Neat Rows) */}
            {[0, 1, 2].map((row) =>
              Array.from({ length: 11 }).map((_, col) => {
                const isBlue = col === 0 || col === 10 || (row === 0 && col === 1);
                const isPink = row === 2 && (col === 1 || col === 9);
                return (
                  <rect
                    key={`${row}-${col}`}
                    x={453 + col * 18.8}
                    y={425 + row * 12.5}
                    width="15.5"
                    height="9.5"
                    rx="3"
                    fill={isBlue ? '#BCE2FC' : isPink ? '#FFC7DF' : '#FFFBF7'}
                  />
                );
              })
            )}
            {/* Spacebar Row */}
            <rect x="453" y="462.5" width="26" height="9.5" rx="3" fill="#BCE2FC" />
            <rect x="483" y="462.5" width="22" height="9.5" rx="3" fill="#FFC7DF" />
            <rect x="509" y="462.5" width="92" height="9.5" rx="3" fill="#FFC7DF" />
            <rect x="605" y="462.5" width="22" height="9.5" rx="3" fill="#BCE2FC" />
            <rect x="631" y="462.5" width="27" height="9.5" rx="3" fill="#BCE2FC" />

            {/* Pastel Rounded Mouse */}
            <ellipse cx="714" cy="456" rx="24" ry="26" fill={isDark ? '#0B0714' : '#CE9CB2'} fillOpacity="0.22" />
            <rect x="692" y="424" width="42" height="54" rx="21" fill={isDark ? '#543F6E' : '#FFD4E7'} stroke="#FFF8FB" strokeWidth="2" />
            <rect x="710" y="432" width="5" height="10" rx="2.5" fill="#E688B2" />
            <circle cx="712.5" cy="462" r="4" fill="#F094BC" fillOpacity="0.65" />
          </g>
        </svg>

        {/* Layer 2: Positioned Interactive HTML/SVG Elements (Locked to Exact 1200x760 Percentages!) */}

        {/* WALL TITLE (Center Top) */}
        <div className="stage-wall-title">
          <div className="stage-wall-bow" aria-hidden="true">
            <span className="swt-line" />
            <PuffyBowCharm size={22} />
            <span className="swt-line" />
          </div>
          <h1>Your little campus corner</h1>
          <p>
            {lang === 'th'
              ? 'พื้นที่เล็ก ๆ บนโต๊ะทำงาน สำหรับทุกความคิดเห็นในมหาวิทยาลัย'
              : 'A little thought, a sweeter campus.'}
          </p>
        </div>

        {/* 1. LEFT WALL WINDOW (x: 3%..23%, y: 2%..44%) */}
        <button
          type="button"
          className={`stage-obj stage-window ${curtainClosed ? 'is-closed' : 'is-open'}`}
          onClick={toggleCurtain}
          aria-pressed={curtainClosed}
          aria-label={curtainClosed ? t('windowAriaOpen') : t('windowAriaClose')}
          data-testid="desk-wall-window"
        >
          <span className="stage-hover-pill">{t('deskLabelWindow')}</span>
          <div className="swin-frame">
            <div className={`swin-glass ${isDark ? 'night' : 'day'}`}>
              {!isDark ? (
                <>
                  <div className="rwin-sun" />
                  <div className="rwin-cloud c1" />
                  <div className="rwin-cloud c2" />
                  <div className="rwin-trees" />
                </>
              ) : (
                <>
                  <div className="rwin-moon" />
                  <span className="rwin-star s1" />
                  <span className="rwin-star s2" />
                  <span className="rwin-star s3" />
                  <span className="rwin-star s4" />
                  <span className="rwin-star s5" />
                  <div className="rwin-trees night" />
                </>
              )}
              <div className="rwin-mullion-v" />
              <div className="rwin-mullion-h1" />
              <div className="rwin-mullion-h2" />
              <div className="rwin-curtain left">
                <span className="rwin-curtain-bow left" />
              </div>
              <div className="rwin-curtain right">
                <span className="rwin-curtain-bow right" />
              </div>
            </div>
            <div className="swin-sill" />
          </div>
        </button>

        {/* 2. BACK-LEFT: SPIRAL TABLETOP CALENDAR */}
        <button
          type="button"
          className="stage-obj stage-calendar"
          onClick={() => setCalendarOpen(true)}
          aria-label={t('deskLabelCalendar')}
          data-testid="desk-calendar-btn"
        >
          <span className="stage-hover-pill">{t('deskLabelCalendar')}</span>
          <div
            className="scal-body"
            style={
              {
                '--cal-header': calTheme.headerBg,
                '--cal-accent': calTheme.accent,
                '--cal-bg': calTheme.softBg,
                '--cal-border': calTheme.border,
              } as React.CSSProperties
            }
          >
            <div className="mini-cal-rings" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="scal-head">
              <span>
                {lang === 'th' ? TH_MONTHS_SHORT[calMonth] : EN_MONTHS_SHORT[calMonth]} {calYear}
              </span>
            </div>
            <div className="scal-grid" aria-hidden="true">
              {miniCalCells.map((day, idx) => {
                const dateKey =
                  day != null
                    ? `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                    : '';
                const hasAct = dateKey ? hasCalendarActivity(calendarConfig, dateKey) : false;
                return (
                  <span
                    key={idx}
                    className={`${day === calDay ? 'today' : ''} ${hasAct ? 'has-act' : ''}`}
                  >
                    {day ?? ''}
                    {hasAct && <i className="scal-mini-dot" />}
                  </span>
                );
              })}
            </div>
          </div>
          <span className="stage-plaque">{t('deskLabelCalendar')}</span>
        </button>

        {/* 3. BACK-CENTER: PASTEL PINK MONITOR -> OPENS FULL NOTICEBOARD */}
        <button
          type="button"
          className="stage-obj stage-monitor"
          onClick={handleOpenComputer}
          aria-label={t('deskLabelComputer')}
          data-testid="desk-computer-btn"
        >
          <span className="stage-hover-pill">{t('deskLabelComputer')}</span>
          <div className="smon-bezel">
            <div className="smon-screen">
              <div className="smon-plaque">✦ {t('deskScreenHeader')} ✦</div>
              <div className="smon-notes">
                {previewSurveys.length === 0 ? (
                  <div className="smon-loading">{t('loadingSurveys')}</div>
                ) : (
                  previewSurveys.map((s, idx) => (
                    <div key={s.id} className={`smon-note t${idx % 3}`}>
                      <span className={`smon-pin p${idx % 3}`} aria-hidden="true" />
                      <div className="smon-note-title">{localizeSampleText(s.title)}</div>
                      <div className="smon-note-meta">
                        {s.questionCount} {t('questionsUnit')}
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="smon-cta">{t('deskLabelComputer')} ›</div>
            </div>
          </div>
          <div className="smon-stand" aria-hidden="true">
            <div className="smon-neck" />
            <div className="smon-foot" />
          </div>
          <span className="stage-plaque mon-tag">
            {lang === 'th' ? 'บอร์ดประกาศ' : 'Noticeboard'}
          </span>
        </button>

        {/* 4. BACK-RIGHT: PLEATED RIBBON LAMP (TOGGLES DAY / NIGHT) */}
        <button
          type="button"
          className={`stage-obj stage-lamp ${isDark ? 'is-lit' : ''}`}
          onClick={toggleTheme}
          aria-pressed={isDark}
          aria-label={t('deskLabelLamp')}
          data-testid="desk-lamp-btn"
        >
          <span className="stage-hover-pill">{t('deskLabelLamp')}</span>
          <div className="slamp-wrap" aria-hidden="true">
            {isDark && <div className="slamp-cone" />}
            <div className="slamp-shade">
              <div className="slamp-ribbon" />
              <div className="slamp-bow">
                <PuffyBowCharm size={32} />
              </div>
            </div>
            <div className="slamp-chain" />
            <div className="slamp-stem" />
            <div className="slamp-base" />
          </div>
        </button>

        {/* 5. BACK-RIGHT PROPS (NON-INTERACTIVE): CANDY JAR + DESSERT PLATE */}
        <div className="stage-props-sweets" aria-hidden="true">
          <div className="sprop-jar">
            <div className="sprop-jar-lid" />
            <div className="sprop-jar-bow">
              <PuffyBowCharm size={28} />
            </div>
            <div className="sprop-jar-body">
              <PuffyLollipopCharm size={44} className="jpop-a" />
              <PuffyLollipopCharm size={40} className="jpop-b" />
            </div>
          </div>
          <div className="sprop-plate">
            <div className="sprop-treats">
              <PuffyPuddingCharm size={42} />
              <PuffyMacaronCharm size={34} />
            </div>
            <div className="sprop-dish" />
          </div>
        </div>

        {/* 6. FRONT-LEFT: STUDENT PROFILE CARD IN CLEAR HOLDER */}
        <button
          type="button"
          className="stage-obj stage-card"
          onClick={() => setCardModalOpen(true)}
          aria-label={t('deskLabelCard')}
          data-testid="desk-card-btn"
        >
          <span className="stage-hover-pill">{t('deskLabelCard')}</span>
          <div className="scard-lanyard" aria-hidden="true" />
          <div
            className="scard-sleeve"
            style={
              {
                '--card-frame': savedCard.frameColor,
                '--card-bg': savedCard.bgColor,
                '--card-accent': savedCard.accentColor || '#E66AA3',
              } as React.CSSProperties
            }
          >
            <div className="scard-bow" aria-hidden="true">
              <SatinCornerBow
                styleVariant={savedCard.bowStyle}
                accentColor={savedCard.accentColor || '#E66AA3'}
                size={48}
              />
            </div>
            <div className="scard-inner">
              <div className="scard-photo">
                {savedCard.photoDataUrl ? (
                  <img src={savedCard.photoDataUrl} alt={savedCard.displayName} />
                ) : (
                  <span>{(savedCard.displayName || 'S').charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div className="scard-info">
                <strong>{savedCard.displayName}</strong>
                <span>{savedCard.faculty}</span>
              </div>
            </div>
          </div>
          <span className="stage-plaque">{t('deskLabelCard')}</span>
        </button>

        {/* 7. FRONT-RIGHT: OPEN TWO-PAGE SPIRAL NOTEBOOK ("MY PLANNER") */}
        <button
          type="button"
          className="stage-obj stage-notebook"
          onClick={handleOpenNotebook}
          aria-label={t('deskLabelPlanner')}
          data-testid="desk-notebook-btn"
        >
          <span className="stage-hover-pill">{t('deskLabelPlanner')}</span>
          <div className="snb-open">
            <div className="snb-rings" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="snb-page left">
              <div className="snb-title">My Planner</div>
              {previewTasks.length > 0 ? (
                previewTasks.map((tk) => (
                  <div key={tk.id} className="snb-task-preview">
                    <i className={`snb-chk ${tk.done ? 'done' : ''}`} />
                    <span className={tk.done ? 'done' : ''}>{tk.title}</span>
                  </div>
                ))
              ) : (
                <>
                  <span className="snb-row" />
                  <span className="snb-row short" />
                </>
              )}
              <span className="snb-st-l" aria-hidden="true">
                <PuffyLollipopCharm size={24} />
              </span>
            </div>
            <div className="snb-ribbon" aria-hidden="true" />
            <div className="snb-page right">
              <div className="snb-sub">Notes</div>
              <span className="snb-row" />
              <span className="snb-row short" />
              <span className="snb-st-r" aria-hidden="true">
                <PuffyStarCharm size={16} />
                <PuffyWrappedCandyCharm size={22} tone="pink" />
              </span>
            </div>
          </div>
          <span className="stage-plaque">{t('deskLabelPlanner')}</span>
        </button>

        {/* SUBTLE BOTTOM PROMPT */}
        <div className="stage-bottom-hint">
          <span className="swt-line" aria-hidden="true" />
          <span>
            {lang === 'th' ? 'แตะสิ่งของบนโต๊ะเพื่อเริ่มต้น' : 'Tap an object to explore'}
          </span>
          <span className="swt-line" aria-hidden="true" />
        </div>
      </div>

      {/* =================================================================
          MOBILE FALLBACK: CLEAN EASY-TO-TAP DESK ITEM GRID (<= 820px)
         ================================================================= */}
      <div className="desk-mobile-grid">
        <div className="desk-mobile-header">
          <div className="desk-mobile-title">Your little campus corner</div>
          <p className="desk-mobile-sub">{t('deskSubtitleHint')}</p>
        </div>
        <div className="desk-mobile-cards">
          <button type="button" className="desk-mobile-tile primary" onClick={handleOpenComputer}>
            <PuffyLollipopCharm size={36} />
            <strong>{t('deskLabelComputer')}</strong>
            <span>{surveys.length} {t('surveysCountSuffix')}</span>
          </button>
          <button type="button" className="desk-mobile-tile" onClick={() => setCalendarOpen(true)}>
            <PuffyStarCharm size={32} />
            <strong>{t('deskLabelCalendar')}</strong>
            <span>{calDay} {lang === 'th' ? TH_MONTHS_SHORT[calMonth] : EN_MONTHS_SHORT[calMonth]}</span>
          </button>
          <button type="button" className="desk-mobile-tile" onClick={() => setCardModalOpen(true)}>
            <PuffyBowCharm size={34} />
            <strong>{t('deskLabelCard')}</strong>
            <span>{savedCard.displayName}</span>
          </button>
          <button type="button" className="desk-mobile-tile" onClick={handleOpenNotebook}>
            <PuffyWrappedCandyCharm size={34} tone="blue" />
            <strong>{t('deskLabelPlanner')}</strong>
            <span>My Planner</span>
          </button>
          <button type="button" className="desk-mobile-tile" onClick={toggleTheme}>
            <PuffyPuddingCharm size={32} />
            <strong>{t('deskLabelLamp')}</strong>
            <span>{isDark ? t('darkMode') : t('lightMode')}</span>
          </button>
          <button type="button" className="desk-mobile-tile" onClick={toggleCurtain}>
            <PuffyMacaronCharm size={32} />
            <strong>{t('deskLabelWindow')}</strong>
            <span>{curtainClosed ? t('curtainTapOpen') : t('curtainTapClose')}</span>
          </button>
        </div>
      </div>

      {/* Desk Calendar Full Modal */}
      {calendarOpen && (
        <DeskCalendarModal
          user={user}
          config={calendarConfig}
          onSave={(next) => setCalendarConfig(next)}
          onOpenPlannerForDate={(dateKey) => {
            setCalendarOpen(false);
            setPlannerInitialDate(dateKey);
            setPlannerOpen(true);
          }}
          onClose={() => setCalendarOpen(false)}
        />
      )}

      {/* My Planner Open Book Modal */}
      {plannerOpen && (
        <MyPlannerModal
          user={user}
          config={calendarConfig}
          initialDate={plannerInitialDate}
          onUpdate={(next) => setCalendarConfig(next)}
          onClose={() => setPlannerOpen(false)}
        />
      )}

      {/* Full Student Profile Card Modal */}
      {cardModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={t('profileCardBadge')}
          onClick={() => setCardModalOpen(false)}
        >
          <div className="card-expand-modal" onClick={(e) => e.stopPropagation()}>
            <div className="card-expand-modal-head">
              <span>{t('profileCardBadge')}</span>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '0.28rem 0.75rem', fontSize: '0.82rem' }}
                onClick={() => setCardModalOpen(false)}
              >
                {t('closeModalBtn')}
              </button>
            </div>
            <StudentProfileCardView config={savedCard} />
            <div className="card-expand-modal-foot">
              <Link
                to="/profile"
                className="btn btn-primary"
                onClick={() => setCardModalOpen(false)}
              >
                {t('profileEditBtn')}
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
