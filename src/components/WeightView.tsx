import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { computeWeightStats, formatShortDate, toIsoDate } from '../lib/careLogic';
import type { PetProfile, WeightEntry } from '../lib/types';

interface WeightViewProps {
  pet: PetProfile;
  entries: WeightEntry[];
  onAddWeight: (entry: WeightEntry) => void;
  onDeleteWeight: (id: string) => void;
}

export function WeightView({
  pet,
  entries,
  onAddWeight,
  onDeleteWeight,
}: WeightViewProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [date, setDate] = useState(toIsoDate());
  const [weightStr, setWeightStr] = useState('');
  const [note, setNote] = useState('');

  const stats = computeWeightStats(entries);
  const descending = [...stats.sorted].reverse();

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const val = Number.parseFloat(weightStr);
    if (!Number.isFinite(val) || val <= 0) return;
    onAddWeight({
      id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      petId: pet.id,
      date: date || toIsoDate(),
      weight: Math.round(val * 100) / 100,
      note: note.trim(),
    });
    setWeightStr('');
    setNote('');
    setShowAdd(false);
  };

  // Minimal Apple Health-style SVG line chart
  const W = 580;
  const H = 195;
  const padL = 38;
  const padR = 16;
  const padT = 14;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const allValues = [
    ...stats.sorted.map((e) => e.weight),
    ...(pet.targetMinWeight ? [pet.targetMinWeight] : []),
    ...(pet.targetMaxWeight ? [pet.targetMaxWeight] : []),
  ];
  const rawMin = allValues.length > 0 ? Math.min(...allValues) : 0;
  const rawMax = allValues.length > 0 ? Math.max(...allValues) : 10;
  const spread = Math.max(rawMax - rawMin, 0.4);
  const yMin = Math.max(0, rawMin - spread * 0.25);
  const yMax = rawMax + spread * 0.25;

  const yFor = (val: number) =>
    padT + plotH - ((val - yMin) / Math.max(yMax - yMin, 0.01)) * plotH;

  const xFor = (idx: number, total: number) => {
    if (total <= 1) return padL + plotW / 2;
    return padL + (idx / (total - 1)) * plotW;
  };

  const points = stats.sorted.map((e, i) => ({
    ...e,
    x: xFor(i, stats.sorted.length),
    y: yFor(e.weight),
  }));

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const yTicks = [yMin, (yMin + yMax) / 2, yMax];

  return (
    <div>
      <header className="page-head">
        <div>
          <h1 className="page-title">Weight</h1>
          <p className="page-subtitle">
            {pet.name}
            {pet.targetMinWeight && pet.targetMaxWeight
              ? ` · Target ${pet.targetMinWeight}–${pet.targetMaxWeight} ${pet.weightUnit}`
              : ''}
          </p>
        </div>

        <button type="button" className="text-btn" onClick={() => setShowAdd(true)}>
          <Plus size={18} />
          Add
        </button>
      </header>

      <div className="list-group">
        <div className="metric-hero">
          <div className="tabular">
            <span className="metric-big">
              {stats.latest ? stats.latest.weight : '—'}
            </span>
            {stats.latest && <span className="metric-unit">{pet.weightUnit}</span>}
          </div>

          <span className="metric-delta tabular">
            {stats.delta === null
              ? stats.latest
                ? formatShortDate(stats.latest.date)
                : 'No entries'
              : `${stats.delta > 0 ? '+' : ''}${stats.delta} ${pet.weightUnit} since last`}
          </span>
        </div>

        {points.length > 0 ? (
          <div className="chart-pad">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="chart-svg"
              role="img"
              aria-label={`Weight chart for ${pet.name}`}
            >
              {pet.targetMinWeight && pet.targetMaxWeight && (
                <rect
                  x={padL}
                  y={yFor(pet.targetMaxWeight)}
                  width={plotW}
                  height={Math.max(2, yFor(pet.targetMinWeight) - yFor(pet.targetMaxWeight))}
                  fill="var(--tint-soft)"
                  rx={4}
                />
              )}

              {yTicks.map((tick) => {
                const y = yFor(tick);
                return (
                  <g key={tick.toFixed(3)}>
                    <line
                      x1={padL}
                      x2={W - padR}
                      y1={y}
                      y2={y}
                      stroke="var(--separator)"
                      strokeWidth="0.8"
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="var(--text-3)"
                    >
                      {tick.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {points.length >= 2 && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="var(--tint)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {points.map((pt, idx) => {
                const showDate =
                  points.length <= 5 ||
                  idx === 0 ||
                  idx === points.length - 1 ||
                  idx === Math.floor(points.length / 2);
                return (
                  <g key={pt.id}>
                    <circle cx={pt.x} cy={pt.y} r={3.8} fill="var(--tint)" />
                    {showDate && (
                      <text
                        x={pt.x}
                        y={H - 8}
                        textAnchor="middle"
                        fontSize="11"
                        fill="var(--text-3)"
                      >
                        {pt.date.slice(5)}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        ) : (
          <div className="empty-note">Tap Add to record a weigh-in.</div>
        )}
      </div>

      {descending.length > 0 && (
        <>
          <h2 className="section-label">History</h2>
          <div className="list-group">
            {descending.map((entry) => (
              <div key={entry.id} className="list-row" style={{ alignItems: 'center' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="row-top">
                    <span className="row-title tabular">
                      {entry.weight} {pet.weightUnit}
                    </span>
                    <span className="row-due tabular">{formatShortDate(entry.date)}</span>
                  </div>
                  {entry.note && <p className="row-sub">{entry.note}</p>}
                </div>

                <button
                  type="button"
                  className="text-btn danger"
                  style={{ fontSize: 13 }}
                  onClick={() => onDeleteWeight(entry.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {showAdd && (
        <div
          className="sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Log weight"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAdd(false);
          }}
        >
          <div className="sheet-panel">
            <div className="sheet-head">
              <button type="button" className="text-btn" onClick={() => setShowAdd(false)}>
                Cancel
              </button>
              <h2 className="sheet-title">Log Weight</h2>
              <span style={{ width: 52 }} />
            </div>

            <form className="form-stack" onSubmit={handleAdd}>
              <div className="form-2col">
                <div className="field">
                  <label className="field-label" htmlFor="w-val">
                    Weight ({pet.weightUnit})
                  </label>
                  <input
                    id="w-val"
                    type="number"
                    step="0.01"
                    min="0.05"
                    max="200"
                    required
                    autoFocus
                    className="field-input tabular"
                    placeholder={pet.weightUnit === 'kg' ? '4.25' : '9.4'}
                    value={weightStr}
                    onChange={(e) => setWeightStr(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="w-date">
                    Date
                  </label>
                  <input
                    id="w-date"
                    type="date"
                    className="field-input tabular"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="w-note">
                  Note (optional)
                </label>
                <input
                  id="w-note"
                  type="text"
                  className="field-input"
                  placeholder="Clinic scale or home weigh-in"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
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
