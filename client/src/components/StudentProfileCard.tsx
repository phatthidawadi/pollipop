import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserProfile } from '../AuthContext';
import { useLanguage } from '../i18n';
import { computeDraggedPhotoOffset } from '../cozySurveyHelpers';
import {
  PuffyBowCharm,
  PuffyHeartCharm,
  PuffyStarCharm,
  PuffyLollipopCharm,
  PuffyWrappedCandyCharm,
  PuffyPuddingCharm,
  PuffyIceCreamCharm,
  ScrapbookCloverSticker,
  ScrapbookButterflySticker,
  ScrapbookFlowerSticker,
  SatinCornerBow,
  CandyWaxStamp,
} from './CandyCharms';

export type CardPattern = 'grid' | 'dots' | 'hearts' | 'stars' | 'plain';
export type CardCharm =
  | 'bow'
  | 'heart'
  | 'star'
  | 'lollipop'
  | 'candy'
  | 'pudding'
  | 'icecream'
  | 'flower'
  | 'butterfly'
  | 'clover';
export type CardPresetId = 'pink' | 'blue' | 'purple' | 'mint' | 'peach';
export type PhotoFrameStyle = 'lace' | 'stamp' | 'scallop' | 'gingham';
export type BowStyle = 'satin-heart' | 'satin-candy' | 'lace-ribbon' | 'mini-twin';
export type EditorTab = 'info' | 'photo' | 'frame' | 'background' | 'stickers';

export interface PlacedSticker {
  id: string;
  type: CardCharm;
  x: number; // percentage 6..94
  y: number; // percentage 8..92
  scale: number; // 0.6..1.6
  rotation: number; // -45..45 deg
}

export interface StudentCardConfig {
  displayName: string;
  university: string;
  faculty: string;
  year: string;
  bio: string;
  photoDataUrl: string | null;
  photoZoom: number;
  photoX: number;
  photoY: number;
  preset: CardPresetId;
  frameColor: string;
  bgColor: string;
  accentColor: string;
  pattern: CardPattern;
  holoSheen: boolean;
  photoFrame: PhotoFrameStyle;
  bowStyle: BowStyle;
  charm: CardCharm;
  stickers: PlacedSticker[];
}

export const CARD_PRESETS: Record<
  CardPresetId,
  {
    frameColor: string;
    bgColor: string;
    accent: string;
    pattern: CardPattern;
    photoFrame: PhotoFrameStyle;
    bowStyle: BowStyle;
    labelKey: string;
    starterStickers: PlacedSticker[];
  }
> = {
  pink: {
    frameColor: '#F3A2C4',
    bgColor: '#FFF4F9',
    accent: '#E66AA3',
    pattern: 'grid',
    photoFrame: 'lace',
    bowStyle: 'satin-heart',
    labelKey: 'presetPink',
    starterStickers: [
      { id: 'st-1', type: 'lollipop', x: 9, y: 86, scale: 0.9, rotation: -12 },
      { id: 'st-2', type: 'heart', x: 91, y: 85, scale: 0.85, rotation: 10 },
      { id: 'st-3', type: 'candy', x: 76, y: 88, scale: 0.82, rotation: -8 },
    ],
  },
  blue: {
    frameColor: '#96CCF0',
    bgColor: '#F3FAFF',
    accent: '#59A1D6',
    pattern: 'stars',
    photoFrame: 'scallop',
    bowStyle: 'satin-candy',
    labelKey: 'presetBlue',
    starterStickers: [
      { id: 'st-b1', type: 'icecream', x: 9, y: 85, scale: 0.9, rotation: -10 },
      { id: 'st-b2', type: 'star', x: 90, y: 84, scale: 0.9, rotation: 12 },
      { id: 'st-b3', type: 'candy', x: 76, y: 88, scale: 0.82, rotation: -6 },
    ],
  },
  purple: {
    frameColor: '#C5AFE9',
    bgColor: '#F8F4FF',
    accent: '#8D6EC4',
    pattern: 'hearts',
    photoFrame: 'lace',
    bowStyle: 'lace-ribbon',
    labelKey: 'presetPurple',
    starterStickers: [
      { id: 'st-p1', type: 'butterfly', x: 10, y: 85, scale: 0.9, rotation: -12 },
      { id: 'st-p2', type: 'flower', x: 90, y: 85, scale: 0.88, rotation: 8 },
    ],
  },
  mint: {
    frameColor: '#97D49A',
    bgColor: '#F4FCF4',
    accent: '#63A85E',
    pattern: 'grid',
    photoFrame: 'gingham',
    bowStyle: 'mini-twin',
    labelKey: 'presetMint',
    starterStickers: [
      { id: 'st-m1', type: 'clover', x: 9, y: 85, scale: 0.92, rotation: -14 },
      { id: 'st-m2', type: 'butterfly', x: 89, y: 82, scale: 0.88, rotation: 10 },
      { id: 'st-m3', type: 'flower', x: 74, y: 88, scale: 0.8, rotation: -6 },
    ],
  },
  peach: {
    frameColor: '#F4B699',
    bgColor: '#FFF7F2',
    accent: '#D97B59',
    pattern: 'dots',
    photoFrame: 'stamp',
    bowStyle: 'satin-heart',
    labelKey: 'presetPeach',
    starterStickers: [
      { id: 'st-pe1', type: 'pudding', x: 9, y: 85, scale: 0.92, rotation: -8 },
      { id: 'st-pe2', type: 'star', x: 90, y: 84, scale: 0.85, rotation: 14 },
    ],
  },
};

const ALL_STICKER_TYPES: { type: CardCharm; labelKey: string }[] = [
  { type: 'lollipop', labelKey: 'charmLollipop' },
  { type: 'candy', labelKey: 'charmCandy' },
  { type: 'pudding', labelKey: 'charmPudding' },
  { type: 'icecream', labelKey: 'charmIceCream' },
  { type: 'bow', labelKey: 'charmBow' },
  { type: 'heart', labelKey: 'charmHeart' },
  { type: 'star', labelKey: 'charmStar' },
  { type: 'flower', labelKey: 'charmFlower' },
  { type: 'butterfly', labelKey: 'charmButterfly' },
  { type: 'clover', labelKey: 'charmClover' },
];

export function getDefaultCardConfig(user: UserProfile | null): StudentCardConfig {
  const defPreset = CARD_PRESETS.pink;
  return {
    displayName: user?.name || 'Student',
    university: 'KMUTT',
    faculty: user?.department || 'CPE',
    year: 'Year 3',
    bio: 'A little voice for a sweeter campus',
    photoDataUrl: null,
    photoZoom: 1,
    photoX: 0,
    photoY: 0,
    preset: 'pink',
    frameColor: defPreset.frameColor,
    bgColor: defPreset.bgColor,
    accentColor: defPreset.accent,
    pattern: 'grid',
    holoSheen: true,
    photoFrame: 'lace',
    bowStyle: 'satin-heart',
    charm: 'bow',
    stickers: defPreset.starterStickers.map((s) => ({ ...s })),
  };
}

function getStorageKey(userId: string) {
  return `pollipop_profile_card_${userId}`;
}

export function loadSavedCardConfig(user: UserProfile | null): StudentCardConfig {
  const fallback = getDefaultCardConfig(user);
  if (!user) return fallback;
  try {
    const raw = window.localStorage.getItem(getStorageKey(user.id));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      ...parsed,
      stickers: Array.isArray(parsed.stickers) ? parsed.stickers : fallback.stickers,
    };
  } catch {
    return fallback;
  }
}

export function saveCardConfig(userId: string, config: StudentCardConfig) {
  window.localStorage.setItem(getStorageKey(userId), JSON.stringify(config));
}

export const StickerGraphic: React.FC<{ type: CardCharm; size?: number }> = ({ type, size = 36 }) => {
  switch (type) {
    case 'heart':
      return <PuffyHeartCharm size={size * 0.85} />;
    case 'star':
      return <PuffyStarCharm size={size * 0.88} />;
    case 'lollipop':
      return <PuffyLollipopCharm size={size} />;
    case 'candy':
      return <PuffyWrappedCandyCharm size={size * 1.05} tone="pink" />;
    case 'pudding':
      return <PuffyPuddingCharm size={size} />;
    case 'icecream':
      return <PuffyIceCreamCharm size={size} />;
    case 'flower':
      return <ScrapbookFlowerSticker size={size * 0.95} />;
    case 'butterfly':
      return <ScrapbookButterflySticker size={size * 1.05} />;
    case 'clover':
      return <ScrapbookCloverSticker size={size * 0.95} />;
    default:
      return <PuffyBowCharm size={size} />;
  }
};

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

export const StudentProfileCardView: React.FC<{
  config: StudentCardConfig;
  compact?: boolean;
  showEditLink?: boolean;
  interactive?: boolean;
  selectedStickerId?: string | null;
  onSelectSticker?: (id: string | null) => void;
  onMoveSticker?: (id: string, x: number, y: number) => void;
  onDragPhoto?: (x: number, y: number) => void;
}> = ({
  config,
  compact = false,
  showEditLink = false,
  interactive = false,
  selectedStickerId = null,
  onSelectSticker,
  onMoveSticker,
  onDragPhoto,
}) => {
  const { lang, t } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const photoBoxRef = useRef<HTMLDivElement | null>(null);
  const draggingIdRef = useRef<string | null>(null);
  const photoDragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startPhotoX: number;
    startPhotoY: number;
  } | null>(null);

  const handlePhotoPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !config.photoDataUrl || !onDragPhoto) return;
    e.stopPropagation();
    photoDragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPhotoX: config.photoX,
      startPhotoY: config.photoY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePhotoPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !photoDragRef.current || !photoBoxRef.current || !onDragPhoto) return;
    if (photoDragRef.current.pointerId !== e.pointerId) return;
    const rect = photoBoxRef.current.getBoundingClientRect();
    const deltaX = e.clientX - photoDragRef.current.startClientX;
    const deltaY = e.clientY - photoDragRef.current.startClientY;
    const next = computeDraggedPhotoOffset(
      photoDragRef.current.startPhotoX,
      photoDragRef.current.startPhotoY,
      deltaX,
      deltaY,
      rect.width,
      rect.height
    );
    onDragPhoto(next.x, next.y);
  };

  const handlePhotoPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!photoDragRef.current) return;
    photoDragRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if not captured
    }
  };

  const accent = config.accentColor || CARD_PRESETS[config.preset]?.accent || '#E66AA3';

  const handlePointerDown = (e: React.PointerEvent, stickerId: string) => {
    if (!interactive) return;
    e.stopPropagation();
    draggingIdRef.current = stickerId;
    onSelectSticker?.(stickerId);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent, stickerId: string) => {
    if (!interactive || draggingIdRef.current !== stickerId || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const nx = clamp(((e.clientX - rect.left) / rect.width) * 100, 6, 94);
    const ny = clamp(((e.clientY - rect.top) / rect.height) * 100, 8, 92);
    onMoveSticker?.(stickerId, Math.round(nx * 10) / 10, Math.round(ny * 10) / 10);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!interactive) return;
    draggingIdRef.current = null;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore if not captured
    }
  };

  const renderCardBody = (isCompactView: boolean) => (
    <div
      className={`collectible-card pattern-${config.pattern} ${config.holoSheen ? 'has-holo' : ''} ${
        isCompactView ? 'is-compact' : 'is-full'
      }`}
      style={
        {
          '--card-frame': config.frameColor,
          '--card-bg': config.bgColor,
          '--card-accent': accent,
        } as React.CSSProperties
      }
      data-testid={isCompactView ? 'student-profile-card' : 'student-profile-card-full'}
    >
      {/* Layer 1: Pearlescent Metallic Rim -> Layer 2: Colored Frame -> Layer 3: Stitched Trim -> Layer 4: Lace Inner */}
      <div className="collectible-frame-shell">
        <div className="collectible-stitched-layer">
          <div
            ref={interactive ? canvasRef : undefined}
            className="collectible-lace-inner"
            onClick={() => interactive && onSelectSticker?.(null)}
          >
            {/* Subtle ambient sparkle/heart overlay */}
            <div className="collectible-ambient-layer" aria-hidden="true" />
            {config.holoSheen && <div className="collectible-holo-sheen" aria-hidden="true" />}

            {/* Prominent Top-Right Satin Bow */}
            <div className="collectible-corner-bow" aria-hidden="true">
              <SatinCornerBow
                styleVariant={config.bowStyle}
                accentColor={accent}
                size={isCompactView ? 56 : 92}
              />
            </div>

            {/* Header Row: Custom Pollipop Collectible Logo + Scalloped Profile Ribbon */}
            <div className="collectible-header">
              <div className="collectible-brand-badge">
                <PuffyLollipopCharm size={isCompactView ? 22 : 30} />
                <span className="collectible-brand-text">Pollipop</span>
              </div>
              <div className="collectible-title-ribbon">
                <span className="collectible-ribbon-sparkle" aria-hidden="true">✦</span>
                <span>{t('profileCardBadge')}</span>
                <span className="collectible-ribbon-sparkle" aria-hidden="true">✦</span>
              </div>
            </div>

            {/* Main Horizontal Content: Left Vertical Portrait + Right Milky Info Strips */}
            <div className="collectible-main">
              {/* Left Vertical Photo Frame */}
              <div className={`collectible-photo-wrap pframe-${config.photoFrame}`}>
                <div
                  ref={photoBoxRef}
                  className="collectible-photo-box"
                  onPointerDown={handlePhotoPointerDown}
                  onPointerMove={handlePhotoPointerMove}
                  onPointerUp={handlePhotoPointerUp}
                  onPointerCancel={handlePhotoPointerUp}
                  style={
                    interactive && config.photoDataUrl
                      ? { cursor: 'grab', touchAction: 'none' }
                      : undefined
                  }
                  data-testid="profile-photo-drag-frame"
                >
                  {config.photoDataUrl ? (
                    <img
                      src={config.photoDataUrl}
                      alt={config.displayName}
                      draggable={false}
                      style={{
                        objectFit: 'contain',
                        transform: `translate(${config.photoX}%, ${config.photoY}%) scale(${config.photoZoom})`,
                        userSelect: 'none',
                        pointerEvents: 'none',
                      }}
                    />
                  ) : (
                    <div className="collectible-photo-placeholder">
                      <span>{(config.displayName || 'S').charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                </div>
                {/* Tiny decorative corner bows that never cover the face */}
                <span className="photo-corner-accent tl" aria-hidden="true">
                  <PuffyBowCharm size={isCompactView ? 14 : 20} />
                </span>
                <span className="photo-corner-accent br" aria-hidden="true">
                  <PuffyHeartCharm size={isCompactView ? 12 : 16} />
                </span>
              </div>

              {/* Right Structured Info Section on Milky-White Strips */}
              <div className="collectible-info-col">
                <div className="collectible-name-strip">
                  <span className="collectible-field-tag">{t('profileDisplayName')}</span>
                  <div className="collectible-name-value">{config.displayName || 'Student'}</div>
                </div>

                <div className="collectible-meta-strip">
                  <div className="collectible-meta-row">
                    <span className="collectible-field-tag">{t('profileUniversity')}</span>
                    <span className="collectible-meta-val">{config.university || 'KMUTT'}</span>
                  </div>
                  <div className="collectible-meta-divider" />
                  <div className="collectible-meta-row">
                    <span className="collectible-field-tag">{t('profileFaculty')}</span>
                    <span className="collectible-meta-val">
                      {config.faculty || 'CPE'}
                      {config.year ? ` · ${config.year}` : ''}
                    </span>
                  </div>
                </div>

                {config.bio && (
                  <div className="collectible-bio-strip">
                    <p className="collectible-bio-text">
                      {lang === 'th' && config.bio === 'A little voice for a sweeter campus'
                        ? 'เสียงเล็ก ๆ เพื่อรั้วมหาวิทยาลัยที่น่ารักขึ้น'
                        : config.bio}
                    </p>
                  </div>
                )}

                {!isCompactView && (
                  <div className="collectible-bottom-bar">
                    <span className="collectible-unofficial-tag">{t('profileCardUnofficial')}</span>
                    <div className="collectible-wax-stamp" aria-hidden="true">
                      <CandyWaxStamp accentColor={accent} size={42} />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Scrapbook Placed Stickers Layer */}
            <div className="collectible-stickers-layer">
              {config.stickers.map((st) => {
                const isSelected = interactive && selectedStickerId === st.id;
                const baseSize = isCompactView ? 24 : 40;
                return (
                  <div
                    key={st.id}
                    className={`placed-sticker ${interactive ? 'is-draggable' : ''} ${
                      isSelected ? 'is-selected' : ''
                    }`}
                    style={{
                      left: `${st.x}%`,
                      top: `${st.y}%`,
                      transform: `translate(-50%, -50%) scale(${st.scale}) rotate(${st.rotation}deg)`,
                    }}
                    onPointerDown={(e) => handlePointerDown(e, st.id)}
                    onPointerMove={(e) => handlePointerMove(e, st.id)}
                    onPointerUp={handlePointerUp}
                    onClick={(e) => {
                      if (!interactive) return;
                      e.stopPropagation();
                      onSelectSticker?.(st.id);
                    }}
                    data-testid={`placed-sticker-${st.type}`}
                  >
                    <StickerGraphic type={st.type} size={baseSize} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Compact Footer Actions (Expand Full Card + Customize Link) */}
      {isCompactView && showEditLink && (
        <div className="collectible-compact-actions">
          <button
            type="button"
            className="collectible-action-pill"
            onClick={() => setExpanded(true)}
            data-testid="expand-card-btn"
          >
            {t('profileExpandBtn')}
          </button>
          <Link to="/profile" className="collectible-action-pill primary" data-testid="customize-card-link">
            {t('profileEditBtn')}
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <>
      {renderCardBody(compact)}

      {/* Full-Size Collectible Card Modal (when expanded from sidebar compact card) */}
      {expanded && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setExpanded(false)}
        >
          <div className="card-expand-modal" onClick={(e) => e.stopPropagation()}>
            <div className="card-expand-modal-head">
              <span>{t('profileCardBadge')}</span>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '0.28rem 0.75rem', fontSize: '0.82rem' }}
                onClick={() => setExpanded(false)}
              >
                {t('closeModalBtn')}
              </button>
            </div>
            {renderCardBody(false)}
            <div className="card-expand-modal-foot">
              <Link to="/profile" className="btn btn-primary" onClick={() => setExpanded(false)}>
                {t('profileEditBtn')}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const StudentProfileEditorPage: React.FC<{ user: UserProfile }> = ({ user }) => {
  const { lang, t } = useLanguage();
  const [savedConfig, setSavedConfig] = useState<StudentCardConfig>(() => loadSavedCardConfig(user));
  const [draft, setDraft] = useState<StudentCardConfig>(() => loadSavedCardConfig(user));
  const [activeTab, setActiveTab] = useState<EditorTab>('info');
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(savedConfig),
    [draft, savedConfig]
  );

  const selectedSticker = useMemo(
    () => draft.stickers.find((s) => s.id === selectedStickerId) || null,
    [draft.stickers, selectedStickerId]
  );

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const updateDraft = (updater: (prev: StudentCardConfig) => StudentCardConfig) => {
    setDraft(updater);
    setSavedBanner(false);
  };

  const handlePreset = (presetId: CardPresetId) => {
    const p = CARD_PRESETS[presetId];
    updateDraft((prev) => ({
      ...prev,
      preset: presetId,
      frameColor: p.frameColor,
      bgColor: p.bgColor,
      accentColor: p.accent,
      pattern: p.pattern,
      photoFrame: p.photoFrame,
      bowStyle: p.bowStyle,
      stickers: p.starterStickers.map((s) => ({ ...s, id: `${s.id}-${Date.now()}` })),
    }));
    setSelectedStickerId(null);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateDraft((prev) => ({
          ...prev,
          photoDataUrl: reader.result as string,
          photoZoom: 1,
          photoX: 0,
          photoY: 0,
        }));
        setActiveTab('photo');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddSticker = (type: CardCharm) => {
    if (draft.stickers.length >= 12) return;
    // Place near edges/corners cleanly by default
    const edgeSlots = [
      { x: 10, y: 86 },
      { x: 90, y: 85 },
      { x: 76, y: 89 },
      { x: 24, y: 89 },
      { x: 92, y: 50 },
      { x: 8, y: 26 },
    ];
    const slot = edgeSlots[draft.stickers.length % edgeSlots.length];
    const newSticker: PlacedSticker = {
      id: `st-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type,
      x: slot.x,
      y: slot.y,
      scale: 0.9,
      rotation: (draft.stickers.length % 2 === 0 ? -1 : 1) * 8,
    };
    updateDraft((prev) => ({
      ...prev,
      charm: type,
      stickers: [...prev.stickers, newSticker],
    }));
    setSelectedStickerId(newSticker.id);
  };

  const handleMoveSticker = (id: string, x: number, y: number) => {
    updateDraft((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) =>
        s.id === id ? { ...s, x: clamp(x, 6, 94), y: clamp(y, 8, 92) } : s
      ),
    }));
  };

  const handleUpdateSelectedSticker = (patch: Partial<PlacedSticker>) => {
    if (!selectedStickerId) return;
    updateDraft((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) =>
        s.id === selectedStickerId
          ? {
              ...s,
              ...patch,
              x: clamp(patch.x ?? s.x, 6, 94),
              y: clamp(patch.y ?? s.y, 8, 92),
              scale: clamp(patch.scale ?? s.scale, 0.55, 1.65),
              rotation: clamp(patch.rotation ?? s.rotation, -45, 45),
            }
          : s
      ),
    }));
  };

  const handleRemoveSelectedSticker = () => {
    if (!selectedStickerId) return;
    updateDraft((prev) => ({
      ...prev,
      stickers: prev.stickers.filter((s) => s.id !== selectedStickerId),
    }));
    setSelectedStickerId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveCardConfig(user.id, draft);
    setSavedConfig(draft);
    setSavedBanner(true);
  };

  const handleCancel = () => {
    setDraft(savedConfig);
    setSelectedStickerId(null);
    setSavedBanner(false);
  };

  const handleResetDefaults = () => {
    const def = getDefaultCardConfig(user);
    updateDraft((prev) => ({
      ...def,
      displayName: prev.displayName,
      university: prev.university,
      faculty: prev.faculty,
      year: prev.year,
      bio: prev.bio,
      photoDataUrl: prev.photoDataUrl,
    }));
    setSelectedStickerId(null);
  };

  const handleBackClick = (e: React.MouseEvent) => {
    if (isDirty && !window.confirm(t('unsavedConfirm'))) {
      e.preventDefault();
    }
  };

  const tabs: { id: EditorTab; labelKey: string }[] = [
    { id: 'info', labelKey: 'tabInfo' },
    { id: 'photo', labelKey: 'tabPhoto' },
    { id: 'frame', labelKey: 'tabFrame' },
    { id: 'background', labelKey: 'tabBackground' },
    { id: 'stickers', labelKey: 'tabStickers' },
  ];

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <Link
            to={user.role === 'OWNER' ? '/owner/surveys' : '/surveys'}
            className="back-link"
            onClick={handleBackClick}
          >
            ← {t('backToBoard')}
          </Link>
          <h2 className="page-title" style={{ marginTop: '0.35rem' }}>
            {t('profilePageTitle')}
          </h2>
          <p className="page-desc">{t('profilePageSub')}</p>
        </div>
        {isDirty && (
          <span className="unsaved-pill" data-testid="unsaved-pill">
            {t('unsavedNotice')}
          </span>
        )}
      </div>

      {savedBanner && (
        <div className="alert-success" data-testid="profile-saved-banner">
          {t('savedSuccess')}
        </div>
      )}

      <div className="profile-editor-grid collectible-editor-grid">
        {/* Left: Large Live Collectible Preview */}
        <div className="profile-preview-panel">
          <div className="preview-label">{t('livePreviewLabel')}</div>
          <div className="collectible-preview-stage">
            <StudentProfileCardView
              config={draft}
              interactive
              selectedStickerId={selectedStickerId}
              onSelectSticker={(id) => {
                setSelectedStickerId(id);
                if (id) setActiveTab('stickers');
              }}
              onMoveSticker={handleMoveSticker}
              onDragPhoto={(x, y) => updateDraft((prev) => ({ ...prev, photoX: x, photoY: y }))}
            />
          </div>
          <p className="profile-storage-note">{t('profileStorageNote')}</p>
        </div>

        {/* Right: 5-Tab Customization Studio */}
        <form className="card profile-form-card" onSubmit={handleSave}>
          {/* 5 Category Tabs */}
          <div className="editor-tab-bar" role="tablist">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`editor-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
                data-testid={`editor-tab-${tab.id}`}
              >
                {t(tab.labelKey)}
              </button>
            ))}
          </div>

          {/* TAB 1: INFO */}
          {activeTab === 'info' && (
            <div className="editor-tab-panel">
              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="card-name">{t('profileDisplayName')}</label>
                  <input
                    id="card-name"
                    className="input"
                    value={draft.displayName}
                    onChange={(e) => updateDraft((p) => ({ ...p, displayName: e.target.value }))}
                    data-testid="card-name-input"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="card-univ">{t('profileUniversity')}</label>
                  <input
                    id="card-univ"
                    className="input"
                    value={draft.university}
                    onChange={(e) => updateDraft((p) => ({ ...p, university: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="card-faculty">{t('profileFaculty')}</label>
                  <input
                    id="card-faculty"
                    className="input"
                    value={draft.faculty}
                    onChange={(e) => updateDraft((p) => ({ ...p, faculty: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="card-year">{t('profileYear')}</label>
                  <input
                    id="card-year"
                    className="input"
                    value={draft.year}
                    onChange={(e) => updateDraft((p) => ({ ...p, year: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="card-bio">{t('profileBio')}</label>
                <input
                  id="card-bio"
                  className="input"
                  maxLength={90}
                  value={draft.bio}
                  onChange={(e) => updateDraft((p) => ({ ...p, bio: e.target.value }))}
                />
              </div>
            </div>
          )}

          {/* TAB 2: PHOTO & CROP */}
          {activeTab === 'photo' && (
            <div className="editor-tab-panel">
              <div className="form-group">
                <label>{t('profilePhoto')}</label>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handlePhotoUpload}
                  />
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {t('profileUploadPhoto')}
                  </button>
                  {draft.photoDataUrl && (
                    <>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() =>
                          updateDraft((p) => ({ ...p, photoZoom: 1, photoX: 0, photoY: 0 }))
                        }
                      >
                        {t('profilePhotoReset')}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            photoDataUrl: null,
                            photoZoom: 1,
                            photoX: 0,
                            photoY: 0,
                          }))
                        }
                      >
                        {t('profileRemovePhoto')}
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="photo-zoom">
                  {t('profilePhotoZoom')} ({Math.round(draft.photoZoom * 100)}%)
                </label>
                <input
                  id="photo-zoom"
                  type="range"
                  min={1}
                  max={2.2}
                  step={0.05}
                  value={draft.photoZoom}
                  disabled={!draft.photoDataUrl}
                  onChange={(e) => updateDraft((p) => ({ ...p, photoZoom: Number(e.target.value) }))}
                  className="range-slider"
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="photo-x">
                    {t('profilePhotoPosX')} ({draft.photoX}%)
                  </label>
                  <input
                    id="photo-x"
                    type="range"
                    min={-40}
                    max={40}
                    step={2}
                    value={draft.photoX}
                    disabled={!draft.photoDataUrl}
                    onChange={(e) => updateDraft((p) => ({ ...p, photoX: Number(e.target.value) }))}
                    className="range-slider"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="photo-y">
                    {t('profilePhotoPosY')} ({draft.photoY}%)
                  </label>
                  <input
                    id="photo-y"
                    type="range"
                    min={-40}
                    max={40}
                    step={2}
                    value={draft.photoY}
                    disabled={!draft.photoDataUrl}
                    onChange={(e) => updateDraft((p) => ({ ...p, photoY: Number(e.target.value) }))}
                    className="range-slider"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: FRAME, BOW & PRESETS */}
          {activeTab === 'frame' && (
            <div className="editor-tab-panel">
              <div className="form-group">
                <label>{t('profilePresetTitle')}</label>
                <div className="preset-row">
                  {(Object.keys(CARD_PRESETS) as CardPresetId[]).map((pid) => (
                    <button
                      key={pid}
                      type="button"
                      className={`preset-chip ${draft.preset === pid ? 'active' : ''}`}
                      onClick={() => handlePreset(pid)}
                      data-testid={`preset-${pid}`}
                    >
                      <span
                        className="preset-dot"
                        style={{ background: CARD_PRESETS[pid].frameColor }}
                      />
                      <span>{t(CARD_PRESETS[pid].labelKey)}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="frame-color">{t('profileFrameColor')}</label>
                  <input
                    id="frame-color"
                    type="color"
                    className="color-picker"
                    value={draft.frameColor}
                    onChange={(e) => updateDraft((p) => ({ ...p, frameColor: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="accent-color">{t('profileAccentColor')}</label>
                  <input
                    id="accent-color"
                    type="color"
                    className="color-picker"
                    value={draft.accentColor}
                    onChange={(e) => updateDraft((p) => ({ ...p, accentColor: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>{t('profilePhotoFrameTitle')}</label>
                <div className="chip-group">
                  {(
                    [
                      ['lace', 'frameLace'],
                      ['stamp', 'frameStamp'],
                      ['scallop', 'frameScallop'],
                      ['gingham', 'frameGingham'],
                    ] as [PhotoFrameStyle, string][]
                  ).map(([val, labelKey]) => (
                    <button
                      key={val}
                      type="button"
                      className={`option-chip ${draft.photoFrame === val ? 'active' : ''}`}
                      onClick={() => updateDraft((p) => ({ ...p, photoFrame: val }))}
                    >
                      {t(labelKey)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>{t('profileBowStyleTitle')}</label>
                <div className="chip-group">
                  {(
                    [
                      ['satin-heart', 'bowSatinHeart'],
                      ['satin-candy', 'bowSatinCandy'],
                      ['lace-ribbon', 'bowLaceRibbon'],
                      ['mini-twin', 'bowMiniTwin'],
                    ] as [BowStyle, string][]
                  ).map(([val, labelKey]) => (
                    <button
                      key={val}
                      type="button"
                      className={`option-chip ${draft.bowStyle === val ? 'active' : ''}`}
                      onClick={() => updateDraft((p) => ({ ...p, bowStyle: val }))}
                    >
                      {t(labelKey)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: BACKGROUND & SHEEN */}
          {activeTab === 'background' && (
            <div className="editor-tab-panel">
              <div className="form-group">
                <label htmlFor="bg-color">{t('profileBgColor')}</label>
                <input
                  id="bg-color"
                  type="color"
                  className="color-picker"
                  value={draft.bgColor}
                  onChange={(e) => updateDraft((p) => ({ ...p, bgColor: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label>{t('profilePatternTitle')}</label>
                <div className="chip-group">
                  {(
                    [
                      ['grid', 'patternGrid'],
                      ['dots', 'patternDots'],
                      ['hearts', 'patternHearts'],
                      ['stars', 'patternStars'],
                      ['plain', 'patternPlain'],
                    ] as [CardPattern, string][]
                  ).map(([pat, labelKey]) => (
                    <button
                      key={pat}
                      type="button"
                      className={`option-chip ${draft.pattern === pat ? 'active' : ''}`}
                      onClick={() => updateDraft((p) => ({ ...p, pattern: pat }))}
                    >
                      {t(labelKey)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="holo-checkbox-label">
                  <input
                    type="checkbox"
                    checked={draft.holoSheen}
                    onChange={(e) => updateDraft((p) => ({ ...p, holoSheen: e.target.checked }))}
                  />
                  <span>{t('profileHoloToggle')}</span>
                </label>
              </div>
            </div>
          )}

          {/* TAB 5: SCRAPBOOK STICKERS */}
          {activeTab === 'stickers' && (
            <div className="editor-tab-panel">
              <div className="form-group">
                <label>{t('stickerGalleryTitle')} ({draft.stickers.length}/12)</label>
                <p className="sticker-helper-text">{t('stickerHint')}</p>
                <div className="sticker-picker-grid">
                  {ALL_STICKER_TYPES.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      className="sticker-picker-btn"
                      onClick={() => handleAddSticker(item.type)}
                      disabled={draft.stickers.length >= 12}
                      data-testid={`charm-${item.type}`}
                    >
                      <StickerGraphic type={item.type} size={32} />
                      <span>{t(item.labelKey)}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Sticker Controls (works smoothly on both desktop & mobile) */}
              <div className="sticker-inspector-box">
                <div className="sticker-inspector-head">
                  <strong>{t('stickerSelectedTitle')}</strong>
                  {draft.stickers.length > 0 && (
                    <button
                      type="button"
                      className="sticker-clear-link"
                      onClick={() => {
                        updateDraft((p) => ({ ...p, stickers: [] }));
                        setSelectedStickerId(null);
                      }}
                    >
                      {t('stickerClearAll')}
                    </button>
                  )}
                </div>

                {selectedSticker ? (
                  <div className="sticker-controls-body">
                    {/* Mobile-friendly D-pad position controls */}
                    <div className="sticker-dpad-row">
                      <div className="sticker-dpad">
                        <button
                          type="button"
                          className="dpad-btn"
                          aria-label="Move sticker left"
                          onClick={() =>
                            handleUpdateSelectedSticker({ x: selectedSticker.x - 4 })
                          }
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          className="dpad-btn"
                          aria-label="Move sticker up"
                          onClick={() =>
                            handleUpdateSelectedSticker({ y: selectedSticker.y - 4 })
                          }
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="dpad-btn"
                          aria-label="Move sticker down"
                          onClick={() =>
                            handleUpdateSelectedSticker({ y: selectedSticker.y + 4 })
                          }
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="dpad-btn"
                          aria-label="Move sticker right"
                          onClick={() =>
                            handleUpdateSelectedSticker({ x: selectedSticker.x + 4 })
                          }
                        >
                          →
                        </button>
                      </div>

                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: '0.32rem 0.75rem', fontSize: '0.8rem' }}
                        onClick={handleRemoveSelectedSticker}
                      >
                        {t('stickerRemove')}
                      </button>
                    </div>

                    <div className="form-row-2" style={{ marginTop: '0.65rem' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="sticker-scale">
                          {t('stickerScale')} ({Math.round(selectedSticker.scale * 100)}%)
                        </label>
                        <input
                          id="sticker-scale"
                          type="range"
                          min={0.6}
                          max={1.6}
                          step={0.05}
                          value={selectedSticker.scale}
                          onChange={(e) =>
                            handleUpdateSelectedSticker({ scale: Number(e.target.value) })
                          }
                          className="range-slider"
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label htmlFor="sticker-rotate">
                          {t('stickerRotate')} ({selectedSticker.rotation}°)
                        </label>
                        <input
                          id="sticker-rotate"
                          type="range"
                          min={-45}
                          max={45}
                          step={3}
                          value={selectedSticker.rotation}
                          onChange={(e) =>
                            handleUpdateSelectedSticker({ rotation: Number(e.target.value) })
                          }
                          className="range-slider"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="sticker-helper-text" style={{ margin: '0.35rem 0 0 0' }}>
                    {t('stickerNoneSelected')}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="profile-actions">
            <button type="submit" className="btn btn-primary" data-testid="save-card-btn">
              {t('saveCardBtn')}
            </button>
            <button type="button" className="btn btn-outline" onClick={handleCancel} disabled={!isDirty}>
              {t('cancelBtn')}
            </button>
            <button type="button" className="btn btn-outline" onClick={handleResetDefaults}>
              {t('resetCardBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
