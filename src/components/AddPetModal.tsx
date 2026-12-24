import { useState } from 'react';
import type { FormEvent } from 'react';
import type { PetProfile, PetSpecies, WeightUnit } from '../lib/types';

interface AddPetModalProps {
  onClose: () => void;
  onAdd: (pet: PetProfile) => void;
}

export function AddPetModal({ onClose, onAdd }: AddPetModalProps) {
  const [name, setName] = useState('');
  const [species, setSpecies] = useState<PetSpecies>('cat');
  const [breed, setBreed] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [sex, setSex] = useState('');
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({
      id: `pet-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      species,
      breed: breed.trim(),
      birthDate,
      sex: sex.trim(),
      weightUnit,
      microchipId: '',
      allergies: '',
      vetClinic: '',
      vetPhone: '',
    });
    onClose();
  };

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Add pet"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet-panel">
        <div className="sheet-head">
          <button type="button" className="text-btn" onClick={onClose}>
            Cancel
          </button>
          <h2 className="sheet-title">Add Pet</h2>
          <span style={{ width: 52 }} />
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-2col">
            <div className="field">
              <label className="field-label" htmlFor="new-pet-name">
                Name
              </label>
              <input
                id="new-pet-name"
                type="text"
                className="field-input"
                required
                autoFocus
                placeholder="Luna"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="new-pet-species">
                Species
              </label>
              <select
                id="new-pet-species"
                className="field-select"
                value={species}
                onChange={(e) => setSpecies(e.target.value as PetSpecies)}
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
              <label className="field-label" htmlFor="new-pet-breed">
                Breed
              </label>
              <input
                id="new-pet-breed"
                type="text"
                className="field-input"
                placeholder="Optional"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="new-pet-dob">
                Birthdate
              </label>
              <input
                id="new-pet-dob"
                type="date"
                className="field-input tabular"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-2col">
            <div className="field">
              <label className="field-label" htmlFor="new-pet-sex">
                Sex
              </label>
              <input
                id="new-pet-sex"
                type="text"
                className="field-input"
                placeholder="Optional"
                value={sex}
                onChange={(e) => setSex(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="new-pet-unit">
                Weight unit
              </label>
              <select
                id="new-pet-unit"
                className="field-select"
                value={weightUnit}
                onChange={(e) => setWeightUnit(e.target.value as WeightUnit)}
              >
                <option value="kg">kg</option>
                <option value="lb">lb</option>
              </select>
            </div>
          </div>

          <button type="submit" className="primary-btn" style={{ marginTop: 4 }}>
            Add Pet
          </button>
        </form>
      </div>
    </div>
  );
}
