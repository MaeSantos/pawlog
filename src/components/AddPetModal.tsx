import { X } from 'lucide-react';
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
  const [vetClinic, setVetClinic] = useState('');
  const [vetPhone, setVetPhone] = useState('');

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
      vetClinic: vetClinic.trim(),
      vetPhone: vetPhone.trim(),
    });
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Add pet profile"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-sheet">
        <div className="modal-header">
          <h2 className="modal-title">Add Pet Profile</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="field">
              <label className="field-label" htmlFor="new-pet-name">
                Pet name
              </label>
              <input
                id="new-pet-name"
                type="text"
                className="input"
                required
                autoFocus
                placeholder="e.g. Luna"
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
                className="select"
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

            <div className="field">
              <label className="field-label" htmlFor="new-pet-breed">
                Breed (optional)
              </label>
              <input
                id="new-pet-breed"
                type="text"
                className="input"
                placeholder="e.g. Domestic Shorthair"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="new-pet-dob">
                Date of birth (optional)
              </label>
              <input
                id="new-pet-dob"
                type="date"
                className="input mono"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="new-pet-sex">
                Sex / Spay-Neuter
              </label>
              <input
                id="new-pet-sex"
                type="text"
                className="input"
                placeholder="e.g. Male · Neutered"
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
                className="select"
                value={weightUnit}
                onChange={(e) => setWeightUnit(e.target.value as WeightUnit)}
              >
                <option value="kg">Kilograms (kg)</option>
                <option value="lb">Pounds (lb)</option>
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="new-pet-vet">
                Vet clinic (optional)
              </label>
              <input
                id="new-pet-vet"
                type="text"
                className="input"
                value={vetClinic}
                onChange={(e) => setVetClinic(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="new-pet-phone">
                Vet phone (optional)
              </label>
              <input
                id="new-pet-phone"
                type="tel"
                className="input mono"
                value={vetPhone}
                onChange={(e) => setVetPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="action-row" style={{ marginTop: 16, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Add pet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
