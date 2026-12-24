import { Check, Plus, Trash2, Undo2, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  CARE_CATEGORY_LABELS,
  QUICK_CARE_TEMPLATES,
  addDaysIso,
  formatShortDate,
  getCareStatus,
  markCareDone,
  sortCareItems,
  toIsoDate,
} from '../lib/careLogic';
import type { CareCategory, CareItem, PetProfile } from '../lib/types';

interface CareViewProps {
  pet: PetProfile;
  items: CareItem[];
  onAddItem: (item: CareItem) => void;
  onUpdateItem: (item: CareItem) => void;
  onDeleteItem: (id: string) => void;
}

export function CareView({
  pet,
  items,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: CareViewProps) {
  const today = toIsoDate();
  const sorted = sortCareItems(items, today);

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CareCategory>('flea_tick');
  const [intervalDays, setIntervalDays] = useState('30');
  const [dueDate, setDueDate] = useState(addDaysIso(today, 30));
  const [dosageOrNote, setDosageOrNote] = useState('');
  const [undoSnapshot, setUndoSnapshot] = useState<CareItem | null>(null);

  const overdueCount = sorted.filter((i) => getCareStatus(i.dueDate, today).urgency === 'overdue').length;
  const dueSoonCount = sorted.filter((i) => getCareStatus(i.dueDate, today).urgency === 'due_soon').length;

  const applyTemplate = (tplIndex: number) => {
    const tpl = QUICK_CARE_TEMPLATES[tplIndex];
    if (!tpl) return;
    setTitle(tpl.title);
    setCategory(tpl.category);
    setIntervalDays(String(tpl.intervalDays));
    setDueDate(addDaysIso(today, tpl.intervalDays));
    setDosageOrNote(tpl.dosageOrNote);
    setShowForm(true);
  };

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const parsedInterval = Math.max(0, Number.parseInt(intervalDays, 10) || 0);
    onAddItem({
      id: `care-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      petId: pet.id,
      title: title.trim(),
      category,
      intervalDays: parsedInterval,
      dueDate: dueDate || today,
      lastDoneDate: '',
      dosageOrNote: dosageOrNote.trim(),
      history: [],
    });
    setTitle('');
    setDosageOrNote('');
    setShowForm(false);
  };

  const handleMarkDone = (item: CareItem) => {
    setUndoSnapshot(item);
    onUpdateItem(markCareDone(item, today));
  };

  const handleUndo = () => {
    if (!undoSnapshot) return;
    onUpdateItem(undoSnapshot);
    setUndoSnapshot(null);
  };

  return (
    <div>
      <header className="view-header">
        <div>
          <h1 className="view-title">{pet.name}&apos;s Care Schedule</h1>
          <p className="view-sub">
            Vaccines, flea &amp; tick treatments, deworming, and grooming countdowns.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? <X size={15} /> : <Plus size={15} />}
          {showForm ? 'Close' : 'Add schedule'}
        </button>
      </header>

      <div className="summary-strip">
        <div className="stat-tile">
          <p className="stat-label">Overdue</p>
          <p className={`stat-value mono${overdueCount > 0 ? ' danger' : ''}`}>
            {overdueCount}
          </p>
        </div>
        <div className="stat-tile">
          <p className="stat-label">Due ≤ 7 days</p>
          <p className={`stat-value mono${dueSoonCount > 0 ? ' warning' : ''}`}>
            {dueSoonCount}
          </p>
        </div>
        <div className="stat-tile">
          <p className="stat-label">Tracked items</p>
          <p className="stat-value mono accent">{sorted.length}</p>
        </div>
      </div>

      {undoSnapshot && (
        <div className="toast" role="status">
          <span>
            Logged <strong>{undoSnapshot.title}</strong> as done today
            {undoSnapshot.intervalDays > 0
              ? ` · next due in ${undoSnapshot.intervalDays} days`
              : ''}
            .
          </span>
          <div className="action-row">
            <button type="button" className="btn btn-sm" onClick={handleUndo}>
              <Undo2 size={13} />
              Undo
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="Dismiss"
              onClick={() => setUndoSnapshot(null)}
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      <div className="template-strip" aria-label="Quick templates">
        <span style={{ fontSize: 12, color: 'var(--text-muted)', marginRight: 2 }}>
          Quick add:
        </span>
        {QUICK_CARE_TEMPLATES.map((tpl, idx) => (
          <button
            key={tpl.title}
            type="button"
            className="template-chip"
            onClick={() => applyTemplate(idx)}
          >
            + {tpl.title}
          </button>
        ))}
      </div>

      {showForm && (
        <form className="card" style={{ marginBottom: 16 }} onSubmit={handleCreate}>
          <div className="form-grid">
            <div className="field full">
              <label className="field-label" htmlFor="care-title">
                Task or treatment name
              </label>
              <input
                id="care-title"
                type="text"
                className="input"
                required
                placeholder="e.g. Flea & Tick Topical"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="care-cat">
                Category
              </label>
              <select
                id="care-cat"
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value as CareCategory)}
              >
                {(Object.keys(CARE_CATEGORY_LABELS) as CareCategory[]).map((key) => (
                  <option key={key} value={key}>
                    {CARE_CATEGORY_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="care-interval">
                Repeat every (days, 0 = one-time)
              </label>
              <input
                id="care-interval"
                type="number"
                min={0}
                max={1825}
                className="input mono"
                value={intervalDays}
                onChange={(e) => setIntervalDays(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="care-due">
                Next due date
              </label>
              <input
                id="care-due"
                type="date"
                className="input mono"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="care-note">
                Dosage or reminder note
              </label>
              <input
                id="care-note"
                type="text"
                className="input"
                placeholder="e.g. 1 chewable with breakfast"
                value={dosageOrNote}
                onChange={(e) => setDosageOrNote(e.target.value)}
              />
            </div>
          </div>

          <div className="action-row" style={{ marginTop: 14, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save schedule
            </button>
          </div>
        </form>
      )}

      {sorted.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: '0 0 8px', fontWeight: 600, color: 'var(--text-primary)' }}>
            No care items scheduled for {pet.name}
          </p>
          <p style={{ margin: 0, fontSize: 13 }}>
            Tap any quick template above or &ldquo;Add schedule&rdquo; to track vaccines, flea care, or deworming.
          </p>
        </div>
      ) : (
        <div className="care-list">
          {sorted.map((item) => {
            const status = getCareStatus(item.dueDate, today);
            return (
              <article key={item.id} className={`care-card ${status.urgency}`}>
                <div className="care-main">
                  <div className="care-top">
                    <h2 className="care-title">{item.title}</h2>
                    <span className={`pill ${status.urgency}`}>{status.label}</span>
                    <span className="pill">{CARE_CATEGORY_LABELS[item.category]}</span>
                  </div>

                  <div className="care-meta mono">
                    <span>Next: {formatShortDate(item.dueDate)}</span>
                    {item.intervalDays > 0 && <span>Every {item.intervalDays}d</span>}
                    {item.lastDoneDate && <span>Last: {formatShortDate(item.lastDoneDate)}</span>}
                  </div>

                  {item.dosageOrNote && <p className="care-note">{item.dosageOrNote}</p>}
                </div>

                <div className="care-actions">
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => handleMarkDone(item)}
                  >
                    <Check size={14} />
                    Mark done
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    aria-label={`Delete ${item.title}`}
                    title="Delete schedule"
                    onClick={() => onDeleteItem(item.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
