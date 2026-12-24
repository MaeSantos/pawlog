import { describe, expect, it } from 'vitest';
import {
  addDaysIso,
  computePetAge,
  computeWeightStats,
  daysUntil,
  formatVetSummaryText,
  getCareStatus,
  markCareDone,
  sortCareItems,
  validateAndParseBackup,
} from '../src/lib/careLogic';
import { createStarterData } from '../src/lib/storage';
import type { CareItem } from '../src/lib/types';

describe('Date and care schedule calculations', () => {
  it('adds days safely across month and leap-year boundaries', () => {
    expect(addDaysIso('2026-01-30', 5)).toBe('2026-02-04');
    expect(addDaysIso('2024-02-28', 2)).toBe('2024-03-01');
    expect(daysUntil('2026-12-30', '2026-12-24')).toBe(6);
    expect(daysUntil('2026-12-20', '2026-12-24')).toBe(-4);
  });

  it('classifies overdue, due soon, and upcoming care items accurately', () => {
    const today = '2026-12-24';
    expect(getCareStatus('2026-12-21', today)).toEqual({
      urgency: 'overdue',
      deltaDays: -3,
      label: 'Overdue 3d',
    });
    expect(getCareStatus('2026-12-24', today).label).toBe('Due today');
    expect(getCareStatus('2026-12-25', today).label).toBe('Due tomorrow');
    expect(getCareStatus('2026-12-29', today).urgency).toBe('due_soon');
    expect(getCareStatus('2027-01-20', today).urgency).toBe('upcoming');
  });

  it('marks recurring care items done and advances due date by interval', () => {
    const item: CareItem = {
      id: 'c1',
      petId: 'p1',
      title: 'Flea Topical',
      category: 'flea_tick',
      intervalDays: 30,
      dueDate: '2026-12-20',
      lastDoneDate: '2026-11-20',
      dosageOrNote: '',
      history: [{ date: '2026-11-20' }],
    };

    const updated = markCareDone(item, '2026-12-24', 'Applied cleanly');
    expect(updated.lastDoneDate).toBe('2026-12-24');
    expect(updated.dueDate).toBe('2027-01-23');
    expect(updated.history).toHaveLength(2);
    expect(updated.history[0]).toEqual({ date: '2026-12-24', note: 'Applied cleanly' });
  });

  it('sorts care items by urgency (most overdue first)', () => {
    const data = createStarterData('2026-12-24');
    const mochiCare = data.careItems.filter((c) => c.petId === 'pet-mochi');
    const sorted = sortCareItems(mochiCare, '2026-12-24');
    expect(sorted[0].title).toBe('Flea & Tick Topical');
    expect(sorted[sorted.length - 1].category).toBe('vaccine');
  });
});

describe('Pet age, weight analytics, vet summary, and backup validation', () => {
  it('computes human-readable pet ages in months and years', () => {
    expect(computePetAge('2026-06-10', '2026-12-24')).toBe('6 months');
    expect(computePetAge('2024-04-12', '2026-12-24')).toBe('2y 8m');
    expect(computePetAge('2025-12-24', '2026-12-24')).toBe('1 year');
    expect(computePetAge('', '2026-12-24')).toBe('Age unknown');
  });

  it('computes weight delta, min, max, and chronological order', () => {
    const stats = computeWeightStats([
      { id: '2', petId: 'p', date: '2026-12-10', weight: 4.35, note: '' },
      { id: '1', petId: 'p', date: '2026-11-10', weight: 4.1, note: '' },
      { id: '3', petId: 'p', date: '2026-12-20', weight: 4.2, note: '' },
    ]);
    expect(stats.latest?.weight).toBe(4.2);
    expect(stats.previous?.weight).toBe(4.35);
    expect(stats.delta).toBe(-0.15);
    expect(stats.min).toBe(4.1);
    expect(stats.max).toBe(4.35);
  });

  it('formats a complete plain-text vet summary', () => {
    const data = createStarterData('2026-12-24');
    const mochi = data.pets[0];
    const summary = formatVetSummaryText(
      mochi,
      data.careItems.filter((c) => c.petId === mochi.id),
      data.weightEntries.filter((w) => w.petId === mochi.id),
      data.notes.filter((n) => n.petId === mochi.id),
      '2026-12-24',
    );
    expect(summary).toContain('PET HEALTH SUMMARY — MOCHI');
    expect(summary).toContain('Greenleaf Animal Clinic');
    expect(summary).toContain('Flea & Tick Topical');
    expect(summary).toContain('RECENT VET & HEALTH NOTES');
  });

  it('validates valid JSON backups and rejects corrupted payloads', () => {
    const starter = createStarterData('2026-12-24');
    const restored = validateAndParseBackup(JSON.stringify(starter));
    expect(restored.pets).toHaveLength(2);
    expect(restored.activePetId).toBe('pet-mochi');

    expect(() => validateAndParseBackup('not json')).toThrow(/valid JSON/i);
    expect(() => validateAndParseBackup(JSON.stringify({ pets: [] }))).toThrow(/missing required/i);
    expect(() =>
      validateAndParseBackup(
        JSON.stringify({ pets: [], careItems: [], weightEntries: [], notes: [] }),
      ),
    ).toThrow(/no pet profiles/i);
  });
});
