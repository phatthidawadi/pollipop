import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
  useParams,
  useLocation,
} from 'react-router-dom';
import { useAuth } from './AuthContext';
import { apiRequest, apiFetchRaw, ApiErrorShape } from './api';
import { createSubmitGuard, getUserFriendlyErrorMessage, isNetworkError } from './requestResilience';
import { getTakeSurveyLockState, getEditSurveyLockState } from './surveyGuard';
import { formatRemainingHoursMinutes, get24hReminderSurveys } from './cozySurveyHelpers';
import { useTheme } from './ThemeContext';
import { useLanguage } from './i18n';
import { CozyDeskScene } from './components/CozyDeskScene';
import {
  StudentProfileEditorPage,
  loadSavedCardConfig,
} from './components/StudentProfileCard';
import { NoticeBoard } from './components/NoticeBoard';
import {
  CoffeeMugProp,
  GamepadProp,
  HeadsetProp,
  PuffyLollipopCharm,
  PuffyWrappedCandyCharm,
  PuffyMacaronCharm,
  PuffyStarCharm,
  PuffyIceCreamCharm,
} from './components/CandyCharms';

// ---------------------------------------------------------------------------
// Sweet Candy SVG Icons & Decorative Elements
// ---------------------------------------------------------------------------

export const LollipopIcon: React.FC<{ size?: number }> = ({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 38 38"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Angled Stick pointing down-left */}
    <line
      x1="18"
      y1="23"
      x2="10"
      y2="34"
      stroke="#B8C8D8"
      strokeWidth="2.5"
      strokeLinecap="round"
    />

    {/* Blue Ribbon Wings */}
    <path
      d="M17.5 24.5C13.5 22.5 9.5 25.5 12 29.5C14.5 29.5 16.5 27 17.5 25.5Z"
      fill="#BAE3F8"
      stroke="#96CEEB"
      strokeWidth="0.8"
    />
    <path
      d="M18.5 24.5C22.5 22.5 24.5 26 22 29C19.8 29.5 18.5 27 18.5 25.5Z"
      fill="#BAE3F8"
      stroke="#96CEEB"
      strokeWidth="0.8"
    />
    {/* Ribbon Center Knot */}
    <ellipse cx="18" cy="24.8" rx="2" ry="1.6" fill="#88CBEA" />

    {/* Lollipop Head */}
    <circle
      cx="22"
      cy="14"
      r="10.5"
      fill="#FFF7FA"
      stroke="#DE88AA"
      strokeWidth="2.2"
    />

    {/* Clockwise Spiral Swirl */}
    <path
      d="M22 6C17.5817 6 14 9.58172 14 14C14 18.4183 17.5817 22 22 22C25.3137 22 28 19.3137 28 16C28 13.5 26 11.5 23.5 11.5C21.5 11.5 20 13 20 14.8C20 15.8 20.8 16.5 21.8 16.5"
      stroke="#DE88AA"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const CornerCandyDecor: React.FC = () => (
  <svg
    width="84"
    height="48"
    viewBox="0 0 84 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="corner-candy-decor"
  >
    {/* Wrapped Candy (Pink) */}
    <g transform="translate(10, 8) rotate(-15)">
      {/* Wrapper Left Wing */}
      <path d="M6 12L-4 4L-2 16L-4 20L6 12Z" fill="#ffccd5" opacity="0.8" />
      {/* Candy Body */}
      <rect x="5" y="5" width="20" height="14" rx="7" fill="url(#wrapped-pink)" />
      {/* Wrapper Right Wing */}
      <path d="M24 12L34 4L32 16L34 20L24 12Z" fill="#ffccd5" opacity="0.8" />
      {/* Gloss */}
      <ellipse cx="14" cy="9" rx="5" ry="2" fill="#ffffff" opacity="0.6" />
    </g>
    {/* Wrapped Candy (Sky Blue) */}
    <g transform="translate(48, 16) rotate(20) scale(0.75)">
      <path d="M6 12L-4 4L-2 16L-4 20L6 12Z" fill="#bae6fd" opacity="0.8" />
      <rect x="5" y="5" width="20" height="14" rx="7" fill="url(#wrapped-blue)" />
      <path d="M24 12L34 4L32 16L34 20L24 12Z" fill="#bae6fd" opacity="0.8" />
      <ellipse cx="14" cy="9" rx="5" ry="2" fill="#ffffff" opacity="0.6" />
    </g>
    {/* Little Sparkles */}
    <path
      d="M38 4L39.2 6.8L42 8L39.2 9.2L38 12L36.8 9.2L34 8L36.8 6.8L38 4Z"
      fill="#fde047"
      opacity="0.85"
    />
    <defs>
      <linearGradient id="wrapped-pink" x1="5" y1="5" x2="25" y2="19" gradientUnits="userSpaceOnUse">
        <stop stopColor="#ff8fab" />
        <stop offset="1" stopColor="#ff4d6d" />
      </linearGradient>
      <linearGradient id="wrapped-blue" x1="5" y1="5" x2="25" y2="19" gradientUnits="userSpaceOnUse">
        <stop stopColor="#7dd3fc" />
        <stop offset="1" stopColor="#0284c7" />
      </linearGradient>
    </defs>
  </svg>
);

export const CandyJarIllustration: React.FC = () => (
  <svg width="100" height="100" viewBox="0 0 100 100" fill="none" className="empty-state-icon">
    {/* Glass Jar Body */}
    <path
      d="M26 34C26 30 28 28 32 28H68C72 28 74 30 74 34V80C74 86 70 90 64 90H36C30 90 26 86 26 80V34Z"
      fill="#f0f9ff"
      stroke="#7dd3fc"
      strokeWidth="2.5"
      opacity="0.8"
    />
    {/* Jar Lid */}
    <rect x="30" y="20" width="40" height="8" rx="4" fill="#fbcfe8" stroke="#f472b6" strokeWidth="2" />
    <rect x="42" y="14" width="16" height="6" rx="3" fill="#f472b6" />
    {/* Candies Inside */}
    <circle cx="42" cy="74" r="8" fill="#ff758f" />
    <circle cx="58" cy="76" r="7" fill="#38bdf8" />
    <circle cx="50" cy="62" r="8.5" fill="#facc15" />
    <circle cx="38" cy="52" r="6" fill="#a78bfa" />
    <circle cx="62" cy="56" r="6.5" fill="#34d399" />
    {/* Glass Highlights */}
    <path d="M32 38V76" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
    <ellipse cx="64" cy="40" rx="3" ry="1.5" fill="#ffffff" opacity="0.7" />
  </svg>
);

export const CandySuccessIllustration: React.FC = () => (
  <svg width="90" height="90" viewBox="0 0 90 90" fill="none" style={{ margin: '0 auto 0.75rem auto', display: 'block' }}>
    {/* Big Lollipop */}
    <circle cx="45" cy="40" r="24" fill="url(#succ-candy)" />
    <path
      d="M45 22C35 22 27 30 27 40C27 50 35 58 45 58C52 58 58 52 58 45C58 40 54 36 49 36C46 36 44 38 44 41"
      stroke="#ffffff"
      strokeWidth="3.5"
      strokeLinecap="round"
      opacity="0.9"
    />
    <rect x="42.5" y="62" width="5" height="24" rx="2.5" fill="#f59e0b" />
    {/* Sparkle Stars */}
    <path d="M20 22L21.5 25.5L25 27L21.5 28.5L20 32L18.5 28.5L15 27L18.5 25.5L20 22Z" fill="#facc15" />
    <path d="M70 20L71 22.5L73.5 23.5L71 24.5L70 27L69 24.5L66.5 23.5L69 22.5L70 20Z" fill="#ff8fab" />
    <path d="M74 54L75.2 56.8L78 58L75.2 59.2L74 62L72.8 59.2L70 58L72.8 56.8L74 54Z" fill="#38bdf8" />
    <defs>
      <linearGradient id="succ-candy" x1="21" y1="16" x2="69" y2="64" gradientUnits="userSpaceOnUse">
        <stop stopColor="#ff758f" />
        <stop offset="0.5" stopColor="#ff4d6d" />
        <stop offset="1" stopColor="#38bdf8" />
      </linearGradient>
    </defs>
  </svg>
);

// ---------------------------------------------------------------------------
// Category SVGs
// ---------------------------------------------------------------------------

export const BookIcon: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

export const CanteenIcon: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 17h18" />
    <path d="M4 17a8 8 0 0 1 16 0" />
    <circle cx="12" cy="7" r="1.5" fill="currentColor" />
  </svg>
);

export const WifiIcon: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.55a11 11 0 0 1 14.08 0" />
    <path d="M1.42 9a16 16 0 0 1 21.16 0" />
    <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
    <line x1="12" y1="20" x2="12.01" y2="20" strokeWidth="3" />
  </svg>
);

export const ActivityIcon: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
    <polygon points="12 13 13 15 15.5 15.2 13.8 16.8 14.3 19 12 17.8 9.7 19 10.2 16.8 8.5 15.2 11 15" fill="currentColor" stroke="none" />
  </svg>
);

export const GeneralIcon: React.FC = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4" />
    <path d="M12 8h.01" />
  </svg>
);

export const SearchIcon: React.FC = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

export const ShareLinkIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

export const BarChartIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" />
  </svg>
);

// ---------------------------------------------------------------------------
// Hero Banner & Candy SVGs
// ---------------------------------------------------------------------------

export const HeroCandyLeft: React.FC = () => (
  <svg
    width="90"
    height="70"
    viewBox="0 0 90 70"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="hero-candy-left"
  >
    <g transform="translate(10, 15) rotate(-22)">
      <path d="M12 18L0 6L3 22L0 28L12 18Z" fill="#90CDF4" fillOpacity="0.75" />
      <rect x="10" y="8" width="30" height="20" rx="10" fill="#76C1EA" fillOpacity="0.85" />
      <path d="M38 18L50 6L47 22L50 28L38 18Z" fill="#90CDF4" fillOpacity="0.75" />
      <ellipse cx="25" cy="14" rx="8" ry="3.5" fill="#ffffff" fillOpacity="0.7" />
    </g>
  </svg>
);

export const HeroCandyRight: React.FC = () => (
  <svg
    width="100"
    height="75"
    viewBox="0 0 100 75"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="hero-candy-right"
  >
    <g transform="translate(25, 12) rotate(18)">
      <path d="M10 16L0 6L2 20L0 26L10 16Z" fill="#FBCFE8" fillOpacity="0.75" />
      <rect x="8" y="7" width="28" height="18" rx="9" fill="#F4A2C5" fillOpacity="0.85" />
      <path d="M34 16L44 6L42 20L44 26L34 16Z" fill="#FBCFE8" fillOpacity="0.75" />
      <ellipse cx="22" cy="12" rx="7" ry="3" fill="#ffffff" fillOpacity="0.7" />
    </g>
    <path
      d="M15 12L16.2 15.5L20 16.5L16.2 17.5L15 21L13.8 17.5L10 16.5L13.8 15.5L15 12Z"
      fill="#F9A8D4"
      fillOpacity="0.85"
    />
    <path
      d="M75 42L75.8 44.5L78.5 45.2L75.8 45.9L75 48.5L74.2 45.9L71.5 45.2L74.2 44.5L75 42Z"
      fill="#FDE047"
      fillOpacity="0.8"
    />
  </svg>
);

export const HeroBanner: React.FC = () => {
  const { t } = useLanguage();
  const { roomStyle } = useTheme();
  const isGamer = roomStyle === 'gamer';
  return (
    <div className="hero-banner">
      <div className="hero-charm-cluster hero-charm-left" aria-hidden="true">
        {isGamer ? (
          <>
            <GamepadProp size={62} className="charm-tilt-left" />
            <PuffyStarCharm size={24} className="charm-float-sub" />
          </>
        ) : (
          <>
            <PuffyLollipopCharm size={54} className="charm-tilt-left" />
            <PuffyWrappedCandyCharm size={46} tone="blue" className="charm-tilt-right" />
            <PuffyStarCharm size={24} className="charm-float-sub" />
          </>
        )}
      </div>
      <div className="hero-charm-cluster hero-charm-right" aria-hidden="true">
        {isGamer ? (
          <>
            <HeadsetProp size={48} />
            <CoffeeMugProp size={42} className="charm-tilt-right" />
          </>
        ) : (
          <>
            <PuffyMacaronCharm size={44} className="charm-tilt-right" />
            <PuffyWrappedCandyCharm size={44} tone="pink" className="charm-tilt-left" />
            <PuffyIceCreamCharm size={46} className="charm-float-sub" />
          </>
        )}
      </div>
      <div className="hero-handwriting">{t('roomWelcomeScript')}</div>
      <h1 className="hero-banner-title">{t('roomWelcomeTitle')}</h1>
      <p className="hero-banner-subtitle">{t('roomWelcomeSub')}</p>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Category Determination Helper
// ---------------------------------------------------------------------------
export function getSurveyCategory(title: string, description?: string | null): {
  id: 'library' | 'canteen' | 'wifi' | 'activity' | 'general';
  name: string;
  icon: React.ReactNode;
  circleColor: 'pink' | 'blue';
  boxClass: string;
} {
  const text = `${title} ${description || ''}`.toLowerCase();
  if (text.includes('ห้องสมุด') || text.includes('หนังสือ') || text.includes('library')) {
    return {
      id: 'library',
      name: 'ห้องสมุดและวิชาการ',
      icon: <BookIcon />,
      circleColor: 'pink',
      boxClass: 'category-library',
    };
  }
  if (text.includes('โรงอาหาร') || text.includes('อาหาร') || text.includes('canteen')) {
    return {
      id: 'canteen',
      name: 'โรงอาหารและบริการ',
      icon: <CanteenIcon />,
      circleColor: 'blue',
      boxClass: 'category-canteen',
    };
  }
  if (text.includes('wi-fi') || text.includes('wifi') || text.includes('อินเทอร์เน็ต') || text.includes('สัญญาณ')) {
    return {
      id: 'wifi',
      name: 'Wi-Fi และเครือข่าย',
      icon: <WifiIcon />,
      circleColor: 'pink',
      boxClass: 'category-wifi',
    };
  }
  if (text.includes('กิจกรรม') || text.includes('นันทนาการ') || text.includes('activity')) {
    return {
      id: 'activity',
      name: 'กิจกรรมนักศึกษา',
      icon: <ActivityIcon />,
      circleColor: 'blue',
      boxClass: 'category-activity',
    };
  }
  return {
    id: 'general',
    name: 'แบบสอบถามทั่วไป',
    icon: <GeneralIcon />,
    circleColor: 'blue',
    boxClass: 'category-general',
  };
}

// ---------------------------------------------------------------------------
// Navigation Bar
// ---------------------------------------------------------------------------
export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const isOwner = user?.role === 'OWNER';
  const homePath = user ? (isOwner ? '/owner/surveys' : '/surveys') : '/login';
  const isMySurveysActive = location.pathname.startsWith('/owner/surveys');
  const isProfileActive = location.pathname === '/profile';
  const isAllSurveysActive =
    location.pathname === '/surveys' ||
    (location.pathname.startsWith('/surveys/') && !isMySurveysActive);

  return (
    <header className="navbar">
      <Link to={homePath} className="brand">
        <span className="brand-title">Pollipop</span>
        <div className="brand-icon">
          <LollipopIcon size={36} />
        </div>
      </Link>

      <div className="navbar-right">
        {user && (
          <nav className="nav-links" aria-label="Main navigation">
            {isOwner ? (
              <>
                <Link
                  to="/owner/surveys"
                  className={`nav-link ${
                    location.pathname === '/owner/surveys' ||
                    (location.pathname.startsWith('/owner/surveys/') &&
                      location.pathname !== '/owner/surveys/new')
                      ? 'active'
                      : ''
                  }`}
                  data-testid="nav-manage-link"
                >
                  {t('navMySurveys')}
                </Link>
                <Link
                  to="/owner/surveys/new"
                  className={`nav-link ${
                    location.pathname === '/owner/surveys/new' ? 'active' : ''
                  }`}
                  data-testid="nav-create-link"
                >
                  {lang === 'th' ? 'สร้างแบบสอบถาม' : 'Create'}
                </Link>
                <Link
                  to="/profile"
                  className={`nav-link ${isProfileActive ? 'active' : ''}`}
                  data-testid="nav-profile-link"
                >
                  {t('navProfile')}
                </Link>
              </>
            ) : (
              <>
                <Link
                  to={homePath}
                  className={`nav-link ${
                    location.pathname === '/surveys' && !location.search.includes('view=board')
                      ? 'active'
                      : ''
                  }`}
                >
                  {t('navHome')}
                </Link>
                <Link
                  to="/surveys?view=board"
                  className={`nav-link ${
                    location.search.includes('view=board') ||
                    location.pathname.startsWith('/surveys/')
                      ? 'active'
                      : ''
                  }`}
                >
                  {t('navSurveys')}
                </Link>
                <Link
                  to="/profile"
                  className={`nav-link ${isProfileActive ? 'active' : ''}`}
                  data-testid="nav-profile-link"
                >
                  {t('navProfile')}
                </Link>
              </>
            )}
          </nav>
        )}

        <div className="navbar-controls">
          <button
            type="button"
            className="nav-pill-btn"
            onClick={toggleLang}
            aria-label="Toggle language TH/EN"
            data-testid="lang-toggle-btn"
          >
            {lang === 'th' ? 'TH / EN' : 'EN / TH'}
          </button>

          <button
            type="button"
            className="nav-pill-btn"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? t('darkMode') : t('lightMode')}
            data-testid="theme-toggle-btn"
          >
            {theme === 'light' ? t('darkMode') : t('lightMode')}
          </button>

          {user ? (
            <div className="nav-user">
              <Link to="/profile" className="nav-avatar" title={user.name}>
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </Link>
              <div className="nav-user-info">
                <span data-testid="nav-user-name" style={{ fontWeight: 600 }}>
                  {user.name}
                </span>
                <span className="badge badge-role" data-testid="nav-user-role">
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-outline"
                style={{ fontSize: '0.82rem', padding: '0.35rem 0.75rem' }}
                onClick={handleLogout}
                data-testid="logout-btn"
              >
                {t('navLogout')}
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary" style={{ fontSize: '0.84rem', padding: '0.4rem 0.9rem' }}>
              {t('navLogin')}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

// ---------------------------------------------------------------------------
// Login & Register Page (Full-Viewport Spacious Pastel Card)
// ---------------------------------------------------------------------------
const LoginPage: React.FC = () => {
  const { user, login, sessionExpiredMessage, clearSessionExpiredMessage } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regDept, setRegDept] = useState('CPE');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [registerNotice, setRegisterNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitGuardRef = useRef(createSubmitGuard());

  useEffect(() => {
    if (user) {
      navigate(user.role === 'OWNER' ? '/owner/surveys' : '/surveys', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitGuardRef.current.run(async () => {
      setError(null);
      setRegisterNotice(null);
      clearSessionExpiredMessage();
      setSubmitting(true);
      try {
        const loggedIn = await login(email, password);
        navigate(loggedIn.role === 'OWNER' ? '/owner/surveys' : '/surveys', { replace: true });
      } catch (err: any) {
        const apiErr = err as ApiErrorShape;
        if (apiErr.details && apiErr.details.length > 0) {
          setError(apiErr.details.map((d) => d.message).join(', '));
        } else {
          setError(getUserFriendlyErrorMessage(err, t('loginErrorFallback')));
        }
      } finally {
        setSubmitting(false);
      }
    });
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRegisterNotice(null);
    if (!regName.trim() || !regEmail.trim() || !regPassword.trim()) {
      setError(t('registerRequiredErr'));
      return;
    }
    if (regPassword.length < 8) {
      setError(t('registerPassLenErr'));
      return;
    }
    if (regPassword !== regConfirm) {
      setError(t('registerPassMatchErr'));
      return;
    }
    setRegisterNotice(t('registerPreviewSuccess'));
  };

  return (
    <div className="login-fullscreen-wrap">
      <div className="card login-card login-card-expanded" style={{ position: 'relative', marginBottom: 0 }}>
        <CornerCandyDecor />
        <div className="login-card-header">
          <div className="hero-handwriting login-handwriting">
            {t('roomWelcomeScript')}
          </div>
          <div className="login-brand-row">
            <span className="brand-title login-brand-title">Pollipop</span>
            <LollipopIcon size={44} />
          </div>
          <h2 className="login-heading">
            {authMode === 'login' ? t('loginTitle') : t('registerTitle')}
          </h2>
          <p className="login-sub">
            {authMode === 'login' ? t('loginSub') : t('registerSub')}
          </p>
        </div>

        {sessionExpiredMessage && (
          <div className="alert-error" role="alert" data-testid="session-expired-toast">
            {sessionExpiredMessage}
          </div>
        )}

        {error && (
          <div className="alert-error" data-testid="login-error">
            {error}
          </div>
        )}

        {registerNotice && (
          <div className="alert-success" data-testid="register-notice">
            {registerNotice}
          </div>
        )}

        {authMode === 'login' ? (
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="email">{t('emailLabel')}</label>
              <input
                id="email"
                type="email"
                className="input login-input-lg"
                placeholder="owner1@pollipop.local / student1@pollipop.local"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="email-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">{t('passwordLabel')}</label>
              <input
                id="password"
                type="password"
                className="input login-input-lg"
                placeholder={t('passwordPlaceholder')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="password-input"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary login-submit-lg"
              disabled={submitting}
              data-testid="login-submit"
            >
              {submitting ? t('loggingInBtn') : t('loginBtn')}
            </button>

            <div className="login-switch-row">
              <span>{t('noAccountPrompt')}</span>
              <button
                type="button"
                className="login-switch-btn"
                onClick={() => {
                  setAuthMode('register');
                  setError(null);
                  setRegisterNotice(null);
                }}
                data-testid="open-register-btn"
              >
                {t('createAccountBtn')}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} noValidate>
            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="reg-name">{t('profileDisplayName')}</label>
                <input
                  id="reg-name"
                  className="input login-input-lg"
                  placeholder={t('registerNamePlaceholder')}
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  data-testid="register-name-input"
                />
              </div>
              <div className="form-group">
                <label htmlFor="reg-dept">{t('profileFaculty')}</label>
                <input
                  id="reg-dept"
                  className="input login-input-lg"
                  value={regDept}
                  onChange={(e) => setRegDept(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-email">{t('emailLabel')}</label>
              <input
                id="reg-email"
                type="email"
                className="input login-input-lg"
                placeholder="student@university.ac.th"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                data-testid="register-email-input"
              />
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="reg-pass">{t('passwordLabel')}</label>
                <input
                  id="reg-pass"
                  type="password"
                  className="input login-input-lg"
                  placeholder={t('registerPassPlaceholder')}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="reg-confirm">{t('registerConfirmPass')}</label>
                <input
                  id="reg-confirm"
                  type="password"
                  className="input login-input-lg"
                  placeholder={t('registerConfirmPlaceholder')}
                  value={regConfirm}
                  onChange={(e) => setRegConfirm(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary login-submit-lg"
              data-testid="register-submit"
            >
              {t('createAccountBtn')}
            </button>

            <div className="login-switch-row">
              <span>{t('haveAccountPrompt')}</span>
              <button
                type="button"
                className="login-switch-btn"
                onClick={() => {
                  setAuthMode('login');
                  setError(null);
                  setRegisterNotice(null);
                }}
                data-testid="back-to-login-btn"
              >
                {t('loginBtn')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

function formatSurveyDeadline(closesAt?: string | null): string | null {
  if (!closesAt) return null;
  const d = new Date(closesAt);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ---------------------------------------------------------------------------
// Owner Survey Dashboard
// ---------------------------------------------------------------------------
interface OwnerSurveyItem {
  id: string;
  title: string;
  description: string | null;
  mode: string;
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  closesAt?: string | null;
  isExpired?: boolean;
  questionCount: number;
  responseCount: number;
}

const OwnerDashboardPage: React.FC = () => {
  const { lang, t, localizeSampleText } = useLanguage();
  const [surveys, setSurveys] = useState<OwnerSurveyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'DRAFT' | 'CLOSED'>('ALL');
  const [sortBy, setSortBy] = useState<'latest' | 'oldest' | 'responses'>('latest');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadSurveys = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<OwnerSurveyItem[]>('/api/surveys');
      setSurveys(data);
    } catch (err: any) {
      setError(err.message || (lang === 'th' ? 'ไม่สามารถโหลดรายการแบบสอบถามได้' : 'Failed to load surveys.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSurveys();
  }, []);

  const handlePublish = async (id: string) => {
    setError(null);
    try {
      await apiRequest(`/api/surveys/${id}/publish`, { method: 'POST' });
      await loadSurveys();
    } catch (err: any) {
      setError(err.message || (lang === 'th' ? 'ไม่สามารถเผยแพร่แบบสอบถามได้' : 'Failed to publish survey.'));
    }
  };

  const handleClose = async (id: string) => {
    setError(null);
    try {
      await apiRequest(`/api/surveys/${id}/close`, { method: 'POST' });
      await loadSurveys();
    } catch (err: any) {
      setError(err.message || (lang === 'th' ? 'ไม่สามารถปิดรับคำตอบได้' : 'Failed to close survey.'));
    }
  };

  const handleShareLink = (id: string) => {
    const url = `${window.location.origin}/surveys/${id}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    });
  };

  const counts = useMemo(() => {
    const total = surveys.length;
    const published = surveys.filter((s) => s.status === 'PUBLISHED').length;
    const draft = surveys.filter((s) => s.status === 'DRAFT').length;
    const closed = surveys.filter((s) => s.status === 'CLOSED').length;
    return { total, published, draft, closed };
  }, [surveys]);

  const filteredSurveys = useMemo(() => {
    const list = surveys.filter((s) => {
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchTitle = s.title.toLowerCase().includes(query);
        const matchDesc = s.description ? s.description.toLowerCase().includes(query) : false;
        if (!matchTitle && !matchDesc) return false;
      }
      return true;
    });
    if (sortBy === 'oldest') {
      return [...list].reverse();
    }
    if (sortBy === 'responses') {
      return [...list].sort((a, b) => (b.responseCount || 0) - (a.responseCount || 0));
    }
    return list;
  }, [surveys, statusFilter, searchQuery, sortBy]);

  return (
    <div className="container">
      {/* Top Hero Banner */}
      <HeroBanner />

      {/* Section Header */}
      <div className="section-meta-tag">{lang === 'th' ? 'มุมเล็ก ๆ ของฉัน' : 'YOUR LITTLE CORNER'}</div>
      <div className="page-header">
        <div>
          <h2 className="page-title">
            <span>{t('ownerCornerTitle')}</span>
            <span className="title-count-badge">{counts.total}</span>
          </h2>
          <p className="page-desc">
            {t('ownerCornerSub')}
          </p>
        </div>
        <Link
          to="/owner/surveys/new"
          className="btn-primary-create"
          data-testid="create-survey-link"
        >
          {t('createNewSurvey')}
        </Link>
      </div>

      {/* Search and Sort Row */}
      <div className="controls-row">
        <div className="search-input-wrapper">
          <SearchIcon />
          <input
            type="text"
            className="search-input"
            placeholder={t('searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span className="search-shortcut-pill">/</span>
        </div>

        <label className="sort-dropdown" style={{ cursor: 'pointer' }}>
          <span>{lang === 'th' ? 'เรียงตาม' : 'Sort by'}</span>
          <select
            aria-label={lang === 'th' ? 'เรียงลำดับแบบสอบถาม' : 'Sort surveys'}
            data-testid="owner-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'latest' | 'oldest' | 'responses')}
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--text-main)',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="latest">{lang === 'th' ? 'ล่าสุด' : 'Latest'}</option>
            <option value="oldest">{lang === 'th' ? 'เก่าสุด' : 'Oldest'}</option>
            <option value="responses">{lang === 'th' ? 'ผู้ตอบมากสุด' : 'Most Responses'}</option>
          </select>
        </label>
      </div>

      {/* Status Filter Tabs */}
      <div className="tabs-bar">
        <div className="tabs-group">
          <button
            type="button"
            className={`tab-btn ${statusFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setStatusFilter('ALL')}
          >
            <span>{t('filterAll')}</span>
            <span className="tab-pill">{counts.total}</span>
          </button>
          <button
            type="button"
            className={`tab-btn ${statusFilter === 'PUBLISHED' ? 'active' : ''}`}
            onClick={() => setStatusFilter('PUBLISHED')}
          >
            <span>{t('filterPublished')}</span>
            <span className="tab-pill">{counts.published}</span>
          </button>
          <button
            type="button"
            className={`tab-btn ${statusFilter === 'DRAFT' ? 'active' : ''}`}
            onClick={() => setStatusFilter('DRAFT')}
          >
            <span>{t('filterDraft')}</span>
            <span className="tab-pill">{counts.draft}</span>
          </button>
          <button
            type="button"
            className={`tab-btn ${statusFilter === 'CLOSED' ? 'active' : ''}`}
            onClick={() => setStatusFilter('CLOSED')}
          >
            <span>{t('filterClosed')}</span>
            <span className="tab-pill">{counts.closed}</span>
          </button>
        </div>
        <div className="tabs-total-count">
          {filteredSurveys.length} {t('surveysCountSuffix')}
        </div>
      </div>

      {copiedId && (
        <div className="alert-success" style={{ padding: '0.65rem 1rem', marginBottom: '1rem', fontSize: '0.88rem' }}>
          {t('shareCopied')}
        </div>
      )}

      {error && (
        <div className="alert-error" data-testid="owner-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          {t('loadingSurveys')}
        </div>
      ) : filteredSurveys.length === 0 ? (
        <div className="empty-state" data-testid="empty-surveys">
          <CandyJarIllustration />
          <div className="empty-state-title">{t('emptyBoardTitle')}</div>
          <div className="empty-state-text">
            {surveys.length === 0
              ? (lang === 'th'
                  ? 'คุณยังไม่มีแบบสอบถามที่สร้างขึ้น กดปุ่มสร้างแบบสอบถามใหม่เพื่อเริ่มออกแบบคำถาม'
                  : 'You have not created any surveys yet. Click Create New Survey to get started.')
              : t('emptyBoardFiltered')}
          </div>
          {surveys.length === 0 && (
            <Link to="/owner/surveys/new" className="btn-primary-create">
              {t('createNewSurvey')}
            </Link>
          )}
        </div>
      ) : (
        filteredSurveys.map((s) => {
          const category = getSurveyCategory(s.title, s.description);
          return (
            <div className="card" key={s.id} data-testid={`survey-card-${s.id}`}>
              <div className="survey-card-layout">
                {/* Left section: Icon + Info */}
                <div className="survey-card-left">
                  <div className={`category-icon-circle ${category.circleColor}`}>
                    {category.icon}
                  </div>
                  <div className="survey-details">
                    <h3 className="survey-title-text">{localizeSampleText(s.title)}</h3>
                    {s.description && (
                      <p className="survey-desc-text">{localizeSampleText(s.description)}</p>
                    )}
                    <div className="survey-meta-row">
                      <span
                        className={`badge ${
                          s.status === 'DRAFT'
                            ? 'badge-draft'
                            : s.status === 'PUBLISHED'
                            ? 'badge-published'
                            : 'badge-closed'
                        }`}
                        data-testid={`survey-status-${s.id}`}
                      >
                        {s.status === 'DRAFT'
                          ? t('statusDraft')
                          : s.status === 'PUBLISHED'
                          ? t('statusPublished')
                          : t('statusClosed')}
                      </span>
                      <span className="meta-dot">•</span>
                      <span>{s.questionCount} {t('questionsUnit')}</span>
                      <span className="meta-dot">•</span>
                      <span>
                        {s.responseCount > 0
                          ? `${s.responseCount} ${t('responsesUnit')}`
                          : t('noResponsesYet')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right section: Action Buttons */}
                <div className="card-actions-group">
                  <button
                    type="button"
                    className="icon-action-btn"
                    onClick={() => handleShareLink(s.id)}
                    title={lang === 'th' ? 'คัดลอกลิงก์สำหรับแชร์' : 'Copy share link'}
                    aria-label={lang === 'th' ? 'คัดลอกลิงก์สำหรับแชร์' : 'Copy share link'}
                  >
                    <ShareLinkIcon />
                  </button>

                  {s.status === 'DRAFT' && (
                    <>
                      <Link
                        to={`/owner/surveys/${s.id}/edit`}
                        className="btn btn-outline"
                        style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}
                        data-testid={`edit-survey-link-${s.id}`}
                      >
                        {lang === 'th' ? 'แก้ไข' : 'Edit'}
                      </Link>
                      <button
                        type="button"
                        className="btn-publish-draft"
                        onClick={() => handlePublish(s.id)}
                        data-testid={`publish-btn-${s.id}`}
                      >
                        {t('publishBtn')}
                      </button>
                    </>
                  )}

                  {s.status === 'PUBLISHED' && (
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ fontSize: '0.8rem', padding: '0.35rem 0.65rem' }}
                      onClick={() => handleClose(s.id)}
                      data-testid={`close-btn-${s.id}`}
                    >
                      {t('closeSurveyBtn')}
                    </button>
                  )}

                  <Link
                    to={`/owner/surveys/${s.id}/summary`}
                    className="summary-btn"
                    data-testid={`summary-link-${s.id}`}
                  >
                    <BarChartIcon />
                    <span>{t('summaryBtn')}</span>
                  </Link>
                </div>
              </div>
            </div>
          );
        })
      )}

      {/* Sweet Footer Note */}
      <div className="sweet-footer">{t('footerNote')}</div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Create Survey Page
// ---------------------------------------------------------------------------
type SurveyQuestionType = 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'RATING' | 'SHORT_TEXT';

interface DraftQuestionForm {
  text: string;
  type: SurveyQuestionType;
  required: boolean;
  options: string[];
}

function toDatetimeLocalValue(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

interface EditSurveyDetailDto {
  id: string;
  title: string;
  description: string | null;
  mode: 'IDENTIFIED' | 'ANONYMOUS';
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  targetDepartment?: string | null;
  closesAt?: string | null;
  questions: {
    id: string;
    text: string;
    type: SurveyQuestionType;
    required: boolean;
    orderIndex: number;
    options: { id: string; text: string; orderIndex: number }[];
  }[];
}

const EditSurveyPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED' | 'CLOSED'>('DRAFT');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mode, setMode] = useState<'IDENTIFIED' | 'ANONYMOUS'>('IDENTIFIED');
  const [targetDepartment, setTargetDepartment] = useState<string>('');
  const [closesAt, setClosesAt] = useState('');
  const [questions, setQuestions] = useState<DraftQuestionForm[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitGuardRef = useRef(createSubmitGuard());

  useEffect(() => {
    if (!id) return;
    apiRequest<EditSurveyDetailDto>(`/api/surveys/${id}`)
      .then((data) => {
        setStatus(data.status);
        setTitle(data.title);
        setDescription(data.description || '');
        setMode(data.mode);
        setTargetDepartment(data.targetDepartment || '');
        setClosesAt(toDatetimeLocalValue(data.closesAt));
        setQuestions(
          data.questions.map((q) => ({
            text: q.text,
            type: q.type,
            required: q.required,
            options:
              q.type === 'SINGLE_CHOICE' || q.type === 'MULTIPLE_CHOICE'
                ? q.options.map((o) => o.text)
                : [],
          }))
        );
      })
      .catch((err) => setError(err.message || 'ไม่สามารถโหลดข้อมูลแบบสอบถามได้'))
      .finally(() => setLoading(false));
  }, [id]);

  const moveQuestion = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= questions.length) return;
    const copy = [...questions];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setQuestions(copy);
  };

  const addQuestion = () => {
    setQuestions([...questions, { text: '', type: 'SINGLE_CHOICE', required: true, options: ['', ''] }]);
  };

  const removeQuestion = (idx: number) => {
    if (questions.length <= 1) return;
    setQuestions(questions.filter((_, i) => i !== idx));
  };

  const updateQuestion = (idx: number, patch: Partial<DraftQuestionForm>) => {
    const copy = [...questions];
    copy[idx] = { ...copy[idx], ...patch };
    if (
      (patch.type === 'SINGLE_CHOICE' || patch.type === 'MULTIPLE_CHOICE') &&
      copy[idx].options.length < 2
    ) {
      copy[idx].options = ['', ''];
    }
    setQuestions(copy);
  };

  const updateOption = (qIdx: number, optIdx: number, val: string) => {
    const copy = [...questions];
    const opts = [...copy[qIdx].options];
    opts[optIdx] = val;
    copy[qIdx] = { ...copy[qIdx], options: opts };
    setQuestions(copy);
  };

  const addOption = (qIdx: number) => {
    const copy = [...questions];
    if (copy[qIdx].options.length >= 10) return;
    copy[qIdx] = { ...copy[qIdx], options: [...copy[qIdx].options, ''] };
    setQuestions(copy);
  };

  const removeOption = (qIdx: number, optIdx: number) => {
    const copy = [...questions];
    if (copy[qIdx].options.length <= 2) return;
    copy[qIdx] = { ...copy[qIdx], options: copy[qIdx].options.filter((_, i) => i !== optIdx) };
    setQuestions(copy);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || status !== 'DRAFT') return;
    await submitGuardRef.current.run(async () => {
      setError(null);
      setSubmitting(true);
      try {
        let closesAtPayload: string | null = null;
        if (closesAt.trim()) {
          const parsedDate = new Date(closesAt);
          closesAtPayload = Number.isNaN(parsedDate.getTime()) ? closesAt : parsedDate.toISOString();
        }
        await apiRequest(`/api/surveys/${id}`, {
          method: 'PUT',
          body: JSON.stringify({
            title,
            description: description || null,
            mode,
            targetDepartment: targetDepartment.trim() ? targetDepartment.trim() : null,
            closesAt: closesAtPayload,
            questions: questions.map((q) => ({
              text: q.text,
              type: q.type,
              required: q.required,
              ...(q.type === 'SINGLE_CHOICE' || q.type === 'MULTIPLE_CHOICE' ? { options: q.options } : {}),
            })),
          }),
        });
        navigate('/owner/surveys');
      } catch (err: any) {
        const apiErr = err as ApiErrorShape;
        if (apiErr.details && apiErr.details.length > 0) {
          setError(apiErr.details.map((d) => `${d.field}: ${d.message}`).join(' | '));
        } else {
          setError(getUserFriendlyErrorMessage(err, 'ไม่สามารถบันทึกการแก้ไขได้'));
        }
      } finally {
        setSubmitting(false);
      }
    });
  };

  if (loading) {
    return (
      <div className="container">
        <div className="empty-state">{t('loadingSurvey')}</div>
      </div>
    );
  }

  const editLock = getEditSurveyLockState(status);

  return (
    <div className="container" style={{ maxWidth: '820px' }}>
      <div className="page-header">
        <div>
          <Link to="/owner/surveys" style={{ fontSize: '0.88rem', color: 'var(--text-muted)', textDecoration: 'none' }}>
            ← {t('backToManage')}
          </Link>
          <h2 className="page-title" style={{ marginTop: '0.35rem' }}>
            {lang === 'th' ? 'แก้ไขแบบสอบถามฉบับร่าง' : 'Edit Draft Survey'}
          </h2>
        </div>
      </div>

      {!editLock.canEdit && (
        <div className="alert alert-error" data-testid="edit-non-draft-notice">
          {editLock.lockNotice}
        </div>
      )}

      {error && (
        <div className="alert alert-error" data-testid="edit-survey-error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card" style={{ opacity: status !== 'DRAFT' ? 0.65 : 1 }}>
        <fieldset disabled={status !== 'DRAFT' || submitting} style={{ border: 'none', padding: 0, margin: 0 }}>
          <div className="form-group">
            <label className="form-label">{lang === 'th' ? 'ชื่อแบบสอบถาม *' : 'Survey Title *'}</label>
            <input
              type="text"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              data-testid="edit-survey-title-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">{lang === 'th' ? 'คำอธิบาย' : 'Description'}</label>
            <textarea
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">{lang === 'th' ? 'โหมดแบบสอบถาม' : 'Privacy Mode'}</label>
              <select
                className="select"
                value={mode}
                onChange={(e) => setMode(e.target.value as 'IDENTIFIED' | 'ANONYMOUS')}
              >
                <option value="IDENTIFIED">{lang === 'th' ? 'ระบุตัวตน (IDENTIFIED)' : 'Identified (IDENTIFIED)'}</option>
                <option value="ANONYMOUS">{lang === 'th' ? 'ไม่ระบุตัวตน (ANONYMOUS)' : 'Anonymous (ANONYMOUS)'}</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">{lang === 'th' ? 'ภาควิชาเป้าหมาย' : 'Target Department'}</label>
              <select
                className="select"
                value={targetDepartment}
                onChange={(e) => setTargetDepartment(e.target.value)}
                data-testid="edit-survey-dept-select"
              >
                <option value="">{lang === 'th' ? 'ทุกภาควิชา' : 'All Departments'}</option>
                <option value="CPE">CPE</option>
                <option value="ENV">ENV</option>
                <option value="ME">ME</option>
                <option value="ECE">ECE</option>
                <option value="ISE">ISE</option>
                <option value="CRE">CRE</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              {lang === 'th' ? 'วันเวลาปิดรับคำตอบอัตโนมัติ (ไม่บังคับ)' : 'Auto-Close Deadline (Optional)'}
            </label>
            <input
              type="datetime-local"
              className="input"
              value={closesAt}
              onChange={(e) => setClosesAt(e.target.value)}
              data-testid="edit-survey-closes-at-input"
            />
          </div>

          <h3 style={{ marginTop: '1.25rem', marginBottom: '0.75rem' }}>
            {lang === 'th' ? `รายการคำถาม (${questions.length})` : `Questions (${questions.length})`}
          </h3>
          {questions.map((q, qIdx) => (
            <div key={qIdx} className="question-box" style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <strong>{lang === 'th' ? `คำถามข้อที่ ${qIdx + 1}` : `Question ${qIdx + 1}`}</strong>
                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  <button type="button" className="btn btn-outline" onClick={() => moveQuestion(qIdx, -1)} disabled={qIdx === 0}>
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => moveQuestion(qIdx, 1)}
                    disabled={qIdx === questions.length - 1}
                  >
                    ↓
                  </button>
                  {questions.length > 1 && (
                    <button type="button" className="btn btn-danger" onClick={() => removeQuestion(qIdx)}>
                      {lang === 'th' ? 'ลบข้อนี้' : 'Remove'}
                    </button>
                  )}
                </div>
              </div>

              <div className="form-group">
                <input
                  type="text"
                  className="input"
                  value={q.text}
                  onChange={(e) => updateQuestion(qIdx, { text: e.target.value })}
                  placeholder={lang === 'th' ? 'ข้อความคำถาม' : 'Question text'}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                <select
                  className="select"
                  value={q.type}
                  onChange={(e) => updateQuestion(qIdx, { type: e.target.value as SurveyQuestionType })}
                  style={{ maxWidth: '260px' }}
                >
                  <option value="SINGLE_CHOICE">{lang === 'th' ? 'ตัวเลือกเดียว (SINGLE_CHOICE)' : 'Single Choice (SINGLE_CHOICE)'}</option>
                  <option value="MULTIPLE_CHOICE">{lang === 'th' ? 'หลายตัวเลือก (MULTIPLE_CHOICE)' : 'Multiple Choice (MULTIPLE_CHOICE)'}</option>
                  <option value="RATING">{lang === 'th' ? 'ให้คะแนน 1–5 (RATING)' : 'Rating 1–5 (RATING)'}</option>
                  <option value="SHORT_TEXT">{lang === 'th' ? 'คำตอบสั้น (SHORT_TEXT)' : 'Short Text (SHORT_TEXT)'}</option>
                </select>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={q.required}
                    onChange={(e) => updateQuestion(qIdx, { required: e.target.checked })}
                  />
                  {t('requiredLabel')}
                </label>
              </div>

              {(q.type === 'SINGLE_CHOICE' || q.type === 'MULTIPLE_CHOICE') && (
                <div style={{ paddingLeft: '0.75rem' }}>
                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem' }}>
                      <input
                        type="text"
                        className="input"
                        value={opt}
                        onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                        placeholder={lang === 'th' ? `ตัวเลือกที่ ${optIdx + 1}` : `Option ${optIdx + 1}`}
                        required
                      />
                      {q.options.length > 2 && (
                        <button type="button" className="btn btn-outline" onClick={() => removeOption(qIdx, optIdx)}>
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  {q.options.length < 10 && (
                    <button type="button" className="btn btn-outline" onClick={() => addOption(qIdx)}>
                      {lang === 'th' ? '+ เพิ่มตัวเลือก' : '+ Add Option'}
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.25rem' }}>
            <button type="button" className="btn btn-outline" onClick={addQuestion}>
              {lang === 'th' ? '+ เพิ่มคำถาม' : '+ Add Question'}
            </button>
            <button type="submit" className="btn btn-primary" data-testid="save-edit-survey-btn" disabled={submitting}>
              {submitting
                ? (lang === 'th' ? 'กำลังบันทึก...' : 'Saving...')
                : (lang === 'th' ? 'บันทึกการแก้ไข' : 'Save Draft')}
            </button>
          </div>
        </fieldset>
      </form>
    </div>
  );
};

const CreateSurveyPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mode, setMode] = useState<'IDENTIFIED' | 'ANONYMOUS'>('IDENTIFIED');
  const [targetDepartment, setTargetDepartment] = useState<string>('');
  const [closesAt, setClosesAt] = useState('');
  const [questions, setQuestions] = useState<DraftQuestionForm[]>([
    {
      text: '',
      type: 'SINGLE_CHOICE',
      required: true,
      options: lang === 'th' ? ['ดีมาก', 'ดี'] : ['Excellent', 'Good'],
    },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitGuardRef = useRef(createSubmitGuard());

  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        text: '',
        type: 'RATING',
        required: true,
        options: lang === 'th' ? ['ตัวเลือก 1', 'ตัวเลือก 2'] : ['Option 1', 'Option 2'],
      },
    ]);
  };

  const removeQuestion = (idx: number) => {
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateQuestion = (idx: number, patch: Partial<DraftQuestionForm>) => {
    setQuestions((prev) => prev.map((q, i) => (i === idx ? { ...q, ...patch } : q)));
  };

  const addOption = (qIdx: number) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx
          ? { ...q, options: [...q.options, lang === 'th' ? `ตัวเลือก ${q.options.length + 1}` : `Option ${q.options.length + 1}`] }
          : q
      )
    );
  };

  const removeOption = (qIdx: number, optIdx: number) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx ? { ...q, options: q.options.filter((_, oi) => oi !== optIdx) } : q
      )
    );
  };

  const updateOptionText = (qIdx: number, optIdx: number, val: string) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx
          ? { ...q, options: q.options.map((opt, oi) => (oi === optIdx ? val : opt)) }
          : q
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitGuardRef.current.run(async () => {
      setError(null);
      setSubmitting(true);
      try {
        let closesAtPayload: string | null = null;
        if (closesAt.trim()) {
          const parsedDate = new Date(closesAt);
          closesAtPayload = Number.isNaN(parsedDate.getTime()) ? closesAt : parsedDate.toISOString();
        }
        await apiRequest('/api/surveys', {
          method: 'POST',
          body: JSON.stringify({
            title,
            description: description || undefined,
            mode,
            targetDepartment: targetDepartment.trim() ? targetDepartment.trim() : null,
            closesAt: closesAtPayload,
            questions: questions.map((q) => ({
              text: q.text,
              type: q.type,
              required: q.required,
              options: q.type === 'SINGLE_CHOICE' || q.type === 'MULTIPLE_CHOICE' ? q.options : undefined,
            })),
          }),
        });
        navigate('/owner/surveys');
      } catch (err: any) {
        const apiErr = err as ApiErrorShape;
        if (apiErr.details && apiErr.details.length > 0) {
          setError(apiErr.details.map((d) => `${d.field}: ${d.message}`).join(' | '));
        } else {
          setError(getUserFriendlyErrorMessage(err, 'ไม่สามารถสร้างแบบสอบถามได้'));
        }
      } finally {
        setSubmitting(false);
      }
    });
  };

  return (
    <div className="container" style={{ maxWidth: 840 }}>
      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.45rem' }}>
          {lang === 'th' ? 'สร้างแบบสอบถามใหม่' : 'Create Draft Survey'}
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          {lang === 'th'
            ? 'กำหนดชื่อ วัตถุประสงค์ คำอธิบาย และสร้างชุดคำถามสำหรับสำรวจความคิดเห็นของนักศึกษา'
            : 'Configure the title, description, privacy mode, target department, deadline, and questions.'}
        </p>

        {error && (
          <div className="alert-error" data-testid="create-survey-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="survey-title">{lang === 'th' ? 'ชื่อแบบสอบถาม *' : 'Survey Title *'}</label>
            <input
              id="survey-title"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                lang === 'th'
                  ? 'เช่น ความพึงพอใจต่อบริการพื้นที่การเรียนรู้ในมหาวิทยาลัย'
                  : 'e.g. Campus Study Space Satisfaction Survey'
              }
              data-testid="survey-title-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="survey-desc">{lang === 'th' ? 'คำอธิบายเพิ่มเติม' : 'Description'}</label>
            <textarea
              id="survey-desc"
              className="textarea"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                lang === 'th'
                  ? 'คำชี้แจง วัตถุประสงค์ หรือระยะเวลาการสำรวจสำหรับผู้ตอบแบบสอบถาม'
                  : 'Purpose, instructions, or survey schedule for respondents'
              }
              data-testid="survey-desc-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="survey-mode">{lang === 'th' ? 'โหมดความเป็นส่วนตัวของแบบสอบถาม' : 'Privacy Mode'}</label>
            <select
              id="survey-mode"
              className="select"
              value={mode}
              onChange={(e) => setMode(e.target.value as 'IDENTIFIED' | 'ANONYMOUS')}
              data-testid="survey-mode-select"
            >
              <option value="IDENTIFIED">
                {lang === 'th'
                  ? 'IDENTIFIED (ระบุตัวตน — นักศึกษาตรวจดูคำตอบของตนเองย้อนหลังได้)'
                  : 'IDENTIFIED (Respondents can view their own submitted answers)'}
              </option>
              <option value="ANONYMOUS">
                {lang === 'th'
                  ? 'ANONYMOUS (ไม่ระบุตัวตน — บันทึกผลแบบ Decoupled เพื่อคุ้มครองความเป็นส่วนตัว)'
                  : 'ANONYMOUS (Decoupled storage for full respondent privacy)'}
              </option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="survey-target-dept">{lang === 'th' ? 'ภาควิชาเป้าหมาย' : 'Target Department'}</label>
            <select
              id="survey-target-dept"
              className="select"
              value={targetDepartment}
              onChange={(e) => setTargetDepartment(e.target.value)}
              data-testid="survey-target-dept-select"
            >
              <option value="">{lang === 'th' ? 'ทุกภาควิชา' : 'All Departments'}</option>
              <option value="CPE">CPE</option>
              <option value="ENV">ENV</option>
              <option value="ME">ME</option>
              <option value="ECE">ECE</option>
              <option value="ISE">ISE</option>
              <option value="CRE">CRE</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="survey-closes-at">
              {lang === 'th' ? 'กำหนดวันเวลาปิดรับคำตอบอัตโนมัติ (ไม่บังคับ)' : 'Auto-Close Deadline (Optional)'}
            </label>
            <input
              id="survey-closes-at"
              type="datetime-local"
              className="input"
              value={closesAt}
              onChange={(e) => setClosesAt(e.target.value)}
              data-testid="survey-closes-at-input"
            />
            <small style={{ color: 'var(--text-muted)', fontSize: '0.82rem', display: 'block', marginTop: '0.25rem' }}>
              {lang === 'th'
                ? 'หากเว้นว่าง แบบสอบถามจะเปิดรับคำตอบจนกว่าเจ้าของแบบสอบถามจะกดปิดด้วยตนเอง'
                : 'Leave empty to keep the survey open until manually closed by the owner.'}
            </small>
          </div>

          <hr style={{ margin: '1.75rem 0', borderColor: 'var(--border-subtle)' }} />
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
            {lang === 'th' ? `รายการคำถาม (${questions.length} ข้อ)` : `Questions (${questions.length})`}
          </h3>

          {questions.map((q, qIdx) => (
            <div
              key={qIdx}
              className="card"
              style={{ background: '#fdfbfe', border: '1px solid var(--border-subtle)' }}
              data-testid={`question-block-${qIdx}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                <strong style={{ color: 'var(--candy-pink-500)', fontSize: '0.98rem' }}>
                  {lang === 'th' ? `คำถามข้อที่ ${qIdx + 1}` : `Question ${qIdx + 1}`}
                </strong>
                {questions.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: '0.3rem 0.75rem', fontSize: '0.8rem' }}
                    onClick={() => removeQuestion(qIdx)}
                  >
                    {lang === 'th' ? 'ลบข้อนี้' : 'Remove'}
                  </button>
                )}
              </div>

              <div className="form-group">
                <label>{lang === 'th' ? 'โจทย์คำถาม *' : 'Question Prompt *'}</label>
                <input
                  className="input"
                  value={q.text}
                  onChange={(e) => updateQuestion(qIdx, { text: e.target.value })}
                  placeholder={lang === 'th' ? 'กรอกโจทย์คำถามที่ต้องการถามนักศึกษา' : 'Enter question text'}
                  data-testid={`question-text-${qIdx}`}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 240 }}>
                  <label>{lang === 'th' ? 'ประเภทคำถาม' : 'Question Type'}</label>
                  <select
                    className="select"
                    value={q.type}
                    onChange={(e) =>
                      updateQuestion(qIdx, {
                        type: e.target.value as SurveyQuestionType,
                      })
                    }
                    data-testid={`question-type-${qIdx}`}
                  >
                    <option value="SINGLE_CHOICE">
                      {lang === 'th' ? 'ตัวเลือกเดียว (SINGLE_CHOICE 2–10 ตัวเลือก)' : 'Single Choice (2–10 options)'}
                    </option>
                    <option value="MULTIPLE_CHOICE">
                      {lang === 'th' ? 'หลายตัวเลือก (MULTIPLE_CHOICE 2–10 ตัวเลือก)' : 'Multiple Choice (2–10 options)'}
                    </option>
                    <option value="RATING">
                      {lang === 'th' ? 'เรตติ้งคะแนน 1–5 (RATING)' : 'Rating Scale 1–5 (RATING)'}
                    </option>
                    <option value="SHORT_TEXT">
                      {lang === 'th' ? 'คำตอบข้อความสั้น (SHORT_TEXT สูงสุด 1,000 ตัวอักษร)' : 'Short Text (max 1,000 chars)'}
                    </option>
                  </select>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '1.2rem', cursor: 'pointer', fontWeight: 500 }}>
                  <input
                    type="checkbox"
                    checked={q.required}
                    onChange={(e) => updateQuestion(qIdx, { required: e.target.checked })}
                    data-testid={`question-required-${qIdx}`}
                  />
                  {t('requiredLabel')}
                </label>
              </div>

              {(q.type === 'SINGLE_CHOICE' || q.type === 'MULTIPLE_CHOICE') && (
                <div style={{ marginTop: '0.75rem' }}>
                  <label style={{ fontWeight: 600, display: 'block', marginBottom: '0.4rem', fontSize: '0.9rem' }}>
                    {lang === 'th' ? 'ตัวเลือกคำตอบ (กำหนดได้ 2–10 ตัวเลือก)' : 'Answer Options (2–10 choices)'}
                  </label>
                  {q.options.map((opt, optIdx) => (
                    <div
                      key={optIdx}
                      style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem' }}
                    >
                      <input
                        className="input"
                        value={opt}
                        onChange={(e) => updateOptionText(qIdx, optIdx, e.target.value)}
                        placeholder={lang === 'th' ? `ตัวเลือกที่ ${optIdx + 1}` : `Option ${optIdx + 1}`}
                        data-testid={`question-${qIdx}-option-${optIdx}`}
                      />
                      {q.options.length > 2 && (
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: '0.4rem 0.75rem' }}
                          onClick={() => removeOption(qIdx, optIdx)}
                          data-testid={`remove-option-${qIdx}-${optIdx}`}
                        >
                          {lang === 'th' ? 'ลบ' : 'Remove'}
                        </button>
                      )}
                    </div>
                  ))}
                  {q.options.length < 10 && (
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ fontSize: '0.84rem', marginTop: '0.25rem' }}
                      onClick={() => addOption(qIdx)}
                      data-testid={`add-option-${qIdx}`}
                    >
                      {lang === 'th' ? '+ เพิ่มตัวเลือก' : '+ Add Option'}
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={addQuestion}
              data-testid="add-question-btn"
            >
              {lang === 'th' ? '+ เพิ่มข้อคำถาม' : '+ Add Question'}
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              data-testid="save-survey-btn"
            >
              {submitting
                ? (lang === 'th' ? 'กำลังบันทึก...' : 'Saving...')
                : (lang === 'th' ? 'บันทึกแบบสอบถามฉบับร่าง' : 'Save Draft Survey')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Respondent Survey List Page
// ---------------------------------------------------------------------------
interface RespondentSurveyItem {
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

const RespondentSurveyListPage: React.FC = () => {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [surveys, setSurveys] = useState<RespondentSurveyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const savedCard = useMemo(() => loadSavedCardConfig(user), [user]);

  const isBoardOpen = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('view') === 'board';
  }, [location.search]);

  useEffect(() => {
    apiRequest<RespondentSurveyItem[]>('/api/surveys')
      .then((data) => setSurveys(data))
      .catch((err) => setError(err.message || 'ไม่สามารถโหลดรายการแบบสอบถามได้'))
      .finally(() => setLoading(false));
  }, []);

  const urgentReminders = useMemo(
    () => get24hReminderSurveys(surveys, user?.department ?? null),
    [surveys, user?.department]
  );

  // F-06 §2.2 C: Poll every 60s while 24h reminder is visible so auto-dismiss catches expiry/closure
  useEffect(() => {
    if (urgentReminders.length === 0) return;
    const timer = window.setInterval(() => {
      apiRequest<RespondentSurveyItem[]>('/api/surveys')
        .then((data) => setSurveys(data))
        .catch(() => {});
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [urgentReminders.length]);

  const handleOpenBoard = () => {
    navigate('/surveys?view=board');
  };

  const handleBackToDesk = () => {
    navigate('/surveys');
  };

  if (!isBoardOpen) {
    return (
      <div className="container room-container desk-page-container">
        <CozyDeskScene
          user={user}
          surveys={surveys}
          savedCard={savedCard}
          onOpenBoard={handleOpenBoard}
        />
        <div className="sweet-footer">{t('footerNote')}</div>
      </div>
    );
  }

  return (
    <div className="container room-container">
      <div className="desk-return-bar">
        <button
          type="button"
          className="btn btn-outline desk-return-btn"
          onClick={handleBackToDesk}
          data-testid="back-to-desk-btn"
        >
          ← {t('deskBackToDesk')}
        </button>
      </div>

      <HeroBanner />

      <div className="cozy-room-layout board-full-width" data-testid="full-width-board-layout">
        {/* Main Centerpiece: Full-Width Wooden Corkboard with Pinned Pastel Notices */}
        <main className="room-main">
          {urgentReminders.length > 0 && (
            <div
              data-testid="in-app-24h-reminder"
              role="status"
              style={{
                marginBottom: '0.85rem',
                padding: '0.65rem 1rem',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #fff5d6 0%, #ffe6ef 100%)',
                border: '1px solid #f4a6c7',
                color: '#5a2d42',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
              }}
            >
              <span>
                {lang === 'th'
                  ? `⚠️ แบบสอบถาม "${urgentReminders[0].title}" จะปิดรับคำตอบใน ${formatRemainingHoursMinutes(
                      urgentReminders[0].remainingMs,
                      'th'
                    )} — ตอบได้เลย`
                  : `⚠️ "${urgentReminders[0].title}" closes in ${formatRemainingHoursMinutes(
                      urgentReminders[0].remainingMs,
                      'en'
                    )} — answer now`}
              </span>
              <Link
                to={`/surveys/${urgentReminders[0].id}`}
                className="btn btn-primary"
                style={{ fontSize: '0.82rem', padding: '0.32rem 0.85rem' }}
                data-testid={`reminder-cta-${urgentReminders[0].id}`}
              >
                {lang === 'th' ? 'ตอบเลย →' : 'Answer now →'}
              </Link>
            </div>
          )}
          <NoticeBoard
            surveys={surveys}
            loading={loading}
            error={error}
            userDepartment={user?.department ?? null}
          />
        </main>
      </div>

      <div className="sweet-footer">{t('footerNote')}</div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Take Survey Page
// ---------------------------------------------------------------------------
const TakeSurveyPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [survey, setSurvey] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<
    Record<string, { optionId?: string; selectedOptionIds?: string[]; ratingValue?: number; textValue?: string }>
  >({});
  const { lang, t, localizeSampleText } = useLanguage();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedResponse, setSubmittedResponse] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitGuardRef = useRef(createSubmitGuard());

  useEffect(() => {
    if (!id) return;
    apiRequest<any>(`/api/surveys/${id}`)
      .then((data) => setSurvey(data))
      .catch((err) => setLoadError(getUserFriendlyErrorMessage(err, 'ไม่พบแบบสอบถามนี้')))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    await submitGuardRef.current.run(async () => {
      setSubmitError(null);
      setSubmitting(true);

      try {
        const payloadAnswers = Object.entries(answers).map(([questionId, val]) => ({
          questionId,
          optionId: val.optionId ?? null,
          selectedOptionIds: val.selectedOptionIds ?? [],
          ratingValue: val.ratingValue ?? null,
          textValue: val.textValue ?? null,
        }));

        const res = await apiRequest<any>(`/api/surveys/${id}/responses`, {
          method: 'POST',
          body: JSON.stringify({ answers: payloadAnswers }),
        });
        setSubmittedResponse(res);
      } catch (err: any) {
        const apiErr = err as ApiErrorShape;
        if (apiErr.details && apiErr.details.length > 0) {
          setSubmitError(apiErr.details.map((d) => d.message).join(' | '));
        } else {
          setSubmitError(getUserFriendlyErrorMessage(err, 'ไม่สามารถส่งคำตอบได้'));
        }
      } finally {
        setSubmitting(false);
      }
    });
  };

  if (loading) {
    return (
      <div className="container" style={{ maxWidth: 760 }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          {t('loadingSurvey')}
        </div>
      </div>
    );
  }

  if (loadError || !survey) {
    return (
      <div className="container" style={{ maxWidth: 760 }}>
        <div className="alert-error" data-testid="survey-load-error">
          {loadError || 'ไม่พบแบบสอบถาม'}
        </div>
        <Link to="/surveys" className="btn btn-outline">
          กลับหน้ารายการแบบสอบถาม
        </Link>
      </div>
    );
  }

  const category = getSurveyCategory(survey.title, survey.description);
  const lockState = getTakeSurveyLockState(survey);

  return (
    <div className="container" style={{ maxWidth: 760 }}>
      <div className="card">
        <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', marginBottom: '0.75rem' }}>
          <div className={`category-icon-box ${category.boxClass}`} style={{ width: 40, height: 40, minWidth: 40 }}>
            {category.icon}
          </div>
          <div>
            <span className="badge badge-category" style={{ fontSize: '0.75rem' }}>
              {category.name}
            </span>
            <span className="badge badge-mode" style={{ marginLeft: '0.4rem', fontSize: '0.75rem' }}>
              {survey.mode === 'ANONYMOUS' ? t('modeAnonymous') : t('modeIdentified')}
            </span>
            {survey.closesAt && (
              <span
                className={`badge ${survey.isExpired ? 'badge-closed' : 'badge-role'}`}
                style={{ marginLeft: '0.4rem', fontSize: '0.75rem' }}
                data-testid="take-survey-deadline-badge"
              >
                {survey.isExpired
                  ? (lang === 'th'
                      ? `หมดเวลารับคำตอบแล้ว (${formatSurveyDeadline(survey.closesAt)})`
                      : `Expired (${formatSurveyDeadline(survey.closesAt)})`)
                  : (lang === 'th'
                      ? `ปิดรับคำตอบ: ${formatSurveyDeadline(survey.closesAt)}`
                      : `Closes: ${formatSurveyDeadline(survey.closesAt)}`)}
              </span>
            )}
          </div>
        </div>

        <h2 style={{ margin: '0 0 0.4rem 0', fontSize: '1.45rem' }}>{localizeSampleText(survey.title)}</h2>
        {survey.description && (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem', margin: '0 0 1rem 0' }}>
            {localizeSampleText(survey.description)}
          </p>
        )}

        {submittedResponse ? (
          <div className="alert-success" data-testid="submit-success" style={{ textAlign: 'center', padding: '2rem' }}>
            <CandySuccessIllustration />
            <h3 style={{ margin: '0.5rem 0 0.35rem 0', fontSize: '1.45rem', color: '#414C63' }}>
              {t('thankYouTitle')}
            </h3>
            <p style={{ margin: '0 0 1rem 0', color: 'var(--text-body)', fontSize: '0.92rem' }}>
              {t('thankYouSub')}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              {survey.mode === 'IDENTIFIED' && (
                <Link
                  to={`/responses/${submittedResponse.id}`}
                  className="btn btn-primary"
                  data-testid="confirmation-view-response-link"
                >
                  {t('viewMyResponseBtn')}
                </Link>
              )}
              <Link to="/surveys" className="btn btn-outline">
                {t('backToBoard')}
              </Link>
            </div>
          </div>
        ) : lockState.locked ? (
          <div
            className={lockState.reason === 'ALREADY_SUBMITTED' ? 'alert-success' : 'alert-error'}
            data-testid="survey-locked-notice"
            style={{ textAlign: 'center', padding: '1.75rem' }}
          >
            <h3 style={{ margin: '0 0 0.4rem 0', fontSize: '1.2rem' }}>{lockState.title}</h3>
            <p style={{ margin: '0 0 1rem 0' }}>{lockState.description}</p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              {lockState.responseId && (
                <Link
                  to={`/responses/${lockState.responseId}`}
                  className="btn btn-primary"
                  data-testid="locked-view-response-link"
                >
                  {t('viewMyResponseBtn')}
                </Link>
              )}
              <Link to="/surveys" className="btn btn-outline">
                {t('backToBoard')}
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {submitError && (
              <div className="alert-error" data-testid="submit-error">
                {submitError}
              </div>
            )}

            {survey.questions?.map((q: any, qIdx: number) => {
              const currentVal = answers[q.id];
              return (
                <div
                  key={q.id}
                  className="card"
                  style={{
                    background: '#fefdfe',
                    border: '1px solid var(--border-subtle)',
                    marginBottom: '1rem',
                  }}
                  data-testid={`question-card-${q.id}`}
                >
                  <div style={{ marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem' }}>
                      <span style={{ fontWeight: 700, color: 'var(--candy-pink-500)', fontSize: '1.05rem' }}>
                        {qIdx + 1}.
                      </span>
                      <span style={{ fontWeight: 600, fontSize: '1.02rem', color: 'var(--text-main)' }}>
                        {localizeSampleText(q.text)}
                      </span>
                      {q.required && (
                        <span style={{ color: 'var(--candy-pink-500)', fontWeight: 600, fontSize: '0.9rem' }}>
                          *
                        </span>
                      )}
                    </div>
                  </div>

                  {q.type === 'SINGLE_CHOICE' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      {q.options?.map((opt: any, optIdx: number) => {
                        const isSelected = currentVal?.optionId === opt.id;
                        return (
                          <label
                            key={opt.id}
                            className={`choice-option-label ${isSelected ? 'selected' : ''}`}
                            data-testid={`option-label-${qIdx}-${optIdx}`}
                          >
                            <input
                              type="radio"
                              name={`question-${q.id}`}
                              value={opt.id}
                              checked={isSelected}
                              onChange={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: { optionId: opt.id },
                                }))
                              }
                              data-testid={`radio-q${qIdx}-opt${optIdx}`}
                              style={{ accentColor: '#f43f5e', transform: 'scale(1.15)' }}
                            />
                            <span style={{ fontSize: '0.94rem' }}>{localizeSampleText(opt.text)}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'MULTIPLE_CHOICE' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      {q.options?.map((opt: any, optIdx: number) => {
                        const selectedList = currentVal?.selectedOptionIds ?? [];
                        const isChecked = selectedList.includes(opt.id);
                        return (
                          <label
                            key={opt.id}
                            className={`choice-option-label ${isChecked ? 'selected' : ''}`}
                            data-testid={`mc-option-label-${qIdx}-${optIdx}`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                const next = isChecked
                                  ? selectedList.filter((x) => x !== opt.id)
                                  : [...selectedList, opt.id];
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: { selectedOptionIds: next },
                                }));
                              }}
                              data-testid={`checkbox-q${qIdx}-opt${optIdx}`}
                              style={{ accentColor: '#f43f5e', transform: 'scale(1.15)' }}
                            />
                            <span style={{ fontSize: '0.94rem' }}>{localizeSampleText(opt.text)}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {q.type === 'SHORT_TEXT' && (
                    <div>
                      <textarea
                        className="textarea"
                        rows={3}
                        maxLength={1000}
                        value={currentVal?.textValue || ''}
                        onChange={(e) =>
                          setAnswers((prev) => ({
                            ...prev,
                            [q.id]: { textValue: e.target.value },
                          }))
                        }
                        placeholder={t('textAnswerPlaceholder')}
                        data-testid={`short-text-q${qIdx}`}
                      />
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: '0.25rem' }}>
                        {(currentVal?.textValue || '').length} / 1000
                      </div>
                    </div>
                  )}

                  {q.type === 'RATING' && (
                    <div>
                      <div className="rating-group">
                        {[1, 2, 3, 4, 5].map((val) => {
                          const isSelected = currentVal?.ratingValue === val;
                          return (
                            <label
                              key={val}
                              className={`rating-btn-label ${isSelected ? 'selected' : ''}`}
                            >
                              <input
                                type="radio"
                                name={`question-${q.id}`}
                                value={val}
                                checked={isSelected}
                                onChange={() =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: { ratingValue: val },
                                  }))
                                }
                                data-testid={`rating-q${qIdx}-${val}`}
                                style={{ accentColor: '#f43f5e', transform: 'scale(1.15)', marginBottom: '0.25rem' }}
                              />
                              <span className="rating-score-num">{val}</span>
                              <span className="rating-score-desc">
                                {val === 1
                                  ? t('rating1')
                                  : val === 5
                                  ? t('rating5')
                                  : val === 3
                                  ? t('rating3')
                                  : ''}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.4rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        <span>★ {t('ratingLow')}</span>
                        <span>★ {t('ratingHigh')}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
                data-testid="submit-response-btn"
                style={{ padding: '0.65rem 1.75rem', fontSize: '0.98rem' }}
              >
                {submitting ? t('submittingBtn') : t('submitSurveyBtn')}
              </button>
              <Link to="/surveys" className="btn btn-outline">
                {t('cancelBtn')}
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Response Detail View
// ---------------------------------------------------------------------------
const ResponseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { lang, t } = useLanguage();
  const [response, setResponse] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    apiRequest<any>(`/api/responses/${id}`)
      .then((data) => setResponse(data))
      .catch((err) => setError(err.message || (lang === 'th' ? 'ไม่สามารถโหลดคำตอบได้' : 'Failed to load response.')))
      .finally(() => setLoading(false));
  }, [id, lang]);

  if (loading) {
    return (
      <div className="container" style={{ maxWidth: 760 }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          {lang === 'th' ? 'กำลังโหลดคำตอบที่ส่ง...' : 'Loading your submission...'}
        </div>
      </div>
    );
  }

  if (error || !response) {
    return (
      <div className="container" style={{ maxWidth: 760 }}>
        <div className="alert-error" data-testid="response-error">
          {error || (lang === 'th' ? 'ไม่พบคำตอบ' : 'Response not found.')}
        </div>
        <Link to="/surveys" className="btn btn-outline">
          {t('backToBoard')}
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: 760 }}>
      <div className="card" data-testid="response-detail">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <div>
            <span className="badge badge-published" style={{ marginBottom: '0.35rem' }}>
              {lang === 'th' ? 'บันทึกคำตอบแล้ว' : 'Response Recorded'}
            </span>
            <h2 style={{ margin: '0.2rem 0', fontSize: '1.4rem' }}>{response.survey?.title}</h2>
          </div>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            {lang === 'th' ? 'ส่งเมื่อ:' : 'Submitted:'}{' '}
            {new Date(response.submittedAt).toLocaleString(lang === 'th' ? 'th-TH' : 'en-US')}
          </span>
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
          {response.survey?.description}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {response.answers?.map((ans: any, idx: number) => (
            <div
              key={ans.id}
              className="card"
              style={{
                background: '#f8fafc',
                border: '1px solid var(--border-subtle)',
                marginBottom: 0,
                padding: '1.15rem',
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: '0.4rem', color: 'var(--text-main)', fontSize: '0.96rem' }}>
                {idx + 1}. {ans.question?.text}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  {lang === 'th' ? 'คำตอบของคุณ:' : 'Your answer:'}
                </span>
                <span
                  style={{
                    fontWeight: 600,
                    color: 'var(--candy-pink-500)',
                    background: '#fff1f2',
                    padding: '0.2rem 0.65rem',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '0.92rem',
                  }}
                >
                  {ans.option
                    ? ans.option.text
                    : Array.isArray(ans.selectedOptionIds) && ans.selectedOptionIds.length > 0
                    ? ans.selectedOptionIds
                        .map((optId: string) => {
                          const found = ans.question?.options?.find((o: any) => o.id === optId);
                          return found ? found.text : optId;
                        })
                        .join(', ')
                    : ans.ratingValue !== null && ans.ratingValue !== undefined
                    ? (lang === 'th' ? `${ans.ratingValue} / 5 คะแนน` : `${ans.ratingValue} / 5`)
                    : ans.textValue
                    ? ans.textValue
                    : '-'}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <Link to="/surveys" className="btn btn-outline">
            ← {t('backToBoard')}
          </Link>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Survey Summary Dashboard Page
// ---------------------------------------------------------------------------
const SurveySummaryPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { lang, t, localizeSampleText } = useLanguage();
  const [summary, setSummary] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportingType, setExportingType] = useState<'summary' | 'raw' | null>(null);

  const handleExportCsv = async (type: 'summary' | 'raw') => {
    if (!id) return;
    setExportError(null);
    setExportingType(type);
    try {
      const res = await apiFetchRaw(`/api/surveys/${id}/export?type=${type}`);
      if (!res.ok) {
        throw new Error('Export failed');
      }
      const blob = await res.blob();
      const disposition = res.headers.get('content-disposition') || '';
      const match = disposition.match(/filename="?([^"]+)"?/);
      const filename = match ? match[1] : `pollipop-survey-${id}-${type}.csv`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      if (isNetworkError(err)) {
        setExportError(getUserFriendlyErrorMessage(err, 'Export failed — please try again.'));
      } else {
        setExportError('Export failed — please try again.');
      }
    } finally {
      setExportingType(null);
    }
  };

  useEffect(() => {
    if (!id) return;
    apiRequest<any>(`/api/surveys/${id}/summary`)
      .then((data) => setSummary(data))
      .catch((err) => setError(err.message || (lang === 'th' ? 'ไม่สามารถโหลดผลสรุปแบบสอบถามได้' : 'Failed to load survey summary.')))
      .finally(() => setLoading(false));
  }, [id, lang]);

  if (loading) {
    return (
      <div className="container" style={{ maxWidth: 840 }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          {lang === 'th' ? 'กำลังประมวลผลข้อมูลสรุป...' : 'Loading survey summary...'}
        </div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="container" style={{ maxWidth: 840 }}>
        <div className="alert-error" data-testid="summary-error">
          {error || (lang === 'th' ? 'ไม่พบข้อมูลผลสรุป' : 'Summary not found.')}
        </div>
        <Link to="/owner/surveys" className="btn btn-outline">
          {t('backToManage')}
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: 840 }} data-testid="summary-dashboard">
      <div className="page-header">
        <div>
          <Link to="/owner/surveys" style={{ fontSize: '0.88rem', color: 'var(--text-muted)', textDecoration: 'none' }}>
            ← {t('backToManage')}
          </Link>
          <h2 className="page-title" style={{ marginTop: '0.35rem' }}>
            <span>{t('summaryTitle')}</span>
          </h2>
          <p className="page-desc">{localizeSampleText(summary.title || summary.surveyTitle || '')}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div
            className="card"
            style={{
              padding: '0.65rem 1.25rem',
              marginBottom: 0,
              background: 'linear-gradient(135deg, #fff0f3 0%, #e0f2fe 100%)',
              border: '1px solid #ffd1dc',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              {t('totalRespondents')}
            </div>
            <div
              style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--text-main)' }}
              data-testid="total-responses"
            >
              {summary.totalResponses} {lang === 'th' ? 'คน' : ''}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <button
          type="button"
          className="btn btn-outline"
          data-testid="export-summary-csv-btn"
          disabled={exportingType !== null}
          onClick={() => handleExportCsv('summary')}
        >
          {exportingType === 'summary'
            ? (lang === 'th' ? 'กำลังส่งออก...' : 'Exporting...')
            : (lang === 'th' ? 'ส่งออกสรุป (CSV)' : 'Export Summary CSV')}
        </button>
        <button
          type="button"
          className="btn btn-outline"
          data-testid="export-raw-csv-btn"
          disabled={exportingType !== null}
          onClick={() => handleExportCsv('raw')}
        >
          {exportingType === 'raw'
            ? (lang === 'th' ? 'กำลังส่งออก...' : 'Exporting...')
            : (lang === 'th' ? 'ส่งออกข้อมูลดิบ (CSV)' : 'Export Raw CSV')}
        </button>
      </div>

      {exportError && (
        <div className="alert alert-error" data-testid="export-csv-error" style={{ marginBottom: '1rem' }}>
          {exportError}
        </div>
      )}

      {summary.questions?.map((q: any, qIdx: number) => (
        <div className="card" key={q.questionId} style={{ marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-main)' }}>
              {lang === 'th' ? `ข้อ ${qIdx + 1}:` : `Q${qIdx + 1}:`} {localizeSampleText(q.text || q.questionText || '')}
            </h3>
            <span className="badge badge-mode" style={{ fontSize: '0.78rem' }}>
              {lang === 'th' ? `ตอบแล้ว ${q.totalAnswered} คน` : `${q.totalAnswered} answered`}
            </span>
          </div>

          {(q.type === 'SINGLE_CHOICE' ||
            q.questionType === 'SINGLE_CHOICE' ||
            q.type === 'MULTIPLE_CHOICE' ||
            q.questionType === 'MULTIPLE_CHOICE') && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {(q.type === 'MULTIPLE_CHOICE' || q.multiple_select) && (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {lang === 'th'
                    ? 'เลือกได้หลายคำตอบ (ผลรวมเปอร์เซ็นต์อาจเกิน 100%)'
                    : 'Select all that apply (percentages may exceed 100%)'}
                </div>
              )}
              {q.options?.map((opt: any) => {
                const pct = typeof opt.percentage === 'number' ? opt.percentage : 0;
                return (
                  <div key={opt.optionId} style={{ background: '#f8fafc', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem', marginBottom: '0.35rem' }}>
                      <span style={{ fontWeight: 500 }}>{localizeSampleText(opt.text)}</span>
                      <span style={{ fontWeight: 600, color: 'var(--candy-pink-500)' }}>
                        {opt.count} {lang === 'th' ? 'คน' : ''} ({pct.toFixed(2)}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${Math.min(100, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {(q.type === 'SHORT_TEXT' || q.questionType === 'SHORT_TEXT') && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }} data-testid={`short-text-summary-${qIdx}`}>
              {!q.shortTextAnswers || q.shortTextAnswers.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  {lang === 'th' ? 'ยังไม่มีคำตอบข้อความ' : 'No text responses yet'}
                </div>
              ) : (
                q.shortTextAnswers.map((item: { text: string }, aIdx: number) => (
                  <div
                    key={aIdx}
                    style={{
                      background: '#f8fafc',
                      padding: '0.65rem 0.9rem',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.92rem',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {item.text}
                  </div>
                ))
              )}
            </div>
          )}

          {(q.type === 'RATING' || q.questionType === 'RATING') && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.5rem',
                  padding: '1rem',
                  background: 'linear-gradient(135deg, #fff1f4 0%, #f0f9ff 100%)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{t('averageScore')}</div>
                  <div
                    style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--candy-pink-500)' }}
                    data-testid={`avg-rating-${qIdx}`}
                  >
                    {typeof q.averageRating === 'number'
                      ? `${q.averageRating.toFixed(2)} / 5.00`
                      : t('noScoreYet')}
                  </div>
                </div>

                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                    {lang === 'th' ? 'การกระจายตัวของระดับคะแนน 1–5 ดาว:' : 'Rating distribution (1–5 stars):'}
                  </div>
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = q.distribution?.[star] || 0;
                    const pct = q.totalAnswered > 0 ? (count / q.totalAnswered) * 100 : 0;
                    return (
                      <div
                        key={star}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', marginBottom: '0.25rem' }}
                      >
                        <span style={{ width: 52, fontWeight: 500 }}>
                          {lang === 'th' ? `${star} ดาว` : `${star} ★`}
                        </span>
                        <div className="progress-track" style={{ flex: 1, height: 8, margin: 0 }}>
                          <div
                            className="progress-fill"
                            style={{
                              width: `${pct}%`,
                              background: star >= 4 ? '#ff758f' : star === 3 ? '#38bdf8' : '#cbd5e1',
                            }}
                          />
                        </div>
                        <span style={{ width: 96, textAlign: 'right', color: 'var(--text-muted)' }}>
                          {count} {lang === 'th' ? 'คน' : ''} ({pct.toFixed(2)}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Protected Route Guard
// ---------------------------------------------------------------------------
const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  allowedRole?: 'OWNER' | 'RESPONDENT';
}> = ({ children, allowedRole }) => {
  const { user, loading } = useAuth();
  const { lang } = useLanguage();

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', marginTop: '3rem' }}>
        {lang === 'th' ? 'กำลังตรวจสอบสิทธิ์การเข้าใช้งาน...' : 'Checking permissions...'}
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={user.role === 'OWNER' ? '/owner/surveys' : '/surveys'} replace />;
  }

  return <>{children}</>;
};

const ProfilePageWrapper: React.FC = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <StudentProfileEditorPage user={user} />;
};

// ---------------------------------------------------------------------------
// Main App Component & Router
// ---------------------------------------------------------------------------
export const App: React.FC = () => {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePageWrapper />
            </ProtectedRoute>
          }
        />

        {/* Owner Routes */}
        <Route
          path="/owner/surveys"
          element={
            <ProtectedRoute allowedRole="OWNER">
              <OwnerDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/surveys/new"
          element={
            <ProtectedRoute allowedRole="OWNER">
              <CreateSurveyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/surveys/:id/edit"
          element={
            <ProtectedRoute allowedRole="OWNER">
              <EditSurveyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/owner/surveys/:id/summary"
          element={
            <ProtectedRoute allowedRole="OWNER">
              <SurveySummaryPage />
            </ProtectedRoute>
          }
        />

        {/* Respondent Routes */}
        <Route
          path="/surveys"
          element={
            <ProtectedRoute allowedRole="RESPONDENT">
              <RespondentSurveyListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/surveys/:id"
          element={
            <ProtectedRoute allowedRole="RESPONDENT">
              <TakeSurveyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/responses/:id"
          element={
            <ProtectedRoute allowedRole="RESPONDENT">
              <ResponseDetailPage />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
};

export default App;
