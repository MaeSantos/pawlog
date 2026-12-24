import { Check, Plus, X } from 'lucide-react';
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

  const overdueItems = sorted.filter(
    (i) => getCareStatus(i.dueDate, today).urgency === 'overdue',
  );
  const upcomingItems = sorted.filter(
    (i) => getCareStatus(i.dueDate, today).urgency !== 'overdue',
  );

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<CareItem | null>(null);

  // Add Sheet state
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CareCategory>('flea_tick');
  const [intervalDays, setIntervalDays] = useState('30');
  const [dueDate, setDueDate] = useState(addDaysIso(today, 30));
  const [dosageOrNote, setDosageOrNote] = useState('');

  const dueSoonCount = sorted.filter(
    (i) => getCareStatus(i.dueDate, today).urgency === 'due_soon',
  ).length;

  const summaryParts: string[] = [];
  if (overdueItems.length > 0) summaryParts.push(`${overdueItems.length} overdue`);
  if (dueSoonCount > 0) summaryParts.push(`${dueSoonCount} due this week`);
  if (summaryParts.length === 0) {
    summaryParts.push(
      sorted.length === 0 ? 'Nothing scheduled' : `${sorted.length} scheduled`,
    );
  }

  const applyPreset = (idx: number) => {
    const tpl = QUICK_CARE_TEMPLATES[idx];
    if (!tpl) return;
    setTitle(tpl.title);
    setCategory(tpl.category);
    setIntervalDays(String(tpl.intervalDays));
    setDueDate(addDaysIso(today, tpl.intervalDays));
    setDosageOrNote(tpl.dosageOrNote);
  };

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddItem({
      id: `care-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      petId: pet.id,
      title: title.trim(),
      category,
      intervalDays: Math.max(0, Number.parseInt(intervalDays, 10) || 0),
      dueDate: dueDate || today,
      lastDoneDate: '',
      dosageOrNote: dosageOrNote.trim(),
      history: [],
    });
    setTitle('');
    setDosageOrNote('');
    setShowAdd(false);
  };

  const handleCheck = (item: CareItem) => {
    setUndoSnapshot(item);
    onUpdateItem(markCareDone(item, today));
  };

  const handleUndo = () => {
    if (!undoSnapshot) return;
    onUpdateItem(undoSnapshot);
    setUndoSnapshot(null);
  };

  const renderRow = (item: CareItem) => {
    const status = getCareStatus(item.dueDate, today);
    const isExpanded = expandedId === item.id;
    const dueText =
      status.urgency === 'overdue'
        ? `${Math.abs(status.deltaDays)}d overdue`
        : status.deltaDays <= 7
          ? status.label
          : formatShortDate(item.dueDate).replace(/, \d{4}$/, '');

    return (
      <div key={item.id} className="list-row inset-divider">
        <button
          type="button"
          className={`check-circle${status.urgency === 'overdue' ? ' overdue' : ''}`}
          aria-label={`Mark ${item.title} done`}
          onClick={() => handleCheck(item)}
        >
          <Check size={13} strokeWidth={2.8} />
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <button
            type="button"
            className="row-main"
            style={{ width: '100%' }}
            onClick={() => setExpandedId(isExpanded ? null : item.id)}
          >
            <div className="row-top">
              <span className="row-title">{item.title}</span>
              <span className={`row-due tabular ${status.urgency}`}>{dueText}</span>
            </div>
            <p className="row-sub">
              {CARE_CATEGORY_LABELS[item.category]}
              {item.intervalDays > 0 ? ` · Every ${item.intervalDays}d` : ''}
            </p>
          </button>

          {isExpanded && (
            <div className="row-expanded">
              <div style={{ flex: '1 1 180px' }}>
                <div className="tabular">
                  Next: {formatShortDate(item.dueDate)}
                  {item.lastDoneDate ? ` · Last: ${formatShortDate(item.lastDoneDate)}` : ''}
                </div>
                {item.dosageOrNote && (
                  <div style={{ marginTop: 4, color: 'var(--text)' }}>{item.dosageOrNote}</div>
                )}
              </div>
              <button
                type="button"
                className="text-btn danger"
                style={{ fontSize: 13.5 }}
                onClick={() => onDeleteItem(item.id)}
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div>
      <header className="page-head">
        <div>
          <h1 className="page-title">{pet.name}</h1>
          <p className="page-subtitle tabular">{summaryParts.join(' · ')}</p>
        </div>

        <button type="button" className="text-btn" onClick={() => setShowAdd(true)}>
          <Plus size={18} />
          Add
        </button>
      </header>

      {undoSnapshot && (
        <div className="undo-bar" role="status">
          <span>
            Completed <strong>{undoSnapshot.title}</strong>
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button type="button" className="text-btn" style={{ fontSize: 14 }} onClick={handleUndo}>
              Undo
            </button>
            <button
              type="button"
              className="nav-icon-btn muted"
              style={{ width: 24, height: 24 }}
              aria-label="Dismiss"
              onClick={() => setUndoSnapshot(null)}
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {sorted.length === 0 ? (
        <div className="list-group">
          <div className="empty-note">
            No care reminders yet. Tap Add to schedule vaccines, flea care, or deworming.
          </div>
        </div>
      ) : (
        <>
          {overdueItems.length > 0 && (
            <>
              <h2 className="section-label">Overdue</h2>
              <div className="list-group">{overdueItems.map(renderRow)}</div>
            </>
          )}

          {upcomingItems.length > 0 && (
            <>
              <h2 className="section-label">Scheduled</h2>
              <div className="list-group">{upcomingItems.map(renderRow)}</div>
            </>
          )}
        </>
      )}

      {showAdd && (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Add care reminder"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAdd(false);
          }}
        >
          <div className="sheet-panel">
            <div className="sheet-head">
              <button type="button" className="text-btn" onClick={() => setShowAdd(false)}>
                Cancel
              </button>
              <h2 className="sheet-title">New Care Item</h2>
              <span style={{ width: 52 }} />
            </div>

            <div className="preset-row" style={{ marginBottom: 14 }}>
              {QUICK_CARE_TEMPLATES.map((tpl, idx) => (
                <button
                  key={tpl.title}
                  type="button"
                  className="preset-pill"
                  onClick={() => applyPreset(idx)}
                >
                  {tpl.title}
                </button>
              ))}
            </div>

            <form className="form-stack" onSubmit={handleCreate}>
              <div className="field">
                <label className="field-label" htmlFor="c-title">
                  Name
                </label>
                <input
                  id="c-title"
                  type="text"
                  className="field-input"
                  required
                  autoFocus
                  placeholder="Flea & Tick Topical"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="form-2col">
                <div className="field">
                  <label className="field-label" htmlFor="c-cat">
                    Category
                  </label>
                  <select
                    id="c-cat"
                    className="field-select"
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
                  <label className="field-label" htmlFor="c-interval">
                    Repeat (days)
                  </label>
                  <input
                    id="c-interval"
                    type="number"
                    min={0}
                    max={1825}
                    className="field-input tabular"
                    value={intervalDays}
                    onChange={(e) => setIntervalDays(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="c-due">
                  Next due date
                </label>
                <input
                  id="c-due"
                  type="date"
                  className="field-input tabular"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="c-note">
                  Notes or dosage
                </label>
                <input
                  id="c-note"
                  type="text"
                  className="field-input"
                  placeholder="Optional dosage or clinic note"
                  value={dosageOrNote}
                  onChange={(e) => setDosageOrNote(e.target.value)}
                />
              </div>

              <button type="submit" className="primary-btn" style={{ marginTop: 4 }}>
                Save
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
