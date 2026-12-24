import {
  Camera,
  Check,
  Copy,
  Download,
  Phone,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  CARE_CATEGORY_LABELS,
  computePetAge,
  computeWeightStats,
  formatShortDate,
  formatVetSummaryText,
  getCareStatus,
  sortCareItems,
  toIsoDate,
  validateAndParseBackup,
} from '../lib/careLogic';
import { compressAvatarFile, downloadJsonFile } from '../lib/storage';
import type {
  CareItem,
  PawlogData,
  PetNote,
  PetProfile,
  PetSpecies,
  WeightEntry,
  WeightUnit,
} from '../lib/types';

interface ProfileViewProps {
  data: PawlogData;
  pet: PetProfile;
  careItems: CareItem[];
  weightEntries: WeightEntry[];
  notes: PetNote[];
  canDeletePet: boolean;
  onUpdatePet: (pet: PetProfile) => void;
  onDeletePet: (petId: string) => void;
  onImportData: (next: PawlogData) => void;
  onResetStarter: () => void;
}

export function ProfileView({
  data,
  pet,
  careItems,
  weightEntries,
  notes,
  canDeletePet,
  onUpdatePet,
  onDeletePet,
  onImportData,
  onResetStarter,
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<PetProfile>(pet);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const today = toIsoDate();
  const wStats = computeWeightStats(weightEntries);
  const sortedCare = sortCareItems(careItems, today);

  const startEdit = () => {
    setDraft(pet);
    setEditing(true);
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    onUpdatePet({ ...draft, name: draft.name.trim() });
    setEditing(false);
    setFeedback({ kind: 'ok', text: `Updated ${draft.name.trim()}'s profile.` });
  };

  const handleAvatarUpload = async (file: File) => {
    try {
      const dataUrl = await compressAvatarFile(file);
      onUpdatePet({ ...pet, avatarDataUrl: dataUrl });
      setDraft((prev) => ({ ...prev, avatarDataUrl: dataUrl }));
      setFeedback({ kind: 'ok', text: 'Updated pet photo locally.' });
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to load photo.',
      });
    }
  };

  const handleCopySummary = async () => {
    const text = formatVetSummaryText(pet, careItems, weightEntries, notes, today);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setFeedback({ kind: 'error', text: 'Clipboard unavailable in this browser context.' });
    }
  };

  const handleExportBackup = () => {
    downloadJsonFile(data, `pawlog_backup_${today}.json`);
    setFeedback({ kind: 'ok', text: `Exported pawlog_backup_${today}.json.` });
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = validateAndParseBackup(text);
      onImportData(parsed);
      setFeedback({
        kind: 'ok',
        text: `Imported ${parsed.pets.length} ${parsed.pets.length === 1 ? 'pet' : 'pets'} from backup.`,
      });
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Backup import failed.',
      });
    }
  };

  return (
    <div>
      <header className="view-header no-print">
        <div>
          <h1 className="view-title">{pet.name}&apos;s Profile &amp; Vet Sheet</h1>
          <p className="view-sub">
            Shareable medical summary for clinics or sitters, plus offline JSON backup.
          </p>
        </div>

        <div className="action-row">
          <button type="button" className="btn" onClick={handleCopySummary}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? 'Copied text' : 'Copy vet summary'}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={15} />
            Print / PDF
          </button>
        </div>
      </header>

      {feedback && (
        <div className={`toast no-print${feedback.kind === 'error' ? ' error' : ''}`}>
          <span>{feedback.text}</span>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setFeedback(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Vet Summary Sheet (Prints cleanly) */}
      <section className="summary-sheet" style={{ marginBottom: 16 }}>
        <div className="profile-hero">
          <div className="profile-avatar-lg">
            {pet.avatarDataUrl ? (
              <img src={pet.avatarDataUrl} alt={pet.name} />
            ) : (
              pet.name.slice(0, 1).toUpperCase()
            )}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{pet.name}</h2>
            <p style={{ margin: '2px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
              {pet.species.charAt(0).toUpperCase() + pet.species.slice(1)}
              {pet.breed ? ` · ${pet.breed}` : ''}
              {pet.sex ? ` · ${pet.sex}` : ''}
            </p>
            <div className="action-row no-print" style={{ marginTop: 8 }}>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleAvatarUpload(f);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => avatarInputRef.current?.click()}
              >
                <Camera size={13} />
                Photo
              </button>
              <button type="button" className="btn btn-sm" onClick={startEdit}>
                Edit profile
              </button>
              {pet.vetPhone && (
                <a className="btn btn-sm btn-soft" href={`tel:${pet.vetPhone.replace(/\s+/g, '')}`}>
                  <Phone size={13} />
                  Call vet
                </a>
              )}
            </div>
          </div>
        </div>

        <table className="kv-table">
          <tbody>
            <tr>
              <th>Age / DOB</th>
              <td className="mono">
                {computePetAge(pet.birthDate, today)}
                {pet.birthDate ? ` (${formatShortDate(pet.birthDate)})` : ''}
              </td>
            </tr>
            <tr>
              <th>Latest Weight</th>
              <td className="mono">
                {wStats.latest
                  ? `${wStats.latest.weight} ${pet.weightUnit} on ${formatShortDate(wStats.latest.date)}`
                  : 'Not recorded'}
              </td>
            </tr>
            <tr>
              <th>Microchip ID</th>
              <td className="mono">{pet.microchipId || '—'}</td>
            </tr>
            <tr>
              <th>Allergies</th>
              <td>{pet.allergies || 'None reported'}</td>
            </tr>
            <tr>
              <th>Vet Clinic</th>
              <td>
                {pet.vetClinic || '—'}
                {pet.vetPhone ? ` · ${pet.vetPhone}` : ''}
              </td>
            </tr>
          </tbody>
        </table>

        {sortedCare.length > 0 && (
          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
            <strong style={{ display: 'block', fontSize: 13, marginBottom: 8 }}>
              Active Prevention &amp; Care Summary
            </strong>
            <table className="kv-table">
              <tbody>
                {sortedCare.map((item) => {
                  const status = getCareStatus(item.dueDate, today);
                  return (
                    <tr key={item.id}>
                      <th>{CARE_CATEGORY_LABELS[item.category]}</th>
                      <td>
                        <strong>{item.title}</strong> — Next{' '}
                        <span className="mono">{formatShortDate(item.dueDate)}</span> ({status.label})
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing && (
        <form className="card no-print" style={{ marginBottom: 16 }} onSubmit={handleSaveProfile}>
          <strong style={{ display: 'block', fontSize: 14, marginBottom: 12 }}>
            Edit {pet.name}&apos;s Details
          </strong>

          <div className="form-grid">
            <div className="field">
              <label className="field-label" htmlFor="p-name">
                Name
              </label>
              <input
                id="p-name"
                type="text"
                className="input"
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="p-species">
                Species
              </label>
              <select
                id="p-species"
                className="select"
                value={draft.species}
                onChange={(e) => setDraft({ ...draft, species: e.target.value as PetSpecies })}
              >
                <option value="cat">Cat</option>
                <option value="dog">Dog</option>
                <option value="rabbit">Rabbit</option>
                <option value="bird">Bird</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="p-breed">
                Breed
              </label>
              <input
                id="p-breed"
                type="text"
                className="input"
                value={draft.breed}
                onChange={(e) => setDraft({ ...draft, breed: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="p-dob">
                Date of birth
              </label>
              <input
                id="p-dob"
                type="date"
                className="input mono"
                value={draft.birthDate}
                onChange={(e) => setDraft({ ...draft, birthDate: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="p-sex">
                Sex / Spay-Neuter
              </label>
              <input
                id="p-sex"
                type="text"
                className="input"
                placeholder="e.g. Female · Spayed"
                value={draft.sex}
                onChange={(e) => setDraft({ ...draft, sex: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="p-unit">
                Weight unit
              </label>
              <select
                id="p-unit"
                className="select"
                value={draft.weightUnit}
                onChange={(e) => setDraft({ ...draft, weightUnit: e.target.value as WeightUnit })}
              >
                <option value="kg">Kilograms (kg)</option>
                <option value="lb">Pounds (lb)</option>
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="p-tmin">
                Target min ({draft.weightUnit})
              </label>
              <input
                id="p-tmin"
                type="number"
                step="0.1"
                className="input mono"
                value={draft.targetMinWeight ?? ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    targetMinWeight: e.target.value ? Number.parseFloat(e.target.value) : undefined,
                  })
                }
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="p-tmax">
                Target max ({draft.weightUnit})
              </label>
              <input
                id="p-tmax"
                type="number"
                step="0.1"
                className="input mono"
                value={draft.targetMaxWeight ?? ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    targetMaxWeight: e.target.value ? Number.parseFloat(e.target.value) : undefined,
                  })
                }
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="p-chip">
                Microchip ID
              </label>
              <input
                id="p-chip"
                type="text"
                className="input mono"
                value={draft.microchipId}
                onChange={(e) => setDraft({ ...draft, microchipId: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="p-vet">
                Vet clinic
              </label>
              <input
                id="p-vet"
                type="text"
                className="input"
                value={draft.vetClinic}
                onChange={(e) => setDraft({ ...draft, vetClinic: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="p-phone">
                Vet phone
              </label>
              <input
                id="p-phone"
                type="tel"
                className="input mono"
                value={draft.vetPhone}
                onChange={(e) => setDraft({ ...draft, vetPhone: e.target.value })}
              />
            </div>

            <div className="field full">
              <label className="field-label" htmlFor="p-allergy">
                Allergies / Sensitivities
              </label>
              <input
                id="p-allergy"
                type="text"
                className="input"
                value={draft.allergies}
                onChange={(e) => setDraft({ ...draft, allergies: e.target.value })}
              />
            </div>
          </div>

          <div className="action-row" style={{ marginTop: 14, justifyContent: 'space-between' }}>
            {canDeletePet ? (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  onDeletePet(pet.id);
                  setEditing(false);
                }}
              >
                <Trash2 size={14} />
                Remove {pet.name}
              </button>
            ) : (
              <span />
            )}

            <div className="action-row">
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save changes
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Offline Backup & Portability */}
      <section className="card no-print">
        <strong style={{ display: 'block', fontSize: 14, marginBottom: 4 }}>
          Offline Data &amp; Backup
        </strong>
        <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--text-secondary)' }}>
          All records stay stored locally on this device. Export a JSON backup anytime to move between phones.
        </p>

        <input
          ref={importInputRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleImportFile(f);
            e.target.value = '';
          }}
        />

        <div className="action-row">
          <button type="button" className="btn" onClick={handleExportBackup}>
            <Download size={15} />
            Export JSON
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => importInputRef.current?.click()}
          >
            <Upload size={15} />
            Import JSON
          </button>
          <button type="button" className="btn btn-ghost" onClick={onResetStarter}>
            <RotateCcw size={15} />
            Restore sample pets
          </button>
        </div>
      </section>
    </div>
  );
}
