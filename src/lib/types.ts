export type PetSpecies = 'cat' | 'dog' | 'rabbit' | 'bird' | 'other';

export type WeightUnit = 'kg' | 'lb';

export type CareCategory = 'flea_tick' | 'deworming' | 'vaccine' | 'medication' | 'grooming';

export type NoteCategory = 'vet_visit' | 'symptom' | 'medication' | 'diet' | 'general';

export interface PetProfile {
  id: string;
  name: string;
  species: PetSpecies;
  breed: string;
  birthDate: string; // YYYY-MM-DD or ''
  sex: string;
  weightUnit: WeightUnit;
  targetMinWeight?: number;
  targetMaxWeight?: number;
  microchipId: string;
  allergies: string;
  vetClinic: string;
  vetPhone: string;
  avatarDataUrl?: string;
}

export interface CareCompletion {
  date: string; // YYYY-MM-DD
  note?: string;
}

export interface CareItem {
  id: string;
  petId: string;
  title: string;
  category: CareCategory;
  intervalDays: number; // 0 = one-time item
  dueDate: string; // YYYY-MM-DD
  lastDoneDate: string; // YYYY-MM-DD or ''
  dosageOrNote: string;
  history: CareCompletion[];
}

export interface WeightEntry {
  id: string;
  petId: string;
  date: string; // YYYY-MM-DD
  weight: number;
  note: string;
}

export interface PetNote {
  id: string;
  petId: string;
  date: string; // YYYY-MM-DD
  category: NoteCategory;
  title: string;
  clinicOrSource: string;
  body: string;
}

export interface PawlogData {
  version: 1;
  activePetId: string;
  pets: PetProfile[];
  careItems: CareItem[];
  weightEntries: WeightEntry[];
  notes: PetNote[];
}
