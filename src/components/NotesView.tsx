import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { NOTE_CATEGORY_LABELS, formatShortDate, toIsoDate } from '../lib/careLogic';
import type { NoteCategory, PetNote, PetProfile } from '../lib/types';

interface NotesViewProps {
  pet: PetProfile;
  notes: PetNote[];
  onAddNote: (note: PetNote) => void;
  onDeleteNote: (id: string) => void;
}

const SHORT_LABELS: Record<'all' | NoteCategory, string> = {
  all: 'All',
  vet_visit: 'Vet',
  symptom: 'Symptoms',
  medication: 'Meds',
  diet: 'Diet',
  general: 'Other',
};

export function NotesView({
  pet,
  notes,
  onAddNote,
  onDeleteNote,
}: NotesViewProps) {
  const [filter, setFilter] = useState<'all' | NoteCategory>('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [date, setDate] = useState(toIsoDate());
  const [category, setCategory] = useState<NoteCategory>('vet_visit');
  const [title, setTitle] = useState('');
  const [clinicOrSource, setClinicOrSource] = useState(pet.vetClinic || '');
  const [body, setBody] = useState('');

  const filtered = [...notes]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((n) => (filter === 'all' ? true : n.category === filter))
    .filter((n) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q) ||
        n.clinicOrSource.toLowerCase().includes(q)
      );
    });

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    onAddNote({
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      petId: pet.id,
      date: date || toIsoDate(),
      category,
      title: title.trim(),
      clinicOrSource: clinicOrSource.trim(),
      body: body.trim(),
    });
    setTitle('');
    setBody('');
    setShowAdd(false);
  };

  return (
    <div>
      <header className="page-head">
        <div>
          <h1 className="page-title">Notes</h1>
          <p className="page-subtitle">
            {pet.name} · {notes.length} {notes.length === 1 ? 'entry' : 'entries'}
          </p>
        </div>

        <button type="button" className="text-btn" onClick={() => setShowAdd(true)}>
          <Plus size={18} />
          Add
        </button>
      </header>

      <div className="search-box">
        <Search size={16} />
        <input
          type="search"
          className="search-input"
          placeholder="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search notes"
        />
      </div>

      <div className="segment-bar" role="tablist" aria-label="Filter notes">
        {(['all', 'vet_visit', 'symptom', 'medication', 'diet', 'general'] as const).map(
          (key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              className={`segment-btn${filter === key ? ' active' : ''}`}
              onClick={() => setFilter(key)}
            >
              {SHORT_LABELS[key]}
            </button>
          ),
        )}
      </div>

      <div className="list-group">
        {filtered.length === 0 ? (
          <div className="empty-note">No matching notes.</div>
        ) : (
          filtered.map((n) => {
            const isExpanded = expandedId === n.id;
            return (
              <div key={n.id} className="list-row">
                <div style={{ flex: 1, minWidth: 0 }}>
                  <button
                    type="button"
                    className="row-main"
                    style={{ width: '100%' }}
                    onClick={() => setExpandedId(isExpanded ? null : n.id)}
                  >
                    <div className="row-top">
                      <span className="row-title">{n.title}</span>
                      <span className="row-due tabular">
                        {formatShortDate(n.date).replace(/, \d{4}$/, '')}
                      </span>
                    </div>
                    <p className="row-sub">
                      {NOTE_CATEGORY_LABELS[n.category]}
                      {n.clinicOrSource ? ` · ${n.clinicOrSource}` : ''}
                    </p>
                    <p
                      className="row-sub"
                      style={{
                        color: 'var(--text)',
                        marginTop: 5,
                        whiteSpace: isExpanded ? 'pre-wrap' : 'normal',
                        display: isExpanded ? 'block' : '-webkit-box',
                        WebkitLineClamp: isExpanded ? undefined : 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {n.body}
                    </p>
                  </button>

                  {isExpanded && (
                    <div className="row-expanded">
                      <span className="tabular">{formatShortDate(n.date)}</span>
                      <button
                        type="button"
                        className="text-btn danger"
                        style={{ fontSize: 13.5 }}
                        onClick={() => onDeleteNote(n.id)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {showAdd && (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Add note"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAdd(false);
          }}
        >
          <div className="sheet-panel">
            <div className="sheet-head">
              <button type="button" className="text-btn" onClick={() => setShowAdd(false)}>
                Cancel
              </button>
              <h2 className="sheet-title">New Note</h2>
              <span style={{ width: 52 }} />
            </div>

            <form className="form-stack" onSubmit={handleCreate}>
              <div className="field">
                <label className="field-label" htmlFor="n-title">
                  Title
                </label>
                <input
                  id="n-title"
                  type="text"
                  className="field-input"
                  required
                  autoFocus
                  placeholder="Annual checkup or symptom"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="form-2col">
                <div className="field">
                  <label className="field-label" htmlFor="n-cat">
                    Category
                  </label>
                  <select
                    id="n-cat"
                    className="field-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as NoteCategory)}
                  >
                    {(Object.keys(NOTE_CATEGORY_LABELS) as NoteCategory[]).map((key) => (
                      <option key={key} value={key}>
                        {NOTE_CATEGORY_LABELS[key]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="n-date">
                    Date
                  </label>
                  <input
                    id="n-date"
                    type="date"
                    className="field-input tabular"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="n-clinic">
                  Clinic or source (optional)
                </label>
                <input
                  id="n-clinic"
                  type="text"
                  className="field-input"
                  value={clinicOrSource}
                  onChange={(e) => setClinicOrSource(e.target.value)}
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="n-body">
                  Details
                </label>
                <textarea
                  id="n-body"
                  className="field-textarea"
                  required
                  placeholder="Observations, prescriptions, or instructions..."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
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
