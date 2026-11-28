import React from 'react';
import { useTheme } from '../ThemeContext';
import { useLanguage } from '../i18n';
import {
  CoffeeMugProp,
  GamepadProp,
  HeadsetProp,
  PuffyLollipopCharm,
  PuffyPuddingCharm,
  PuffyCakeCharm,
  PuffyWrappedCandyCharm,
} from './CandyCharms';

export const CozyWindow: React.FC = () => {
  const { theme, curtainClosed, toggleCurtain, roomStyle } = useTheme();
  const { t } = useLanguage();
  const isNight = theme === 'dark';
  const isGamer = roomStyle === 'gamer';

  return (
    <div className="cozy-window-card">
      <div className="cozy-window-header">
        <span className="cozy-window-badge">
          {isNight ? t('windowNightBadge') : t('windowDayBadge')}
        </span>
      </div>

      <button
        type="button"
        className={`cozy-window-frame ${isNight ? 'night' : 'day'} ${curtainClosed ? 'curtains-closed' : 'curtains-open'}`}
        onClick={toggleCurtain}
        aria-pressed={curtainClosed}
        aria-label={curtainClosed ? t('windowAriaOpen') : t('windowAriaClose')}
        data-testid="cozy-window-btn"
      >
        {/* Sky Background (Day = Sun + Clouds, Night = Crescent Moon + Twinkling Stars, NO sun) */}
        <div className="window-sky" aria-hidden="true">
          {!isNight ? (
            <>
              <div className="sky-sun" />
              <div className="sky-cloud cloud-1" />
              <div className="sky-cloud cloud-2" />
            </>
          ) : (
            <>
              <div className="sky-moon" />
              <span className="sky-star star-1" />
              <span className="sky-star star-2" />
              <span className="sky-star star-3" />
              <span className="sky-star star-4" />
              <span className="sky-star star-5" />
            </>
          )}
        </div>

        {/* Window Cross Mullions */}
        <div className="window-mullion-v" aria-hidden="true" />
        <div className="window-mullion-h" aria-hidden="true" />

        {/* Sliding Pastel Curtains */}
        <div className="curtain curtain-left" aria-hidden="true">
          <div className="curtain-fold" />
          <div className="curtain-ribbon" />
        </div>
        <div className="curtain curtain-right" aria-hidden="true">
          <div className="curtain-fold" />
          <div className="curtain-ribbon" />
        </div>

        {/* Top Curtain Rod */}
        <div className="curtain-rod" aria-hidden="true" />
      </button>

      {/* Cozy Windowsill Shelf */}
      <div className="cozy-shelf-stage" aria-hidden="true">
        <div className="shelf-items-row">
          {isGamer ? (
            <>
              <div className="shelf-item">
                <HeadsetProp size={40} />
              </div>
              <div className="shelf-item">
                <GamepadProp size={52} />
              </div>
              <div className="shelf-item">
                <CoffeeMugProp size={36} />
              </div>
            </>
          ) : (
            <>
              <div className="shelf-item">
                <PuffyLollipopCharm size={36} className="charm-tilt-left" />
              </div>
              <div className="shelf-item shelf-jar">
                <svg width="36" height="36" viewBox="0 0 40 40" fill="none" className="puffy-charm">
                  <rect x="6" y="12" width="28" height="24" rx="8" fill="rgba(255,255,255,0.85)" stroke="#93C5FD" strokeWidth="1.8" />
                  <rect x="10" y="6" width="20" height="6" rx="3" fill="#F9B4CF" stroke="#DF84AB" strokeWidth="1.3" />
                  <circle cx="15" cy="27" r="4.2" fill="#F48FB1" />
                  <circle cx="24" cy="28" r="4" fill="#81D4FA" />
                  <circle cx="20" cy="20" r="4" fill="#FFE082" />
                  <path d="M11 16V30" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
                </svg>
              </div>
              <div className="shelf-item">
                <PuffyPuddingCharm size={36} />
              </div>
              <div className="shelf-item">
                <PuffyCakeCharm size={34} />
              </div>
              <div className="shelf-item shelf-candy-mini">
                <PuffyWrappedCandyCharm size={30} tone="pink" className="charm-tilt-right" />
              </div>
            </>
          )}
        </div>
        <div className="shelf-wood-plank" />
      </div>

      <p className="cozy-window-hint" data-testid="curtain-hint">
        {curtainClosed ? t('curtainTapOpen') : t('curtainTapClose')}
      </p>
    </div>
  );
};
