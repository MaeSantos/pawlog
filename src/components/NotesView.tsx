import { Plus, Search, Trash2, X } from 'lucide-react';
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

export function NotesView({
  pet,
  notes,
  onAddNote,
  onDeleteNote,
}: NotesViewProps) {
  const [filter, setFilter] = useState<'all' | NoteCategory>('all');
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);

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
    setShowForm(false);
  };

  return (
    <div>
      <header className="view-header">
        <div>
          <h1 className="view-title">{pet.name}&apos;s Health Notes</h1>
          <p className="view-sub">
            Keep vet visits, symptoms, diet switches, and prescriptions searchable offline.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? <X size={15} /> : <Plus size={15} />}
          {showForm ? 'Close' : 'Add note'}
        </button>
      </header>

      {showForm && (
        <form className="card" style={{ marginBottom: 16 }} onSubmit={handleCreate}>
          <div className="form-grid">
            <div className="field full">
              <label className="field-label" htmlFor="note-title">
                Summary title
              </label>
              <input
                id="note-title"
                type="text"
                className="input"
                required
                placeholder="e.g. Follow-up ear check or diet switch"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="note-cat">
                Category
              </label>
              <select
                id="note-cat"
                className="select"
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
              <label className="field-label" htmlFor="note-date">
                Date
              </label>
              <input
                id="note-date"
                type="date"
                className="input mono"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="field full">
              <label className="field-label" htmlFor="note-clinic">
                Clinic, vet, or context (optional)
              </label>
              <input
                id="note-clinic"
                type="text"
                className="input"
                placeholder="e.g. Greenleaf Animal Clinic or Home observation"
                value={clinicOrSource}
                onChange={(e) => setClinicOrSource(e.target.value)}
              />
            </div>

            <div className="field full">
              <label className="field-label" htmlFor="note-body">
                Details
              </label>
              <textarea
                id="note-body"
                className="textarea"
                required
                placeholder="Observations, prescriptions, dosage instructions, or next steps..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </div>
          </div>

          <div className="action-row" style={{ marginTop: 14, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save note
            </button>
          </div>
        </form>
      )}

      <div className="filter-bar">
        <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 160 }}>
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="search"
            className="input"
            style={{ paddingLeft: 32 }}
            placeholder="Search visits, symptoms, meds..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search health notes"
          />
        </div>

        <button
          type="button"
          className={`template-chip${filter === 'all' ? ' active' : ''}`}
          style={
            filter === 'all'
              ? { background: 'var(--accent-soft)', color: 'var(--accent)', borderColor: 'var(--accent)' }
              : undefined
          }
          onClick={() => setFilter('all')}
        >
          All
        </button>

        {(Object.keys(NOTE_CATEGORY_LABELS) as NoteCategory[]).map((key) => (
          <button
            key={key}
            type="button"
            className="template-chip"
            style={
              filter === key
                ? { background: 'var(--accent-soft)', color: 'var(--accent)', borderColor: 'var(--accent)' }
                : undefined
            }
            onClick={() => setFilter(key)}
          >
            {NOTE_CATEGORY_LABELS[key]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          No health notes match your current filter.
        </div>
      ) : (
        <div className="care-list">
          {filtered.map((n) => (
            <article key={n.id} className="note-card">
              <div className="note-card-header">
                <div style={{ minWidth: 0 }}>
                  <div className="care-top">
                    <h2 className="care-title">{n.title}</h2>
                    <span className="pill">{NOTE_CATEGORY_LABELS[n.category]}</span>
                  </div>
                  <div className="care-meta mono">
                    <span>{formatShortDate(n.date)}</span>
                    {n.clinicOrSource && <span>· {n.clinicOrSource}</span>}
                  </div>
                </div>

                <button
                  type="button"
                  className="icon-btn danger"
                  aria-label={`Delete note ${n.title}`}
                  onClick={() => onDeleteNote(n.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <p className="note-body">{n.body}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
