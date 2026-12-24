import { addDaysIso, toIsoDate } from './careLogic';
import type { PawlogData } from './types';

const STORAGE_KEY = 'pawlog-data-v1';

export function createStarterData(todayIso: string = toIsoDate()): PawlogData {
  const mochiId = 'pet-mochi';
  const biscuitId = 'pet-biscuit';

  return {
    version: 1,
    activePetId: mochiId,
    pets: [
      {
        id: mochiId,
        name: 'Mochi',
        species: 'cat',
        breed: 'Domestic Shorthair',
        birthDate: '2024-04-12',
        sex: 'Female · Spayed',
        weightUnit: 'kg',
        targetMinWeight: 3.8,
        targetMaxWeight: 4.6,
        microchipId: '985-112-004819204',
        allergies: 'Chicken-byproduct treats (mild skin itch)',
        vetClinic: 'Greenleaf Animal Clinic',
        vetPhone: '+63 917 555 0142',
      },
      {
        id: biscuitId,
        name: 'Biscuit',
        species: 'dog',
        breed: 'Aspin / Mixed Terrier',
        birthDate: '2023-08-20',
        sex: 'Male · Neutered',
        weightUnit: 'kg',
        targetMinWeight: 10.5,
        targetMaxWeight: 12.5,
        microchipId: '985-112-009234118',
        allergies: 'None reported',
        vetClinic: 'Greenleaf Animal Clinic',
        vetPhone: '+63 917 555 0142',
      },
    ],
    careItems: [
      {
        id: 'care-1',
        petId: mochiId,
        title: 'Flea & Tick Topical',
        category: 'flea_tick',
        intervalDays: 30,
        dueDate: addDaysIso(todayIso, -2),
        lastDoneDate: addDaysIso(todayIso, -32),
        dosageOrNote: 'Selamectin spot-on (2.6–7.5 kg tube). Apply between shoulder blades.',
        history: [
          { date: addDaysIso(todayIso, -32), note: 'No irritation after application' },
          { date: addDaysIso(todayIso, -62) },
        ],
      },
      {
        id: 'care-2',
        petId: mochiId,
        title: 'Nail Trim & Ear Check',
        category: 'grooming',
        intervalDays: 21,
        dueDate: addDaysIso(todayIso, 3),
        lastDoneDate: addDaysIso(todayIso, -18),
        dosageOrNote: 'Front claws only; reward with freeze-dried fish.',
        history: [{ date: addDaysIso(todayIso, -18) }],
      },
      {
        id: 'care-3',
        petId: mochiId,
        title: 'Broad-Spectrum Dewormer',
        category: 'deworming',
        intervalDays: 90,
        dueDate: addDaysIso(todayIso, 24),
        lastDoneDate: addDaysIso(todayIso, -66),
        dosageOrNote: '1 tablet per 4 kg body weight with evening meal.',
        history: [{ date: addDaysIso(todayIso, -66), note: 'Given with wet food' }],
      },
      {
        id: 'care-4',
        petId: mochiId,
        title: '4-in-1 FVRCP + Rabies Booster',
        category: 'vaccine',
        intervalDays: 365,
        dueDate: addDaysIso(todayIso, 112),
        lastDoneDate: addDaysIso(todayIso, -253),
        dosageOrNote: 'Annual booster at Greenleaf Animal Clinic.',
        history: [{ date: addDaysIso(todayIso, -253), note: 'Dr. Rivera — left rear leg' }],
      },
      {
        id: 'care-5',
        petId: biscuitId,
        title: 'Heartworm & Flea Chewable',
        category: 'flea_tick',
        intervalDays: 30,
        dueDate: addDaysIso(todayIso, 1),
        lastDoneDate: addDaysIso(todayIso, -29),
        dosageOrNote: '10–25 kg chewable tablet with breakfast.',
        history: [{ date: addDaysIso(todayIso, -29) }],
      },
      {
        id: 'care-6',
        petId: biscuitId,
        title: '5-in-1 + Anti-Rabies Annual',
        category: 'vaccine',
        intervalDays: 365,
        dueDate: addDaysIso(todayIso, 48),
        lastDoneDate: addDaysIso(todayIso, -317),
        dosageOrNote: 'Bring clinic vaccination card.',
        history: [{ date: addDaysIso(todayIso, -317) }],
      },
    ],
    weightEntries: [
      { id: 'w-1', petId: mochiId, date: addDaysIso(todayIso, -150), weight: 3.85, note: 'Annual checkup' },
      { id: 'w-2', petId: mochiId, date: addDaysIso(todayIso, -115), weight: 4.02, note: 'Switched to salmon kibble' },
      { id: 'w-3', petId: mochiId, date: addDaysIso(todayIso, -75), weight: 4.18, note: 'Home scale weigh-in' },
      { id: 'w-4', petId: mochiId, date: addDaysIso(todayIso, -40), weight: 4.25, note: 'Steady appetite' },
      { id: 'w-5', petId: mochiId, date: addDaysIso(todayIso, -8), weight: 4.2, note: 'Healthy coat & energy' },
      { id: 'w-6', petId: biscuitId, date: addDaysIso(todayIso, -90), weight: 11.4, note: 'Clinic scale' },
      { id: 'w-7', petId: biscuitId, date: addDaysIso(todayIso, -45), weight: 11.7, note: 'More evening walks' },
      { id: 'w-8', petId: biscuitId, date: addDaysIso(todayIso, -10), weight: 11.6, note: 'Target weight maintained' },
    ],
    notes: [
      {
        id: 'n-1',
        petId: mochiId,
        date: addDaysIso(todayIso, -32),
        category: 'symptom',
        title: 'Mild scratching around ears',
        clinicOrSource: 'Home observation',
        body: 'Noticed scratching behind right ear; checked coat for flea dirt and applied monthly topical early. Scratching stopped within 48 hours.',
      },
      {
        id: 'n-2',
        petId: mochiId,
        date: addDaysIso(todayIso, -115),
        category: 'diet',
        title: 'Switched to salmon & rice formula',
        clinicOrSource: 'Dr. Rivera recommendation',
        body: 'Moved away from poultry-based dry food. 60 g/day split into two meals plus one wet pouch in the evening.',
      },
      {
        id: 'n-3',
        petId: mochiId,
        date: addDaysIso(todayIso, -150),
        category: 'vet_visit',
        title: 'Annual wellness exam',
        clinicOrSource: 'Greenleaf Animal Clinic',
        body: 'Teeth clean, heart and lungs clear, coat healthy. Recommended keeping weight between 3.8 and 4.6 kg.',
      },
      {
        id: 'n-4',
        petId: biscuitId,
        date: addDaysIso(todayIso, -45),
        category: 'vet_visit',
        title: 'Routine dental & ear check',
        clinicOrSource: 'Greenleaf Animal Clinic',
        body: 'Mild tartar on back molars; started enzymatic dental chews 3x per week.',
      },
    ],
  };
}

export function loadPawlogData(): PawlogData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createStarterData();
    const parsed = JSON.parse(raw) as PawlogData;
    if (!parsed || !Array.isArray(parsed.pets) || parsed.pets.length === 0) {
      return createStarterData();
    }
    return parsed;
  } catch {
    return createStarterData();
  }
}

export function savePawlogData(data: PawlogData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function compressAvatarFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const size = 240;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas unavailable');

        const minEdge = Math.min(img.naturalWidth, img.naturalHeight);
        const sx = (img.naturalWidth - minEdge) / 2;
        const sy = (img.naturalHeight - minEdge) / 2;
        ctx.drawImage(img, sx, sy, minEdge, minEdge, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read image file.'));
    };
    img.src = objectUrl;
  });
}

export function downloadJsonFile(data: PawlogData, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
