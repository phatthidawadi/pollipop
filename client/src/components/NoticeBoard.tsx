import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n';
import {
  filterNoticeBoardSurveys,
  isActivationKey,
  isDismissKey,
} from '../cozySurveyHelpers';
import {
  PuffyBowCharm,
  PuffyHeartCharm,
  PuffyLollipopCharm,
  PuffyMacaronCharm,
  PuffyPuddingCharm,
  PuffyStarCharm,
  PuffyWrappedCandyCharm,
} from './CandyCharms';

export interface BoardSurveyItem {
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

export type CategoryId = 'all' | 'library' | 'canteen' | 'wifi' | 'activity' | 'general';

export function detectCategoryId(title: string, description?: string | null): Exclude<CategoryId, 'all'> {
  const text = `${title} ${description || ''}`.toLowerCase();
  if (text.includes('ห้องสมุด') || text.includes('หนังสือ') || text.includes('library')) return 'library';
  if (text.includes('โรงอาหาร') || text.includes('อาหาร') || text.includes('canteen')) return 'canteen';
  if (text.includes('wi-fi') || text.includes('wifi') || text.includes('อินเทอร์เน็ต') || text.includes('สัญญาณ')) return 'wifi';
  if (text.includes('กิจกรรม') || text.includes('นันทนาการ') || text.includes('activity')) return 'activity';
  return 'general';
}

const CategoryLineIcon: React.FC<{ category: Exclude<CategoryId, 'all'> }> = ({ category }) => {
  switch (category) {
    case 'library':
      return (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2 2 0 0 1 2 2v14a1.5 1.5 0 0 0-1.5-1.5H4.5A2.5 2.5 0 0 0 2 20V5.5z" />
          <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2 2 0 0 0-2 2v14a1.5 1.5 0 0 1 1.5-1.5h6A2.5 2.5 0 0 1 22 20V5.5z" />
          <line x1="5.5" y1="8" x2="8.5" y2="8" />
          <line x1="5.5" y1="11.5" x2="8.5" y2="11.5" />
          <line x1="15.5" y1="8" x2="18.5" y2="8" />
          <line x1="15.5" y1="11.5" x2="18.5" y2="11.5" />
        </svg>
      );
    case 'canteen':
      return (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 18h18" />
          <path d="M5 18a7 7 0 0 1 14 0" />
          <circle cx="12" cy="9" r="1.5" />
          <path d="M9.5 5.5c0-1 .8-1.5.8-2.5" />
          <path d="M14.5 5.5c0-1 .8-1.5.8-2.5" />
        </svg>
      );
    case 'wifi':
      return (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.55a11 11 0 0 1 14.08 0" />
          <path d="M1.42 9a16 16 0 0 1 21.16 0" />
          <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
          <circle cx="12" cy="19.5" r="1" fill="currentColor" />
        </svg>
      );
    case 'activity':
      return (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="17" rx="2.5" />
          <line x1="16" y1="2.5" x2="16" y2="5.5" />
          <line x1="8" y1="2.5" x2="8" y2="5.5" />
          <line x1="3" y1="9.5" x2="21" y2="9.5" />
          <path d="M12 12.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" />
        </svg>
      );
    default:
      return (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="13" y2="17" />
        </svg>
      );
  }
};

const PAPER_THEMES = ['paper-cream', 'paper-pink', 'paper-blue'] as const;
const PAPER_TILTS = ['tilt-left', 'tilt-right', 'tilt-subtle'] as const;
const FASTENERS = ['pin', 'tape'] as const;

export const NoticeBoard: React.FC<{
  surveys: BoardSurveyItem[];
  loading: boolean;
  error: string | null;
  userDepartment?: string | null;
}> = ({ surveys, loading, error, userDepartment = null }) => {
  const { lang, t, localizeSampleText } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId>('all');
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [selectedSurvey, setSelectedSurvey] = useState<BoardSurveyItem | null>(null);

  useEffect(() => {
    if (!selectedSurvey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isDismissKey(e.key)) setSelectedSurvey(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedSurvey]);

  const eligibleSurveys = useMemo(
    () => filterNoticeBoardSurveys(surveys, userDepartment),
    [surveys, userDepartment]
  );

  const filteredSurveys = useMemo(() => {
    return eligibleSurveys.filter((s) => {
      const catId = detectCategoryId(s.title, s.description);
      if (categoryFilter !== 'all' && catId !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleLoc = localizeSampleText(s.title).toLowerCase();
        const descLoc = s.description ? localizeSampleText(s.description).toLowerCase() : '';
        if (
          !s.title.toLowerCase().includes(q) &&
          !titleLoc.includes(q) &&
          !(s.description || '').toLowerCase().includes(q) &&
          !descLoc.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [eligibleSurveys, categoryFilter, searchQuery, localizeSampleText]);

  const getCategoryLabel = (cat: Exclude<CategoryId, 'all'>) => {
    switch (cat) {
      case 'library': return t('catLibrary');
      case 'canteen': return t('catCanteen');
      case 'wifi': return t('catWifi');
      case 'activity': return t('catActivity');
      default: return t('catGeneral');
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
  };

  const showFillerSlot = viewMode === 'board' && filteredSurveys.length > 0 && filteredSurveys.length % 2 === 1;

  return (
    <section className="corkboard-section" aria-label={t('boardTitle')}>
      {error && <div className="alert-error">{error}</div>}

      {/* Wooden Framed Corkboard Matching Reference Style */}
      <div className="corkboard-frame corkboard-ref-frame">
        {/* Centered Top Hanging Header Plaque */}
        <div className="board-hanging-plaque">
          <div className="cookie-plaque-bow" aria-hidden="true">
            <PuffyBowCharm size={32} />
          </div>
          <div className="board-plaque-title-row">
            <span className="plaque-sparkle" aria-hidden="true">✦</span>
            <h2 className="board-plaque-heading">
              {lang === 'th' ? 'บอร์ดประกาศ' : 'Notice Board'}
            </h2>
            <span className="plaque-sparkle" aria-hidden="true">✦</span>
          </div>
          <div className="board-plaque-sub">
            {lang === 'th' ? 'บอร์ดประกาศประจำมหาวิทยาลัย' : 'CAMPUS NOTICEBOARD'}
          </div>
        </div>

        {/* Pastel Bunting Pennants Top-Right */}
        <svg className="board-bunting" width="112" height="44" viewBox="0 0 112 44" fill="none" aria-hidden="true">
          <path d="M4 2Q58 18 110 10" stroke="#C9A88E" strokeWidth="1.5" fill="none" />
          <polygon points="14,6 32,11 21,30" fill="#B6DFF6" />
          <polygon points="38,11 56,13 46,34" fill="#F8C8DC" />
          <polygon points="62,13 80,13 71,34" fill="#FFF4D2" />
          <polygon points="86,12 104,10 96,31" fill="#E6C5E9" />
        </svg>

        {/* Subtle Corner 3D Candy Charms */}
        <div className="board-corner-cluster board-corner-tl" aria-hidden="true">
          <PuffyLollipopCharm size={42} className="charm-tilt-left" />
        </div>
        <div className="board-corner-cluster board-corner-br" aria-hidden="true">
          <PuffyMacaronCharm size={34} className="charm-tilt-left" />
          <PuffyPuddingCharm size={38} />
        </div>

        <div className="corkboard-surface corkboard-ref-surface">
          {/* In-Board Search Bar + Category Dropdown */}
          <div className="board-inline-controls">
            <div className="board-search-pill">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                className="board-search-input"
                placeholder={lang === 'th' ? 'ค้นหาประกาศ...' : 'Search notices...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="board-search-input"
              />
            </div>

            <select
              className="board-category-select"
              aria-label={t('catAll')}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as CategoryId)}
              data-testid="board-category-select"
            >
              <option value="all">{t('catAll')}</option>
              <option value="library">{t('catLibrary')}</option>
              <option value="canteen">{t('catCanteen')}</option>
              <option value="wifi">{t('catWifi')}</option>
              <option value="activity">{t('catActivity')}</option>
              <option value="general">{t('catGeneral')}</option>
            </select>
          </div>

          {/* Main Notes Area */}
          {loading ? (
            <div className="board-empty-note">{t('loadingSurveys')}</div>
          ) : filteredSurveys.length === 0 ? (
            <div className="board-empty-note" data-testid="empty-board">
              <h3>{t('emptyBoardTitle')}</h3>
              <p>{surveys.length === 0 ? t('emptyBoardEmpty') : t('emptyBoardFiltered')}</p>
              {(searchQuery || categoryFilter !== 'all') && (
                <button type="button" className="btn btn-primary" onClick={resetFilters}>
                  {t('clearFilters')}
                </button>
              )}
            </div>
          ) : viewMode === 'board' ? (
            <div className="pinned-notes-grid-2col">
              {filteredSurveys.map((s, idx) => {
                const catId = detectCategoryId(s.title, s.description);
                const paperTheme = PAPER_THEMES[idx % PAPER_THEMES.length];
                const tiltClass = PAPER_TILTS[idx % PAPER_TILTS.length];
                const fastener = FASTENERS[idx % FASTENERS.length];

                return (
                  <div
                    key={s.id}
                    role="button"
                    tabIndex={0}
                    className={`ref-pinned-note ${paperTheme} ${tiltClass}`}
                    onClick={() => setSelectedSurvey(s)}
                    onKeyDown={(e) => {
                      if (isActivationKey(e.key)) {
                        e.preventDefault();
                        setSelectedSurvey(s);
                      }
                    }}
                    data-testid={`respondent-survey-${s.id}`}
                  >
                    {fastener === 'pin' ? (
                      <span className="note-puffy-pin" aria-hidden="true">
                        {idx % 2 === 0 ? <PuffyHeartCharm size={22} /> : <PuffyStarCharm size={22} />}
                      </span>
                    ) : (
                      <span className="note-washi-tape note-gingham-tape" aria-hidden="true" />
                    )}

                    <div className="ref-note-header">
                      <div className="ref-note-icon" aria-hidden="true">
                        <CategoryLineIcon category={catId} />
                      </div>
                      <div className="ref-note-title-col">
                        <span
                          className={`ref-status-pill ${s.answered ? 'answered' : 'open'}`}
                          data-testid={`answered-badge-${s.id}`}
                        >
                          {s.answered ? t('answeredBadge') : t('statusPublished')}
                        </span>
                        <h3 className="ref-note-title">{localizeSampleText(s.title)}</h3>
                      </div>
                    </div>

                    {s.description && (
                      <p className="ref-note-desc">{localizeSampleText(s.description)}</p>
                    )}

                    <div className="ref-note-bottom">
                      <span className="ref-note-count">
                        {s.questionCount} {lang === 'th' ? 'คำถาม' : t('questionsUnit')}
                      </span>
                      <span className="ref-note-cta">
                        {lang === 'th' ? 'ดูประกาศ' : 'View Notice'}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Cozy Dashed Quote Slot for Balanced 2-Column Board */}
              {showFillerSlot && (
                <div className="ref-filler-slot" aria-hidden="true">
                  <svg width="26" height="24" viewBox="0 0 28 26" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M14 23C14 23 3 16.2 3 9.2C3 5.8 5.6 3.5 8.8 3.5C10.9 3.5 12.8 4.6 14 6.4C15.2 4.6 17.1 3.5 19.2 3.5C22.4 3.5 25 5.8 25 9.2C25 16.2 14 23 14 23Z" />
                  </svg>
                  <div className="ref-filler-script">Every little voice matters</div>
                  <p className="ref-filler-sub">
                    {lang === 'th'
                      ? 'เลือกกระดาษสักใบ แล้วฝากความคิดเล็ก ๆ ของเธอไว้'
                      : 'Pick a note and leave your little campus voice'}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="board-list-view">
              {filteredSurveys.map((s) => {
                const catId = detectCategoryId(s.title, s.description);
                return (
                  <div className="card" key={s.id} data-testid={`respondent-survey-${s.id}`}>
                    <div className="survey-card-layout">
                      <div className="survey-details">
                        <div style={{ display: 'flex', gap: '0.45rem', marginBottom: '0.3rem', flexWrap: 'wrap' }}>
                          <span className="note-cat-tag">{getCategoryLabel(catId)}</span>
                          <span
                            className={`ref-status-pill ${s.answered ? 'answered' : 'open'}`}
                            data-testid={`answered-badge-${s.id}`}
                          >
                            {s.answered ? t('answeredBadge') : t('statusPublished')}
                          </span>
                        </div>
                        <h3 className="survey-title-text">{localizeSampleText(s.title)}</h3>
                        {s.description && (
                          <p className="survey-desc-text">{localizeSampleText(s.description)}</p>
                        )}
                        <div className="survey-meta-row">
                          <span>
                            {s.questionCount} {lang === 'th' ? 'คำถาม' : t('questionsUnit')}
                          </span>
                          <span className="meta-dot">•</span>
                          <span>{s.mode === 'ANONYMOUS' ? t('modeAnonymous') : t('modeIdentified')}</span>
                        </div>
                      </div>
                      <div className="card-actions-group">
                        <button type="button" className="btn btn-outline" onClick={() => setSelectedSurvey(s)}>
                          {lang === 'th' ? 'ดูประกาศ' : t('viewDetailsBtn')}
                        </button>
                        {!s.answered ? (
                          <Link
                            to={`/surveys/${s.id}`}
                            className="btn-primary-create"
                            data-testid={`take-survey-link-${s.id}`}
                          >
                            {t('startSurveyBtn')}
                          </Link>
                        ) : s.responseId ? (
                          <Link
                            to={`/responses/${s.responseId}`}
                            className="summary-btn"
                            data-testid={`view-response-link-${s.id}`}
                          >
                            {t('viewMyResponseBtn')}
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* In-Board Bottom Bar: Board/List Toggle + Count */}
          <div className="board-bottom-bar">
            <div className="view-toggle" role="group" aria-label="View mode">
              <button
                type="button"
                className={`view-toggle-btn ${viewMode === 'board' ? 'active' : ''}`}
                onClick={() => setViewMode('board')}
                data-testid="view-mode-board"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
                <span>{t('viewBoard')}</span>
              </button>
              <button
                type="button"
                className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                data-testid="view-mode-list"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="8" y1="6" x2="21" y2="6" />
                  <line x1="8" y1="12" x2="21" y2="12" />
                  <line x1="8" y1="18" x2="21" y2="18" />
                  <circle cx="4" cy="6" r="1" fill="currentColor" />
                  <circle cx="4" cy="12" r="1" fill="currentColor" />
                  <circle cx="4" cy="18" r="1" fill="currentColor" />
                </svg>
                <span>{t('viewList')}</span>
              </button>
            </div>

            <div className="board-bottom-count">
              {filteredSurveys.length} {lang === 'th' ? 'ประกาศ' : 'notices'}
            </div>
          </div>
        </div>
      </div>

      {/* Survey Detail Modal */}
      {selectedSurvey && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-survey-title"
          onClick={() => setSelectedSurvey(null)}
        >
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()} data-testid="survey-detail-modal">
            <span className="note-washi-tape note-gingham-tape" aria-hidden="true" />
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
              <span className="note-cat-tag">
                {getCategoryLabel(detectCategoryId(selectedSurvey.title, selectedSurvey.description))}
              </span>
              <span
                className={`ref-status-pill ${
                  selectedSurvey.answered
                    ? 'answered'
                    : selectedSurvey.isExpired || selectedSurvey.status === 'CLOSED'
                    ? 'closed'
                    : 'open'
                }`}
              >
                {selectedSurvey.answered
                  ? t('answeredBadge')
                  : selectedSurvey.isExpired
                  ? lang === 'th' ? 'หมดเวลาแล้ว' : 'Expired'
                  : selectedSurvey.status === 'CLOSED'
                  ? t('statusClosed')
                  : t('statusPublished')}
              </span>
              <span className="badge badge-role">
                {selectedSurvey.mode === 'ANONYMOUS' ? t('modeAnonymous') : t('modeIdentified')}
              </span>
              {selectedSurvey.closesAt && (
                <span className={`badge ${selectedSurvey.isExpired ? 'badge-closed' : 'badge-role'}`}>
                  {selectedSurvey.isExpired
                    ? lang === 'th' ? 'หมดเวลาแล้ว' : 'Expired'
                    : lang === 'th'
                    ? `ปิดรับ: ${new Date(selectedSurvey.closesAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}`
                    : `Closes: ${new Date(selectedSurvey.closesAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`}
                </span>
              )}
            </div>

            <h3 id="modal-survey-title" className="modal-title">
              {localizeSampleText(selectedSurvey.title)}
            </h3>
            {selectedSurvey.description && (
              <p className="modal-desc">{localizeSampleText(selectedSurvey.description)}</p>
            )}

            <div className="modal-stats">
              <span>
                {selectedSurvey.questionCount} {lang === 'th' ? 'คำถาม' : t('questionsUnit')}
              </span>
              <span>·</span>
              <span>{selectedSurvey.answered ? t('answeredBadge') : t('unansweredBadge')}</span>
            </div>

            <div className="modal-actions">
              {!selectedSurvey.answered &&
              (selectedSurvey.isExpired || selectedSurvey.status === 'CLOSED') ? (
                <span className="btn btn-primary" style={{ opacity: 0.5, cursor: 'not-allowed' }}>
                  {lang === 'th' ? '🔒 ปิดรับคำตอบแล้ว' : '🔒 Closed'}
                </span>
              ) : !selectedSurvey.answered ? (
                <Link
                  to={`/surveys/${selectedSurvey.id}`}
                  className="btn btn-primary"
                  data-testid={`take-survey-link-${selectedSurvey.id}`}
                >
                  {t('startSurveyBtn')}
                </Link>
              ) : (
                <>
                  {selectedSurvey.responseId && (
                    <Link
                      to={`/responses/${selectedSurvey.responseId}`}
                      className="btn btn-primary"
                      data-testid={`view-response-link-${selectedSurvey.id}`}
                    >
                      {t('viewMyResponseBtn')}
                    </Link>
                  )}
                  <Link to={`/surveys/${selectedSurvey.id}`} className="btn btn-outline">
                    {t('viewDetailsBtn')}
                  </Link>
                </>
              )}
              <button type="button" className="btn btn-outline" onClick={() => setSelectedSurvey(null)}>
                {t('closeModalBtn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
