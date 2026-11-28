import React from 'react';

interface CharmProps {
  size?: number;
  className?: string;
}

/**
 * Unified 3D Puffy Pastel Resin Candy Charms
 * Consistent top-left glossy specular highlight, plump gradients, soft shadow, transparent bg.
 */

export const PuffyLollipopCharm: React.FC<CharmProps> = ({ size = 40, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={`puffy-charm ${className}`}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="pl-head" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFFBFD" />
        <stop offset="48%" stopColor="#FFD3E6" />
        <stop offset="100%" stopColor="#F094BC" />
      </radialGradient>
      <linearGradient id="pl-swirl" x1="16" y1="10" x2="48" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#8FD2F7" />
        <stop offset="100%" stopColor="#5BB2E6" />
      </linearGradient>
      <linearGradient id="pl-bow" x1="20" y1="38" x2="44" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#BFE6FA" />
        <stop offset="100%" stopColor="#7EC6EE" />
      </linearGradient>
    </defs>
    {/* Stick */}
    <rect x="29.5" y="40" width="5" height="20" rx="2.5" fill="#F3E6D8" stroke="#D9C3AE" strokeWidth="1.2" />
    {/* Lollipop 3D Head */}
    <circle cx="32" cy="24" r="19" fill="url(#pl-head)" stroke="#E488B2" strokeWidth="1.5" />
    {/* Blue Swirl */}
    <path
      d="M32 10C23.7 10 17 16.5 17 24.5C17 32.5 23.7 38.5 32 38.5C38.6 38.5 43.8 33.4 43.8 27C43.8 21.8 39.6 17.8 34.4 17.8C30.4 17.8 27.4 20.6 27.4 24.2C27.4 26.8 29.4 28.6 31.8 28.6"
      stroke="url(#pl-swirl)"
      strokeWidth="4.2"
      strokeLinecap="round"
    />
    {/* Glossy Top-Left Highlight */}
    <ellipse cx="24" cy="14" rx="6.5" ry="3.2" transform="rotate(-28 24 14)" fill="#FFFFFF" opacity="0.82" />
    <circle cx="19" cy="20" r="2" fill="#FFFFFF" opacity="0.7" />
    {/* Puffy Sky-Blue Ribbon Bow */}
    <path d="M31 42C24 38 18 41 20 46.5C22 50 28 47.5 31 44Z" fill="url(#pl-bow)" stroke="#6BB6E0" strokeWidth="1" />
    <path d="M33 42C40 38 46 41 44 46.5C42 50 36 47.5 33 44Z" fill="url(#pl-bow)" stroke="#6BB6E0" strokeWidth="1" />
    <circle cx="32" cy="43" r="3.4" fill="#9BD7F7" stroke="#6BB6E0" strokeWidth="1" />
    <ellipse cx="31" cy="41.8" rx="1.5" ry="0.9" fill="#FFFFFF" opacity="0.8" />
  </svg>
);

export const PuffyWrappedCandyCharm: React.FC<CharmProps & { tone?: 'pink' | 'blue' }> = ({
  size = 42,
  tone = 'pink',
  className = '',
}) => {
  const isPink = tone === 'pink';
  const id = isPink ? 'pwc-p' : 'pwc-b';
  return (
    <svg
      width={size}
      height={size * 0.72}
      viewBox="0 0 68 48"
      fill="none"
      className={`puffy-charm ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={id} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor={isPink ? '#FFF6FA' : '#F4FBFF'} />
          <stop offset="45%" stopColor={isPink ? '#FFC2DB' : '#B5E2FA'} />
          <stop offset="100%" stopColor={isPink ? '#EB83AE' : '#6DB9E8'} />
        </radialGradient>
      </defs>
      {/* Left & Right Translucent Wrapper Wings */}
      <path
        d="M19 24L5 12C3 17 3 31 5 36L19 24Z"
        fill={isPink ? '#FFD8E8' : '#CFEBFD'}
        stroke={isPink ? '#E994B8' : '#7BC1EA'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M49 24L63 12C65 17 65 31 63 36L49 24Z"
        fill={isPink ? '#FFD8E8' : '#CFEBFD'}
        stroke={isPink ? '#E994B8' : '#7BC1EA'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Plump Center Candy */}
      <rect
        x="15"
        y="9"
        width="38"
        height="30"
        rx="15"
        fill={`url(#${id})`}
        stroke={isPink ? '#DF7FA7' : '#65B1DF'}
        strokeWidth="1.5"
      />
      {/* Diagonal Cream Stripes */}
      <path d="M26 10L21 38" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.52" />
      <path d="M40 10L35 38" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.52" />
      {/* Top-Left Specular Resin Highlight */}
      <ellipse cx="27" cy="16" rx="8" ry="3.2" transform="rotate(-10 27 16)" fill="#FFFFFF" opacity="0.85" />
    </svg>
  );
};

export const PuffyPuddingCharm: React.FC<CharmProps> = ({ size = 44, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={`puffy-charm ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="pud-body" x1="16" y1="22" x2="48" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFF8D6" />
        <stop offset="55%" stopColor="#FDEAA7" />
        <stop offset="100%" stopColor="#F4D37C" />
      </linearGradient>
      <radialGradient id="pud-glaze" cx="38%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFE1EE" />
        <stop offset="100%" stopColor="#F29BC0" />
      </radialGradient>
      <radialGradient id="pud-cherry" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stopColor="#FF9BB8" />
        <stop offset="100%" stopColor="#E64A7A" />
      </radialGradient>
    </defs>
    {/* Scalloped Pudding Body */}
    <path
      d="M18 25C18 19 23 16 32 16C41 16 46 19 46 25L52 49C53 53 49 56 44 55C40 57 36 57 32 55C28 57 24 57 20 55C15 56 11 53 12 49L18 25Z"
      fill="url(#pud-body)"
      stroke="#E4BE6A"
      strokeWidth="1.5"
    />
    {/* Pink Strawberry Glaze */}
    <path
      d="M17.5 26C18.5 19 24 16 32 16C40 16 45.5 19 46.5 26C44 29 41 25.5 38 27.5C35 29.5 33 26 30 28C27 30 24 25.5 21 27.5C19 28.8 17.5 27.5 17.5 26Z"
      fill="url(#pud-glaze)"
    />
    {/* Whipped Cream Puff */}
    <path d="M25 17C25 13 28 11 32 11C36 11 39 13 39 17Z" fill="#FFFDF9" stroke="#F0E2D4" strokeWidth="1" />
    {/* Glossy Cherry */}
    <circle cx="32" cy="9.5" r="4.8" fill="url(#pud-cherry)" />
    <ellipse cx="30.5" cy="8" rx="1.6" ry="1" fill="#FFFFFF" opacity="0.85" />
    {/* Puffy Gloss Highlights */}
    <ellipse cx="22" cy="36" rx="2.5" ry="7" transform="rotate(10 22 36)" fill="#FFFFFF" opacity="0.7" />
  </svg>
);

export const PuffyIceCreamCharm: React.FC<CharmProps> = ({ size = 42, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={`puffy-charm ${className}`}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="ic-pink" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFF5FA" />
        <stop offset="100%" stopColor="#F7A3C6" />
      </radialGradient>
      <radialGradient id="ic-blue" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#F2FAFF" />
        <stop offset="100%" stopColor="#9ED9F7" />
      </radialGradient>
      <radialGradient id="ic-yellow" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFFDF0" />
        <stop offset="100%" stopColor="#FCE498" />
      </radialGradient>
    </defs>
    {/* Bottom Pink Scoop */}
    <ellipse cx="32" cy="46" rx="16" ry="11" fill="url(#ic-pink)" stroke="#E389AF" strokeWidth="1.4" />
    {/* Middle Sky-Blue Scoop */}
    <ellipse cx="32" cy="33" rx="14.5" ry="10.5" fill="url(#ic-blue)" stroke="#75BCE6" strokeWidth="1.4" />
    {/* Top Butter-Yellow Scoop */}
    <ellipse cx="32" cy="20" rx="13" ry="10" fill="url(#ic-yellow)" stroke="#E3C36F" strokeWidth="1.4" />
    {/* Glossy Highlights */}
    <ellipse cx="26" cy="16" rx="4" ry="2" transform="rotate(-18 26 16)" fill="#FFFFFF" opacity="0.85" />
    <ellipse cx="25" cy="29" rx="4" ry="2" transform="rotate(-18 25 29)" fill="#FFFFFF" opacity="0.8" />
    <ellipse cx="24" cy="42" rx="4.5" ry="2" transform="rotate(-18 24 42)" fill="#FFFFFF" opacity="0.8" />
    {/* Little Sprinkles */}
    <circle cx="37" cy="18" r="1.4" fill="#F472B6" />
    <circle cx="35" cy="32" r="1.4" fill="#FBBF24" />
    <circle cx="38" cy="45" r="1.4" fill="#60A5FA" />
  </svg>
);

export const PuffyCakeCharm: React.FC<CharmProps> = ({ size = 42, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    className={`puffy-charm ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="cake-sponge" x1="12" y1="24" x2="54" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFDF5" />
        <stop offset="100%" stopColor="#FCECC8" />
      </linearGradient>
    </defs>
    {/* Cake Wedge Base */}
    <rect x="12" y="28" width="40" height="24" rx="7" fill="url(#cake-sponge)" stroke="#E8C999" strokeWidth="1.5" />
    {/* Strawberry Cream Layer */}
    <rect x="13" y="37" width="38" height="6" rx="3" fill="#F9B4CF" />
    {/* Milk-White Frosting Top */}
    <path
      d="M11 30C11 23 18 19 32 19C46 19 53 23 53 30C50 33 46 30 42 32C38 34 34 30 30 32C26 34 22 30 18 32C14 34 11 32 11 30Z"
      fill="#FFF9FC"
      stroke="#F2C8DA"
      strokeWidth="1.4"
    />
    {/* Glossy Strawberry / Cherry Top */}
    <circle cx="32" cy="16" r="6" fill="#F46B97" />
    <path d="M32 10C34 7 37 6 39 7" stroke="#6BBF7E" strokeWidth="2.2" strokeLinecap="round" />
    <ellipse cx="30" cy="14" rx="2" ry="1.2" fill="#FFFFFF" opacity="0.85" />
  </svg>
);

export const PuffyMacaronCharm: React.FC<CharmProps> = ({ size = 40, className = '' }) => (
  <svg
    width={size}
    height={size * 0.78}
    viewBox="0 0 64 50"
    fill="none"
    className={`puffy-charm ${className}`}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="mac-shell" cx="35%" cy="25%" r="75%">
        <stop offset="0%" stopColor="#FFF5FA" />
        <stop offset="100%" stopColor="#F5A6C8" />
      </radialGradient>
    </defs>
    {/* Bottom Shell */}
    <rect x="10" y="30" width="44" height="13" rx="6.5" fill="url(#mac-shell)" stroke="#DF84AB" strokeWidth="1.4" />
    {/* Milk Cream Filling */}
    <rect x="12" y="23" width="40" height="9" rx="4.5" fill="#FFFDF7" stroke="#ECD8C3" strokeWidth="1.2" />
    {/* Top Plump Shell */}
    <path
      d="M10 21C10 12 20 7 32 7C44 7 54 12 54 21C54 24.5 51 26 47 26H17C13 26 10 24.5 10 21Z"
      fill="url(#mac-shell)"
      stroke="#DF84AB"
      strokeWidth="1.4"
    />
    {/* Specular Gloss */}
    <ellipse cx="24" cy="14" rx="7" ry="2.6" transform="rotate(-12 24 14)" fill="#FFFFFF" opacity="0.82" />
  </svg>
);

export const PuffyHeartCharm: React.FC<CharmProps> = ({ size = 28, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`puffy-charm ${className}`} aria-hidden="true">
    <defs>
      <radialGradient id="ph-grad" cx="32%" cy="28%" r="72%">
        <stop offset="0%" stopColor="#FFF5FA" />
        <stop offset="45%" stopColor="#FFB8D6" />
        <stop offset="100%" stopColor="#E97AA8" />
      </radialGradient>
    </defs>
    <path
      d="M18 31C18 31 5 22.8 5 13.6C5 9.4 8.2 6 12.2 6C14.7 6 16.8 7.3 18 9.2C19.2 7.3 21.3 6 23.8 6C27.8 6 31 9.4 31 13.6C31 22.8 18 31 18 31Z"
      fill="url(#ph-grad)"
      stroke="#DF709E"
      strokeWidth="1.3"
    />
    <ellipse cx="12.5" cy="12" rx="3.2" ry="1.8" transform="rotate(-25 12.5 12)" fill="#FFFFFF" opacity="0.85" />
  </svg>
);

export const PuffyStarCharm: React.FC<CharmProps> = ({ size = 28, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={`puffy-charm ${className}`} aria-hidden="true">
    <defs>
      <radialGradient id="ps-grad" cx="35%" cy="28%" r="72%">
        <stop offset="0%" stopColor="#FFFDF2" />
        <stop offset="50%" stopColor="#FCE79C" />
        <stop offset="100%" stopColor="#F3C85A" />
      </radialGradient>
    </defs>
    <path
      d="M18 4L22.1 12.6L31.5 13.9L24.7 20.5L26.3 29.8L18 25.4L9.7 29.8L11.3 20.5L4.5 13.9L13.9 12.6L18 4Z"
      fill="url(#ps-grad)"
      stroke="#E2B246"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <ellipse cx="15" cy="13" rx="2.6" ry="1.4" transform="rotate(-22 15 13)" fill="#FFFFFF" opacity="0.85" />
  </svg>
);

export const PuffyBowCharm: React.FC<CharmProps> = ({ size = 34, className = '' }) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 44 32" fill="none" className={`puffy-charm ${className}`} aria-hidden="true">
    <defs>
      <radialGradient id="pb-grad" cx="35%" cy="28%" r="75%">
        <stop offset="0%" stopColor="#FFF5FA" />
        <stop offset="50%" stopColor="#FFC0DB" />
        <stop offset="100%" stopColor="#EC82B0" />
      </radialGradient>
    </defs>
    <path d="M20 15C13 7 3 8 4 17C5 25 14 23 20 18Z" fill="url(#pb-grad)" stroke="#DF74A3" strokeWidth="1.3" />
    <path d="M24 15C31 7 41 8 40 17C39 25 30 23 24 18Z" fill="url(#pb-grad)" stroke="#DF74A3" strokeWidth="1.3" />
    <circle cx="22" cy="16" r="4.8" fill="#FFD3E6" stroke="#DF74A3" strokeWidth="1.3" />
    <ellipse cx="12" cy="13.5" rx="3" ry="1.4" transform="rotate(-15 12 13.5)" fill="#FFFFFF" opacity="0.85" />
    <ellipse cx="32" cy="13.5" rx="3" ry="1.4" transform="rotate(15 32 13.5)" fill="#FFFFFF" opacity="0.85" />
  </svg>
);

/* =========================================================================
   SCRAPBOOK & COLLECTIBLE CARD STICKERS (Fabric / Embroidered / Satin / Stamp)
   ========================================================================= */

export const ScrapbookCloverSticker: React.FC<CharmProps> = ({ size = 44, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={`puffy-charm ${className}`} aria-hidden="true">
    <defs>
      <radialGradient id="sc-clover" cx="35%" cy="30%" r="75%">
        <stop offset="0%" stopColor="#D7F2A7" />
        <stop offset="60%" stopColor="#9ED468" />
        <stop offset="100%" stopColor="#7BB848" />
      </radialGradient>
    </defs>
    {/* Stem */}
    <path d="M32 36C32 45 29 53 25 58" stroke="#7BB848" strokeWidth="4.2" strokeLinecap="round" />
    {/* 4 Polka-dot Fabric Leaves */}
    <path d="M32 31C23 27 12 20 15 12C18 5 28 8 32 18C36 8 46 5 49 12C52 20 41 27 32 31Z" fill="url(#sc-clover)" stroke="#6DA83D" strokeWidth="1.4" />
    <path d="M32 31C23 35 12 42 15 50C18 57 28 54 32 44C36 54 46 57 49 50C52 42 41 35 32 31Z" fill="url(#sc-clover)" stroke="#6DA83D" strokeWidth="1.4" />
    {/* Stitched outline & Polka dots */}
    <circle cx="21" cy="15" r="2" fill="#F8FFE8" opacity="0.88" />
    <circle cx="26" cy="21" r="1.6" fill="#F8FFE8" opacity="0.85" />
    <circle cx="43" cy="15" r="2" fill="#F8FFE8" opacity="0.88" />
    <circle cx="38" cy="21" r="1.6" fill="#F8FFE8" opacity="0.85" />
    <circle cx="21" cy="46" r="2" fill="#F8FFE8" opacity="0.88" />
    <circle cx="43" cy="46" r="2" fill="#F8FFE8" opacity="0.88" />
    <circle cx="32" cy="31" r="3" fill="#EEFBC8" />
  </svg>
);

export const ScrapbookButterflySticker: React.FC<CharmProps> = ({ size = 48, className = '' }) => (
  <svg width={size} height={size * 0.82} viewBox="0 0 72 58" fill="none" className={`puffy-charm ${className}`} aria-hidden="true">
    <defs>
      <linearGradient id="sc-wing" x1="10" y1="8" x2="62" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFE6F1" />
        <stop offset="55%" stopColor="#FBBBD7" />
        <stop offset="100%" stopColor="#F59CC4" />
      </linearGradient>
    </defs>
    {/* Antennae */}
    <path d="M34 14C31 7 26 5 23 7" stroke="#8C6B79" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M38 14C41 7 46 5 49 7" stroke="#8C6B79" strokeWidth="1.5" strokeLinecap="round" />
    {/* Upper Wings */}
    <path d="M34 25C22 10 5 9 6 22C7 31 20 33 34 30Z" fill="url(#sc-wing)" stroke="#E38AB2" strokeWidth="1.3" />
    <path d="M38 25C50 10 67 9 66 22C65 31 52 33 38 30Z" fill="url(#sc-wing)" stroke="#E38AB2" strokeWidth="1.3" />
    {/* Lower Wings */}
    <path d="M34 31C22 32 10 38 14 47C18 54 29 48 34 37Z" fill="#FFD6E8" stroke="#E38AB2" strokeWidth="1.3" />
    <path d="M38 31C50 32 62 38 58 47C54 54 43 48 38 37Z" fill="#FFD6E8" stroke="#E38AB2" strokeWidth="1.3" />
    {/* Floral Wing Specks */}
    <circle cx="17" cy="21" r="2.6" fill="#FFFFFF" opacity="0.72" />
    <circle cx="55" cy="21" r="2.6" fill="#FFFFFF" opacity="0.72" />
    <circle cx="21" cy="42" r="2" fill="#FFF7D6" opacity="0.85" />
    <circle cx="51" cy="42" r="2" fill="#FFF7D6" opacity="0.85" />
    {/* Stitched Gingham Body */}
    <rect x="32.5" y="14" width="7" height="30" rx="3.5" fill="#E3F2C4" stroke="#8EB86B" strokeWidth="1.3" />
    <line x1="33" y1="22" x2="39" y2="22" stroke="#A6CE83" strokeWidth="1" />
    <line x1="33" y1="29" x2="39" y2="29" stroke="#A6CE83" strokeWidth="1" />
    <line x1="33" y1="36" x2="39" y2="36" stroke="#A6CE83" strokeWidth="1" />
    <circle cx="36" cy="14" r="4" fill="#F2FAD8" stroke="#8EB86B" strokeWidth="1.2" />
  </svg>
);

export const ScrapbookFlowerSticker: React.FC<CharmProps> = ({ size = 42, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={`puffy-charm ${className}`} aria-hidden="true">
    <defs>
      <radialGradient id="sc-flw" cx="35%" cy="30%" r="72%">
        <stop offset="0%" stopColor="#FFF7FA" />
        <stop offset="55%" stopColor="#FFD2E6" />
        <stop offset="100%" stopColor="#F29BC0" />
      </radialGradient>
    </defs>
    {/* 5 Plump Button Petals */}
    <circle cx="32" cy="16" r="11" fill="url(#sc-flw)" stroke="#E389AF" strokeWidth="1.3" />
    <circle cx="47" cy="27" r="11" fill="url(#sc-flw)" stroke="#E389AF" strokeWidth="1.3" />
    <circle cx="41" cy="45" r="11" fill="url(#sc-flw)" stroke="#E389AF" strokeWidth="1.3" />
    <circle cx="23" cy="45" r="11" fill="url(#sc-flw)" stroke="#E389AF" strokeWidth="1.3" />
    <circle cx="17" cy="27" r="11" fill="url(#sc-flw)" stroke="#E389AF" strokeWidth="1.3" />
    <circle cx="32" cy="32" r="11.5" fill="#FFE6F1" />
    {/* Cute Button Holes */}
    <circle cx="28.5" cy="28.5" r="2.2" fill="#FFFFFF" stroke="#E08EB2" strokeWidth="1" />
    <circle cx="35.5" cy="28.5" r="2.2" fill="#FFFFFF" stroke="#E08EB2" strokeWidth="1" />
    <circle cx="28.5" cy="35.5" r="2.2" fill="#FFFFFF" stroke="#E08EB2" strokeWidth="1" />
    <circle cx="35.5" cy="35.5" r="2.2" fill="#FFFFFF" stroke="#E08EB2" strokeWidth="1" />
  </svg>
);

export const SatinCornerBow: React.FC<{
  styleVariant?: 'satin-heart' | 'satin-candy' | 'lace-ribbon' | 'mini-twin';
  accentColor?: string;
  size?: number;
  className?: string;
}> = ({ styleVariant = 'satin-heart', accentColor = '#EE6FA8', size = 84, className = '' }) => {
  if (styleVariant === 'lace-ribbon') {
    return (
      <svg width={size} height={size * 0.72} viewBox="0 0 110 78" fill="none" className={`puffy-charm ${className}`} aria-hidden="true">
        {/* Flowing Lace Tails */}
        <path d="M52 40L32 72L44 65L50 75L56 44Z" fill="#FFF3F8" stroke={accentColor} strokeWidth="2" strokeLinejoin="round" />
        <path d="M58 40L78 72L66 65L60 75L54 44Z" fill="#FFF3F8" stroke={accentColor} strokeWidth="2" strokeLinejoin="round" />
        {/* Lace Scalloped Loops */}
        <path d="M52 36C35 12 8 16 11 36C14 54 36 48 52 40Z" fill="#FFE4F0" stroke={accentColor} strokeWidth="2.2" strokeDasharray="3 2" />
        <path d="M58 36C75 12 102 16 99 36C96 54 74 48 58 40Z" fill="#FFE4F0" stroke={accentColor} strokeWidth="2.2" strokeDasharray="3 2" />
        {/* Inner Satin Loops */}
        <path d="M52 37C38 20 18 22 20 35C22 46 39 43 52 39Z" fill={accentColor} opacity="0.28" />
        <path d="M58 37C72 20 92 22 90 35C88 46 71 43 58 39Z" fill={accentColor} opacity="0.28" />
        {/* Pearl Gem Center */}
        <circle cx="55" cy="38" r="10.5" fill="#FFFBFD" stroke={accentColor} strokeWidth="2" />
        <circle cx="52" cy="34.5" r="3" fill="#FFFFFF" />
      </svg>
    );
  }

  if (styleVariant === 'mini-twin') {
    return (
      <svg width={size * 0.85} height={size * 0.65} viewBox="0 0 96 72" fill="none" className={`puffy-charm ${className}`} aria-hidden="true">
        <g transform="translate(8, 4) rotate(-12)">
          <path d="M26 22C16 10 4 12 6 24C8 34 18 32 26 26Z" fill={accentColor} opacity="0.88" />
          <path d="M30 22C40 10 52 12 50 24C48 34 38 32 30 26Z" fill={accentColor} opacity="0.88" />
          <circle cx="28" cy="24" r="5.5" fill="#FFF2F8" stroke={accentColor} strokeWidth="1.6" />
        </g>
        <g transform="translate(40, 26) rotate(14)">
          <path d="M22 18C14 9 4 11 6 20C8 28 16 26 22 21Z" fill="#FFC5DF" stroke={accentColor} strokeWidth="1.4" />
          <path d="M26 18C34 9 44 11 42 20C40 28 32 26 26 21Z" fill="#FFC5DF" stroke={accentColor} strokeWidth="1.4" />
          <circle cx="24" cy="19.5" r="4.5" fill="#FFFFFF" stroke={accentColor} strokeWidth="1.4" />
        </g>
      </svg>
    );
  }

  return (
    <svg width={size} height={size * 0.74} viewBox="0 0 116 86" fill="none" className={`puffy-charm ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="sat-bow-l" x1="12" y1="12" x2="58" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD2E7" />
          <stop offset="48%" stopColor={accentColor} />
          <stop offset="100%" stopColor="#C44B84" />
        </linearGradient>
        <linearGradient id="sat-bow-r" x1="104" y1="12" x2="58" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD2E7" />
          <stop offset="48%" stopColor={accentColor} />
          <stop offset="100%" stopColor="#C44B84" />
        </linearGradient>
        <radialGradient id="sat-gem" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#FFAFD4" />
          <stop offset="100%" stopColor="#E15495" />
        </radialGradient>
      </defs>
      {/* Ribbon Tails */}
      <path d="M52 44L26 78L40 71L45 83L58 48Z" fill="url(#sat-bow-l)" stroke="#B8447C" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M64 44L90 78L76 71L71 83L58 48Z" fill="url(#sat-bow-r)" stroke="#B8447C" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Back Satin Loops */}
      <path d="M56 36C36 6 6 10 9 34C12 56 38 52 56 42Z" fill="url(#sat-bow-l)" stroke="#B8447C" strokeWidth="1.5" />
      <path d="M60 36C80 6 110 10 107 34C104 56 78 52 60 42Z" fill="url(#sat-bow-r)" stroke="#B8447C" strokeWidth="1.5" />
      {/* Satin Fold Highlights */}
      <path d="M22 25C30 22 40 26 48 34" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.58" />
      <path d="M94 25C86 22 76 26 68 34" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.58" />
      {/* Centerpiece: Glossy Heart Gem or Wrapped Candy */}
      {styleVariant === 'satin-candy' ? (
        <g transform="translate(34, 23)">
          <path d="M12 16L3 8L3 24L12 16Z" fill="#FFF0F7" stroke="#D96B9E" strokeWidth="1.3" />
          <path d="M36 16L45 8L45 24L36 16Z" fill="#FFF0F7" stroke="#D96B9E" strokeWidth="1.3" />
          <rect x="10" y="6" width="28" height="20" rx="10" fill="url(#sat-gem)" stroke="#FFFFFF" strokeWidth="2" />
          <ellipse cx="20" cy="12" rx="5.5" ry="2.2" fill="#FFFFFF" opacity="0.85" />
        </g>
      ) : (
        <g>
          <path
            d="M58 53C58 53 42 43.2 42 33.4C42 28.4 45.8 24.6 50.6 24.6C53.7 24.6 56.4 26.2 58 28.6C59.6 26.2 62.3 24.6 65.4 24.6C70.2 24.6 74 28.4 74 33.4C74 43.2 58 53 58 53Z"
            fill="url(#sat-gem)"
            stroke="#FFFFFF"
            strokeWidth="2.4"
          />
          <ellipse cx="51" cy="32" rx="4" ry="2.1" transform="rotate(-24 51 32)" fill="#FFFFFF" opacity="0.88" />
        </g>
      )}
      {/* Sparkles around bow */}
      <path d="M40 16L41.6 20.5L46 22L41.6 23.5L40 28L38.4 23.5L34 22L38.4 20.5L40 16Z" fill="#FFFFFF" opacity="0.92" />
      <path d="M80 46L81.2 49.2L84.5 50.4L81.2 51.6L80 54.8L78.8 51.6L75.5 50.4L78.8 49.2L80 46Z" fill="#FFFFFF" opacity="0.9" />
    </svg>
  );
};

export const CandyWaxStamp: React.FC<{ accentColor?: string; size?: number }> = ({
  accentColor = '#E27AA9',
  size = 46,
}) => (
  <svg width={size} height={size} viewBox="0 0 60 60" fill="none" aria-hidden="true">
    <circle cx="30" cy="30" r="25" fill="#FFF8FB" fillOpacity="0.85" stroke={accentColor} strokeWidth="1.6" strokeDasharray="3 2.5" />
    <circle cx="30" cy="30" r="19" fill="none" stroke={accentColor} strokeWidth="1.1" opacity="0.7" />
    {/* Tiny Candy Icon */}
    <path d="M21 30L15 24V36L21 30Z" fill={accentColor} opacity="0.55" />
    <path d="M39 30L45 24V36L39 30Z" fill={accentColor} opacity="0.55" />
    <rect x="20" y="23" width="20" height="14" rx="7" fill={accentColor} opacity="0.82" />
    <ellipse cx="27" cy="27" rx="4" ry="1.6" fill="#FFFFFF" opacity="0.85" />
  </svg>
);

/* =========================================================================
   COOL GAMER / TECH DESK PROPS (Gamepad, Headset, Coffee Mug)
   ========================================================================= */

export const GamepadProp: React.FC<CharmProps> = ({ size = 66, className = '' }) => (
  <svg width={size} height={size * 0.68} viewBox="0 0 88 60" fill="none" className={`puffy-charm ${className}`} aria-hidden="true">
    <defs>
      <linearGradient id="gp-body" x1="12" y1="8" x2="76" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3B4A6B" />
        <stop offset="100%" stopColor="#232D45" />
      </linearGradient>
    </defs>
    {/* Bumper shoulders */}
    <rect x="18" y="8" width="16" height="8" rx="4" fill="#6486B8" />
    <rect x="54" y="8" width="16" height="8" rx="4" fill="#6486B8" />
    {/* Main Controller Shell */}
    <path
      d="M22 14H66C74 14 81 22 83 34L85 45C86 52 80 56 74 53L63 44H25L14 53C8 56 2 52 3 45L5 34C7 22 14 14 22 14Z"
      fill="url(#gp-body)"
      stroke="#5C74A1"
      strokeWidth="2"
    />
    {/* D-Pad */}
    <rect x="20" y="25" width="12" height="4" rx="1.5" fill="#93C5FD" />
    <rect x="24" y="21" width="4" height="12" rx="1.5" fill="#93C5FD" />
    {/* Analog Sticks */}
    <circle cx="36" cy="35" r="5" fill="#182033" stroke="#60A5FA" strokeWidth="1.5" />
    <circle cx="52" cy="35" r="5" fill="#182033" stroke="#60A5FA" strokeWidth="1.5" />
    {/* ABXY Buttons */}
    <circle cx="62" cy="22" r="2.6" fill="#FDE047" />
    <circle cx="67" cy="27" r="2.6" fill="#F472B6" />
    <circle cx="62" cy="32" r="2.6" fill="#34D399" />
    <circle cx="57" cy="27" r="2.6" fill="#60A5FA" />
    {/* Subtle Gloss Highlight */}
    <ellipse cx="44" cy="19" rx="12" ry="2.2" fill="#FFFFFF" opacity="0.22" />
  </svg>
);

export const HeadsetProp: React.FC<CharmProps> = ({ size = 56, className = '' }) => (
  <svg width={size} height={size * 1.1} viewBox="0 0 64 70" fill="none" className={`puffy-charm ${className}`} aria-hidden="true">
    {/* Stand */}
    <rect x="30" y="16" width="4" height="46" rx="2" fill="#94A3B8" />
    <ellipse cx="32" cy="63" rx="18" ry="4.5" fill="#475569" stroke="#94A3B8" strokeWidth="1.2" />
    {/* Headband */}
    <path d="M14 34C14 18 22 10 32 10C42 10 50 18 50 34" stroke="#334155" strokeWidth="5.5" strokeLinecap="round" />
    <path d="M18 20C22 14 27 12 32 12C37 12 42 14 46 20" stroke="#60A5FA" strokeWidth="2.2" strokeLinecap="round" />
    {/* Ear Cups */}
    <rect x="9" y="30" width="11" height="20" rx="5.5" fill="#1E293B" stroke="#60A5FA" strokeWidth="1.6" />
    <rect x="44" y="30" width="11" height="20" rx="5.5" fill="#1E293B" stroke="#60A5FA" strokeWidth="1.6" />
  </svg>
);

export const CoffeeMugProp: React.FC<CharmProps> = ({ size = 40, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={`puffy-charm ${className}`} aria-hidden="true">
    {/* Steam */}
    <path d="M18 12C18 9 20 8 20 5" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
    <path d="M26 11C26 8 28 7 28 4" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
    {/* Handle */}
    <path d="M34 21H38C41 21 43 23.5 43 26.5C43 29.5 41 32 38 32H34" stroke="#64748B" strokeWidth="3.2" strokeLinecap="round" />
    {/* Mug Body */}
    <rect x="11" y="16" width="24" height="24" rx="5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
    <rect x="13" y="18" width="20" height="4" rx="2" fill="#8B5E3C" />
  </svg>
);
