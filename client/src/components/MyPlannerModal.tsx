import React, { useMemo, useState } from 'react';
import { UserProfile } from '../AuthContext';
import { useLanguage } from '../i18n';
import {
  PuffyBowCharm,
  PuffyLollipopCharm,
  PuffyStarCharm,
  PuffyWrappedCandyCharm,
} from './CandyCharms';
import {
  DeskCalendarConfig,
  getTodayDateKey,
  PlannerTask,
  saveCalendarConfig,
} from './DeskCalendar';

type PlannerFilter = 'all' | 'pending' | 'done' | 'today';

export const MyPlannerModal: React.FC<{
  user: UserProfile | null;
  config: DeskCalendarConfig;
  initialDate?: string;
  onUpdate: (next: DeskCalendarConfig) => void;
  onClose: () => void;
}> = ({ user, config, initialDate, onUpdate, onClose }) => {
  const { t } = useLanguage();
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const [selectedDate, setSelectedDate] = useState(initialDate || todayKey);
  const [filter, setFilter] = useState<PlannerFilter>('all');

  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(initialDate || todayKey);
  const [newNote, setNewNote] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editNote, setEditNote] = useState('');

  const persist = (next: DeskCalendarConfig) => {
    if (user) saveCalendarConfig(user.id, next);
    onUpdate(next);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    const task: PlannerTask = {
      id: `pt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: trimmed,
      date: newDate || todayKey,
      done: false,
      note: newNote.trim() || undefined,
    };
    persist({
      ...config,
      tasks: [task, ...config.tasks],
    });
    setNewTitle('');
    setNewNote('');
  };

  const handleToggleDone = (id: string) => {
    persist({
      ...config,
      tasks: config.tasks.map((tk) => (tk.id === id ? { ...tk, done: !tk.done } : tk)),
    });
  };

  const handleDeleteTask = (id: string) => {
    persist({
      ...config,
      tasks: config.tasks.filter((tk) => tk.id !== id),
    });
    if (editingId === id) setEditingId(null);
  };

  const startEdit = (task: PlannerTask) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDate(task.date);
    setEditNote(task.note || '');
  };

  const saveEdit = (id: string) => {
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    persist({
      ...config,
      tasks: config.tasks.map((tk) =>
        tk.id === id
          ? {
              ...tk,
              title: trimmed,
              date: editDate || tk.date,
              note: editNote.trim() || undefined,
            }
          : tk
      ),
    });
    setEditingId(null);
  };

  const handleDailyNoteChange = (val: string) => {
    const nextNotes = { ...config.notes };
    if (val.trim()) nextNotes[selectedDate] = val;
    else delete nextNotes[selectedDate];
    persist({ ...config, notes: nextNotes });
  };

  const filteredTasks = useMemo(() => {
    const sorted = [...config.tasks].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return a.date.localeCompare(b.date);
    });
    return sorted.filter((tk) => {
      if (filter === 'pending') return !tk.done;
      if (filter === 'done') return tk.done;
      if (filter === 'today') return tk.date === todayKey;
      return true;
    });
  }, [config.tasks, filter, todayKey]);

  const completedCount = config.tasks.filter((tk) => tk.done).length;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t('plannerTitle')}
      onClick={onClose}
    >
      <div className="planner-book-modal" onClick={(e) => e.stopPropagation()}>
        {/* Pastel Gingham Planner Cover Frame */}
        <div className="planner-book-outer">
          {/* Spiral Rings on Left Spine */}
          <div className="planner-spine-rings" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} />
            ))}
          </div>

          <div className="planner-book-spread">
            {/* LEFT PAGE: To-Do List + Add/Edit/Delete Tasks */}
            <div className="planner-page planner-page-left">
              <div className="planner-page-head">
                <div className="planner-brand-row">
                  <PuffyLollipopCharm size={28} />
                  <div>
                    <h3 className="planner-heading">{t('plannerTitle')}</h3>
                    <span className="planner-sub">
                      {completedCount}/{config.tasks.length} {t('plannerDoneCount')}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-outline planner-close-mobile"
                  onClick={onClose}
                >
                  {t('closeModalBtn')}
                </button>
              </div>

              {/* Add New Task Form */}
              <form className="planner-add-form" onSubmit={handleAddTask}>
                <input
                  className="input planner-input"
                  placeholder={t('plannerTaskPlaceholder')}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  data-testid="planner-task-input"
                />
                <div className="planner-add-row">
                  <input
                    type="date"
                    className="input planner-date-input"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    aria-label={t('calSelectedDate')}
                  />
                  <input
                    className="input planner-note-short"
                    placeholder={t('plannerShortNotePlaceholder')}
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary planner-add-btn"
                    data-testid="planner-add-btn"
                  >
                    + {t('plannerAddBtn')}
                  </button>
                </div>
              </form>

              {/* Filter Chips */}
              <div className="planner-filter-row">
                {(
                  [
                    ['all', 'filterAll'],
                    ['today', 'plannerFilterToday'],
                    ['pending', 'plannerFilterPending'],
                    ['done', 'plannerFilterDone'],
                  ] as [PlannerFilter, string][]
                ).map(([fid, labelKey]) => (
                  <button
                    key={fid}
                    type="button"
                    className={`option-chip ${filter === fid ? 'active' : ''}`}
                    onClick={() => setFilter(fid)}
                  >
                    {t(labelKey)}
                  </button>
                ))}
              </div>

              {/* Task List */}
              <div className="planner-task-list">
                {filteredTasks.length === 0 ? (
                  <p className="planner-empty">{t('plannerEmpty')}</p>
                ) : (
                  filteredTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`planner-task-item ${task.done ? 'is-done' : ''}`}
                    >
                      {editingId === task.id ? (
                        <div className="planner-edit-inline">
                          <input
                            className="input"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                          />
                          <div className="planner-add-row">
                            <input
                              type="date"
                              className="input planner-date-input"
                              value={editDate}
                              onChange={(e) => setEditDate(e.target.value)}
                            />
                            <input
                              className="input"
                              placeholder={t('plannerShortNotePlaceholder')}
                              value={editNote}
                              onChange={(e) => setEditNote(e.target.value)}
                            />
                          </div>
                          <div className="planner-inline-btns">
                            <button
                              type="button"
                              className="btn btn-primary"
                              style={{ padding: '0.24rem 0.65rem', fontSize: '0.78rem' }}
                              onClick={() => saveEdit(task.id)}
                            >
                              {t('plannerSaveEdit')}
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{ padding: '0.24rem 0.65rem', fontSize: '0.78rem' }}
                              onClick={() => setEditingId(null)}
                            >
                              {t('cancelBtn')}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <label className="planner-task-main">
                            <input
                              type="checkbox"
                              checked={task.done}
                              onChange={() => handleToggleDone(task.id)}
                            />
                            <div className="planner-task-text">
                              <strong>{task.title}</strong>
                              <span className="planner-task-meta">
                                {task.date}
                                {task.note ? ` · ${task.note}` : ''}
                              </span>
                            </div>
                          </label>
                          <div className="planner-task-actions">
                            <button
                              type="button"
                              className="planner-mini-btn"
                              onClick={() => startEdit(task)}
                            >
                              {t('plannerEditBtn')}
                            </button>
                            <button
                              type="button"
                              className="planner-mini-btn danger"
                              onClick={() => handleDeleteTask(task.id)}
                            >
                              {t('stickerRemove')}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Center Pink Ribbon Bookmark */}
            <div className="planner-ribbon-divider" aria-hidden="true">
              <div className="planner-ribbon-tail" />
            </div>

            {/* RIGHT PAGE: Daily Notes Linked to Calendar + Candy Stickers */}
            <div className="planner-page planner-page-right">
              <div className="planner-right-head">
                <div>
                  <h4 className="planner-notes-title">{t('plannerNotesTitle')}</h4>
                  <span className="planner-sub">{t('plannerSyncedHint')}</span>
                </div>
                <button type="button" className="btn btn-outline" onClick={onClose}>
                  {t('closeModalBtn')}
                </button>
              </div>

              <div className="form-group" style={{ marginTop: '0.75rem' }}>
                <label htmlFor="planner-note-date">{t('calSelectedDate')}</label>
                <input
                  id="planner-note-date"
                  type="date"
                  className="input"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>

              <textarea
                className="textarea planner-lined-textarea"
                rows={8}
                placeholder={t('calNotePlaceholder')}
                value={config.notes[selectedDate] || ''}
                onChange={(e) => handleDailyNoteChange(e.target.value)}
                data-testid="planner-daily-note"
              />

              <div className="planner-bottom-stickers" aria-hidden="true">
                <PuffyBowCharm size={28} />
                <PuffyWrappedCandyCharm size={32} tone="pink" />
                <PuffyStarCharm size={22} />
                <PuffyWrappedCandyCharm size={30} tone="blue" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
