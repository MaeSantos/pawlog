import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  computePetAge,
  computeWeightStats,
  formatShortDate,
  formatVetSummaryText,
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
  const [notice, setNotice] = useState<string | null>(null);

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const today = toIsoDate();
  const wStats = computeWeightStats(weightEntries);

  const showNotice = (text: string) => {
    setNotice(text);
    setTimeout(() => setNotice((prev) => (prev === text ? null : prev)), 2600);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    onUpdatePet({ ...draft, name: draft.name.trim() });
    setEditing(false);
    showNotice('Saved profile.');
  };

  const handleAvatar = async (file: File) => {
    try {
      const dataUrl = await compressAvatarFile(file);
      onUpdatePet({ ...pet, avatarDataUrl: dataUrl });
      showNotice('Photo updated.');
    } catch {
      showNotice('Could not read image.');
    }
  };

  const handleCopySummary = async () => {
    const text = formatVetSummaryText(pet, careItems, weightEntries, notes, today);
    try {
      await navigator.clipboard.writeText(text);
      showNotice('Copied vet summary.');
    } catch {
      showNotice('Clipboard unavailable.');
    }
  };

  const handleExport = () => {
    downloadJsonFile(data, `pawlog_backup_${today}.json`);
    showNotice(`Saved pawlog_backup_${today}.json`);
  };

  const handleImport = async (file: File) => {
    try {
      const parsed = validateAndParseBackup(await file.text());
      onImportData(parsed);
      showNotice(`Imported ${parsed.pets.length} ${parsed.pets.length === 1 ? 'pet' : 'pets'}.`);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Invalid backup file.');
    }
  };

  return (
    <div>
      {notice && (
        <div className="undo-bar no-print" role="status">
          <span>{notice}</span>
        </div>
      )}

      <div className="profile-center">
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleAvatar(f);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          className="avatar-circle"
          title="Change photo"
          aria-label="Change pet photo"
          onClick={() => avatarInputRef.current?.click()}
        >
          {pet.avatarDataUrl ? (
            <img src={pet.avatarDataUrl} alt={pet.name} />
          ) : (
            pet.name.slice(0, 1).toUpperCase()
          )}
        </button>

        <h1 className="profile-name">{pet.name}</h1>
        <p className="profile-meta">
          {pet.breed || pet.species.charAt(0).toUpperCase() + pet.species.slice(1)}
          {pet.sex ? ` · ${pet.sex}` : ''}
        </p>
        <button
          type="button"
          className="text-btn no-print"
          style={{ fontSize: 14, marginTop: 4 }}
          onClick={() => {
            setDraft(pet);
            setEditing(true);
          }}
        >
          Edit
        </button>
      </div>

      <h2 className="section-label">Details</h2>
      <div className="list-group">
        <div className="kv-row">
          <span className="kv-label">Age</span>
          <span className="kv-val tabular">
            {computePetAge(pet.birthDate, today)}
            {pet.birthDate ? ` (${formatShortDate(pet.birthDate)})` : ''}
          </span>
        </div>
        <div className="kv-row">
          <span className="kv-label">Weight</span>
          <span className="kv-val tabular">
            {wStats.latest ? `${wStats.latest.weight} ${pet.weightUnit}` : '—'}
          </span>
        </div>
        <div className="kv-row">
          <span className="kv-label">Microchip</span>
          <span className="kv-val tabular">{pet.microchipId || '—'}</span>
        </div>
        <div className="kv-row">
          <span className="kv-label">Allergies</span>
          <span className="kv-val">{pet.allergies || 'None'}</span>
        </div>
        <div className="kv-row">
          <span className="kv-label">Vet Clinic</span>
          <span className="kv-val">{pet.vetClinic || '—'}</span>
        </div>
        {pet.vetPhone && (
          <div className="kv-row">
            <span className="kv-label">Vet Phone</span>
            <span className="kv-val tabular">
              <a href={`tel:${pet.vetPhone.replace(/\s+/g, '')}`}>{pet.vetPhone}</a>
            </span>
          </div>
        )}
      </div>

      <h2 className="section-label no-print">Vet Summary</h2>
      <div className="list-group no-print">
        <button type="button" className="list-row list-row-btn" onClick={handleCopySummary}>
          <span>Copy Summary Text</span>
        </button>
        <button type="button" className="list-row list-row-btn" onClick={() => window.print()}>
          <span>Print or Save PDF</span>
        </button>
      </div>

      <h2 className="section-label no-print">Backup</h2>
      <div className="list-group no-print">
        <input
          ref={importInputRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleImport(f);
            e.target.value = '';
          }}
        />
        <button type="button" className="list-row list-row-btn" onClick={handleExport}>
          <span>Export JSON Backup</span>
        </button>
        <button
          type="button"
          className="list-row list-row-btn"
          onClick={() => importInputRef.current?.click()}
        >
          <span>Import JSON Backup</span>
        </button>
        <button
          type="button"
          className="list-row list-row-btn neutral"
          onClick={() => {
            onResetStarter();
            showNotice('Restored sample pets.');
          }}
        >
          <span>Reset Sample Data</span>
        </button>
      </div>

      {editing && (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Edit pet profile"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditing(false);
          }}
        >
          <div className="sheet-panel">
            <div className="sheet-head">
              <button type="button" className="text-btn" onClick={() => setEditing(false)}>
                Cancel
              </button>
              <h2 className="sheet-title">Edit Profile</h2>
              <span style={{ width: 52 }} />
            </div>

            <form className="form-stack" onSubmit={handleSave}>
              <div className="form-2col">
                <div className="field">
                  <label className="field-label" htmlFor="p-name">
                    Name
                  </label>
                  <input
                    id="p-name"
                    type="text"
                    className="field-input"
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
                    className="field-select"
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
              </div>

              <div className="form-2col">
                <div className="field">
                  <label className="field-label" htmlFor="p-breed">
                    Breed
                  </label>
                  <input
                    id="p-breed"
                    type="text"
                    className="field-input"
                    value={draft.breed}
                    onChange={(e) => setDraft({ ...draft, breed: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="p-dob">
                    Birthdate
                  </label>
                  <input
                    id="p-dob"
                    type="date"
                    className="field-input tabular"
                    value={draft.birthDate}
                    onChange={(e) => setDraft({ ...draft, birthDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-2col">
                <div className="field">
                  <label className="field-label" htmlFor="p-sex">
                    Sex
                  </label>
                  <input
                    id="p-sex"
                    type="text"
                    className="field-input"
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
                    className="field-select"
                    value={draft.weightUnit}
                    onChange={(e) => setDraft({ ...draft, weightUnit: e.target.value as WeightUnit })}
                  >
                    <option value="kg">kg</option>
                    <option value="lb">lb</option>
                  </select>
                </div>
              </div>

              <div className="form-2col">
                <div className="field">
                  <label className="field-label" htmlFor="p-tmin">
                    Target min ({draft.weightUnit})
                  </label>
                  <input
                    id="p-tmin"
                    type="number"
                    step="0.1"
                    className="field-input tabular"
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
                    className="field-input tabular"
                    value={draft.targetMaxWeight ?? ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        targetMaxWeight: e.target.value ? Number.parseFloat(e.target.value) : undefined,
                      })
                    }
                  />
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="p-chip">
                  Microchip ID
                </label>
                <input
                  id="p-chip"
                  type="text"
                  className="field-input tabular"
                  value={draft.microchipId}
                  onChange={(e) => setDraft({ ...draft, microchipId: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="p-allergies">
                  Allergies
                </label>
                <input
                  id="p-allergies"
                  type="text"
                  className="field-input"
                  value={draft.allergies}
                  onChange={(e) => setDraft({ ...draft, allergies: e.target.value })}
                />
              </div>

              <div className="form-2col">
                <div className="field">
                  <label className="field-label" htmlFor="p-clinic">
                    Vet clinic
                  </label>
                  <input
                    id="p-clinic"
                    type="text"
                    className="field-input"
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
                    className="field-input tabular"
                    value={draft.vetPhone}
                    onChange={(e) => setDraft({ ...draft, vetPhone: e.target.value })}
                  />
                </div>
              </div>

              <button type="submit" className="primary-btn" style={{ marginTop: 4 }}>
                Save
              </button>

              {canDeletePet && (
                <button
                  type="button"
                  className="text-btn danger"
                  style={{ justifyContent: 'center', marginTop: 4 }}
                  onClick={() => {
                    onDeletePet(pet.id);
                    setEditing(false);
                  }}
                >
                  Delete {pet.name}
                </button>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
