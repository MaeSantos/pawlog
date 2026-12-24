import type {
  CareCategory,
  CareItem,
  NoteCategory,
  PawlogData,
  PetNote,
  PetProfile,
  WeightEntry,
} from './types';

export const CARE_CATEGORY_LABELS: Record<CareCategory, string> = {
  flea_tick: 'Flea & Tick',
  deworming: 'Deworming',
  vaccine: 'Vaccine',
  medication: 'Medication',
  grooming: 'Grooming',
};

export const NOTE_CATEGORY_LABELS: Record<NoteCategory, string> = {
  vet_visit: 'Vet Visit',
  symptom: 'Symptom',
  medication: 'Medication',
  diet: 'Diet',
  general: 'General',
};

export interface CareTemplate {
  title: string;
  category: CareCategory;
  intervalDays: number;
  dosageOrNote: string;
}

export const QUICK_CARE_TEMPLATES: CareTemplate[] = [
  {
    title: 'Flea & Tick Topical',
    category: 'flea_tick',
    intervalDays: 30,
    dosageOrNote: 'Apply to base of neck; avoid bathing for 48h.',
  },
  {
    title: 'Broad-Spectrum Dewormer',
    category: 'deworming',
    intervalDays: 90,
    dosageOrNote: 'Check current weight before dosing.',
  },
  {
    title: 'Annual Core Vaccine',
    category: 'vaccine',
    intervalDays: 365,
    dosageOrNote: 'Bring vaccination booklet to clinic.',
  },
  {
    title: 'Heartworm Preventive',
    category: 'medication',
    intervalDays: 30,
    dosageOrNote: 'Give with meal on the same day each month.',
  },
  {
    title: 'Nail Trim & Ear Check',
    category: 'grooming',
    intervalDays: 21,
    dosageOrNote: 'Trim tips only; inspect ears for wax or redness.',
  },
];

export function toIsoDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoUtcMs(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map((n) => Number.parseInt(n, 10));
  if (!y || !m || !d) return Number.NaN;
  return Date.UTC(y, m - 1, d);
}

export function addDaysIso(isoDate: string, days: number): string {
  const ms = parseIsoUtcMs(isoDate);
  if (Number.isNaN(ms)) return isoDate;
  const next = new Date(ms + days * 86_400_000);
  const y = next.getUTCFullYear();
  const m = String(next.getUTCMonth() + 1).padStart(2, '0');
  const d = String(next.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysUntil(dueDateIso: string, todayIso: string = toIsoDate()): number {
  const dueMs = parseIsoUtcMs(dueDateIso);
  const todayMs = parseIsoUtcMs(todayIso);
  if (Number.isNaN(dueMs) || Number.isNaN(todayMs)) return 0;
  return Math.round((dueMs - todayMs) / 86_400_000);
}

export type CareUrgency = 'overdue' | 'due_soon' | 'upcoming';

export interface CareStatusMeta {
  urgency: CareUrgency;
  deltaDays: number;
  label: string;
}

export function getCareStatus(
  dueDateIso: string,
  todayIso: string = toIsoDate(),
): CareStatusMeta {
  const delta = daysUntil(dueDateIso, todayIso);
  if (delta < 0) {
    return {
      urgency: 'overdue',
      deltaDays: delta,
      label: `Overdue ${Math.abs(delta)}d`,
    };
  }
  if (delta === 0) {
    return { urgency: 'due_soon', deltaDays: 0, label: 'Due today' };
  }
  if (delta === 1) {
    return { urgency: 'due_soon', deltaDays: 1, label: 'Due tomorrow' };
  }
  if (delta <= 7) {
    return { urgency: 'due_soon', deltaDays: delta, label: `In ${delta} days` };
  }
  return { urgency: 'upcoming', deltaDays: delta, label: `In ${delta} days` };
}

export function sortCareItems(
  items: CareItem[],
  todayIso: string = toIsoDate(),
): CareItem[] {
  return [...items].sort((a, b) => {
    const da = daysUntil(a.dueDate, todayIso);
    const db = daysUntil(b.dueDate, todayIso);
    if (da !== db) return da - db;
    return a.title.localeCompare(b.title);
  });
}

export function markCareDone(
  item: CareItem,
  doneDateIso: string = toIsoDate(),
  completionNote?: string,
): CareItem {
  const nextDue =
    item.intervalDays > 0 ? addDaysIso(doneDateIso, item.intervalDays) : doneDateIso;
  const entry = completionNote?.trim()
    ? { date: doneDateIso, note: completionNote.trim() }
    : { date: doneDateIso };
  return {
    ...item,
    lastDoneDate: doneDateIso,
    dueDate: nextDue,
    history: [entry, ...item.history],
  };
}

export function computePetAge(
  birthDateIso: string,
  todayIso: string = toIsoDate(),
): string {
  if (!birthDateIso) return 'Age unknown';
  const [by, bm, bd] = birthDateIso.split('-').map((n) => Number.parseInt(n, 10));
  const [ty, tm, td] = todayIso.split('-').map((n) => Number.parseInt(n, 10));
  if (!by || !bm || !bd || !ty || !tm || !td) return 'Age unknown';

  let months = (ty - by) * 12 + (tm - bm);
  if (td < bd) months -= 1;
  if (months < 0) return 'Newborn';
  if (months < 12) return `${months} ${months === 1 ? 'month' : 'months'}`;

  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  if (remMonths === 0) return `${years} ${years === 1 ? 'year' : 'years'}`;
  return `${years}y ${remMonths}m`;
}

export interface WeightStats {
  sorted: WeightEntry[];
  latest: WeightEntry | null;
  previous: WeightEntry | null;
  delta: number | null;
  min: number | null;
  max: number | null;
}

export function computeWeightStats(entries: WeightEntry[]): WeightStats {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length === 0) {
    return { sorted, latest: null, previous: null, delta: null, min: null, max: null };
  }
  const latest = sorted[sorted.length - 1];
  const previous = sorted.length >= 2 ? sorted[sorted.length - 2] : null;
  const delta =
    previous !== null ? Math.round((latest.weight - previous.weight) * 100) / 100 : null;
  const values = sorted.map((e) => e.weight);
  return {
    sorted,
    latest,
    previous,
    delta,
    min: Math.min(...values),
    max: Math.max(...values),
  };
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-').map((n) => Number.parseInt(n, 10));
  if (!y || !m || !d) return isoDate;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[m - 1] ?? m} ${d}, ${y}`;
}

export function formatVetSummaryText(
  pet: PetProfile,
  careItems: CareItem[],
  weights: WeightEntry[],
  notes: PetNote[],
  todayIso: string = toIsoDate(),
): string {
  const wStats = computeWeightStats(weights);
  const sortedCare = sortCareItems(careItems, todayIso);
  const sortedNotes = [...notes].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  const lines: string[] = [
    `PET HEALTH SUMMARY — ${pet.name.toUpperCase()}`,
    `Generated: ${formatShortDate(todayIso)}`,
    '',
    `Species / Breed: ${pet.species.charAt(0).toUpperCase() + pet.species.slice(1)}${pet.breed ? ` (${pet.breed})` : ''}`,
    `Age: ${computePetAge(pet.birthDate, todayIso)}${pet.sex ? ` · ${pet.sex}` : ''}`,
    `Latest Weight: ${wStats.latest ? `${wStats.latest.weight} ${pet.weightUnit} (${formatShortDate(wStats.latest.date)})` : 'Not recorded'}`,
    `Microchip ID: ${pet.microchipId || 'None listed'}`,
    `Allergies / Sensitivities: ${pet.allergies || 'None reported'}`,
    `Primary Vet: ${pet.vetClinic || 'Not listed'}${pet.vetPhone ? ` (${pet.vetPhone})` : ''}`,
    '',
    'CARE & PREVENTION SCHEDULE',
  ];

  if (sortedCare.length === 0) {
    lines.push('- No active schedule items');
  } else {
    for (const item of sortedCare) {
      const status = getCareStatus(item.dueDate, todayIso);
      const lastStr = item.lastDoneDate ? ` | Last: ${formatShortDate(item.lastDoneDate)}` : '';
      lines.push(
        `- ${item.title} (${CARE_CATEGORY_LABELS[item.category]}): Next ${formatShortDate(item.dueDate)} [${status.label}]${lastStr}`,
      );
    }
  }

  lines.push('', 'RECENT VET & HEALTH NOTES');
  if (sortedNotes.length === 0) {
    lines.push('- No recorded notes');
  } else {
    for (const n of sortedNotes) {
      lines.push(
        `- ${formatShortDate(n.date)} [${NOTE_CATEGORY_LABELS[n.category]}] ${n.title}: ${n.body}`,
      );
    }
  }

  return lines.join('\n');
}

export function validateAndParseBackup(rawJson: string): PawlogData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Backup file is not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Backup file has an invalid structure.');
  }

  const obj = parsed as Record<string, unknown>;
  if (
    !Array.isArray(obj.pets) ||
    !Array.isArray(obj.careItems) ||
    !Array.isArray(obj.weightEntries) ||
    !Array.isArray(obj.notes)
  ) {
    throw new Error('Backup JSON is missing required Pawlog collections.');
  }

  if (obj.pets.length === 0) {
    throw new Error('Backup contains no pet profiles.');
  }

  const firstPet = obj.pets[0] as Record<string, unknown>;
  if (!firstPet || typeof firstPet.id !== 'string' || typeof firstPet.name !== 'string') {
    throw new Error('Backup pet profiles are malformed.');
  }

  const activePetId =
    typeof obj.activePetId === 'string' &&
    obj.pets.some((p) => (p as Record<string, unknown>)?.id === obj.activePetId)
      ? obj.activePetId
      : firstPet.id;

  return {
    version: 1,
    activePetId,
    pets: obj.pets as PetProfile[],
    careItems: obj.careItems as CareItem[],
    weightEntries: obj.weightEntries as WeightEntry[],
    notes: obj.notes as PetNote[],
  };
}
