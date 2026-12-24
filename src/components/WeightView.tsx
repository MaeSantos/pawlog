import { Plus, Trash2 } from 'lucide-react';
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
  };

  // Pure responsive SVG chart geometry
  const W = 640;
  const H = 220;
  const padL = 44;
  const padR = 20;
  const padT = 18;
  const padB = 34;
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

  const areaPath =
    points.length >= 2
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

  const yTicks = [yMin, (yMin + yMax) / 2, yMax];

  return (
    <div>
      <header className="view-header">
        <div>
          <h1 className="view-title">{pet.name}&apos;s Weight Log</h1>
          <p className="view-sub">
            Track gradual changes in {pet.weightUnit} for accurate medication dosing and wellness checks.
          </p>
        </div>
      </header>

      <div className="summary-strip">
        <div className="stat-tile">
          <p className="stat-label">Latest weight</p>
          <p className="stat-value mono accent">
            {stats.latest ? `${stats.latest.weight} ${pet.weightUnit}` : '—'}
          </p>
        </div>

        <div className="stat-tile">
          <p className="stat-label">Change vs last</p>
          <p className="stat-value mono">
            {stats.delta === null
              ? '—'
              : `${stats.delta > 0 ? '+' : ''}${stats.delta} ${pet.weightUnit}`}
          </p>
        </div>

        <div className="stat-tile">
          <p className="stat-label">Target range</p>
          <p className="stat-value mono">
            {pet.targetMinWeight && pet.targetMaxWeight
              ? `${pet.targetMinWeight}–${pet.targetMaxWeight}`
              : stats.min !== null && stats.max !== null
                ? `${stats.min}–${stats.max}`
                : '—'}
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <strong style={{ fontSize: 13.5 }}>Weight Trend ({pet.weightUnit})</strong>
          {pet.targetMinWeight && pet.targetMaxWeight && (
            <span className="pill upcoming">
              Target {pet.targetMinWeight}–{pet.targetMaxWeight} {pet.weightUnit}
            </span>
          )}
        </div>

        {points.length === 0 ? (
          <div className="empty-state" style={{ marginTop: 10 }}>
            Log your first weigh-in below to plot {pet.name}&apos;s trend.
          </div>
        ) : (
          <div className="chart-wrap">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="chart-svg"
              role="img"
              aria-label={`Weight chart for ${pet.name}`}
            >
              {/* Healthy target range band */}
              {pet.targetMinWeight && pet.targetMaxWeight && (
                <rect
                  x={padL}
                  y={yFor(pet.targetMaxWeight)}
                  width={plotW}
                  height={Math.max(2, yFor(pet.targetMinWeight) - yFor(pet.targetMaxWeight))}
                  fill="var(--accent-soft)"
                  rx={4}
                />
              )}

              {/* Horizontal gridlines & labels */}
              {yTicks.map((tick) => {
                const y = yFor(tick);
                return (
                  <g key={tick.toFixed(3)}>
                    <line
                      x1={padL}
                      x2={W - padR}
                      y1={y}
                      y2={y}
                      stroke="var(--border)"
                      strokeDasharray="3 4"
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                      fill="var(--text-muted)"
                    >
                      {tick.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* Area fill */}
              {areaPath && <path d={areaPath} fill="var(--accent-soft)" opacity="0.55" />}

              {/* Line path */}
              {points.length >= 2 && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Points & dates */}
              {points.map((pt, idx) => {
                const showDate =
                  points.length <= 5 || idx === 0 || idx === points.length - 1 || idx === Math.floor(points.length / 2);
                return (
                  <g key={pt.id}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={4.5}
                      fill="var(--bg-surface)"
                      stroke="var(--accent)"
                      strokeWidth="2.5"
                    />
                    {showDate && (
                      <text
                        x={pt.x}
                        y={H - 10}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontFamily="var(--font-mono)"
                        fill="var(--text-muted)"
                      >
                        {pt.date.slice(5)}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        )}
      </div>

      <form className="card" style={{ marginBottom: 16 }} onSubmit={handleAdd}>
        <strong style={{ display: 'block', fontSize: 13.5, marginBottom: 12 }}>
          Log New Weigh-In
        </strong>
        <div className="form-grid-3">
          <div className="field">
            <label className="field-label" htmlFor="w-date">
              Date
            </label>
            <input
              id="w-date"
              type="date"
              className="input mono"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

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
              className="input mono"
              placeholder={pet.weightUnit === 'kg' ? 'e.g. 4.25' : 'e.g. 9.4'}
              value={weightStr}
              onChange={(e) => setWeightStr(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="w-note">
              Optional note
            </label>
            <input
              id="w-note"
              type="text"
              className="input"
              placeholder="e.g. Clinic scale"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </div>

        <div className="action-row" style={{ marginTop: 12, justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary">
            <Plus size={15} />
            Log weight
          </button>
        </div>
      </form>

      {descending.length > 0 && (
        <div className="card">
          <strong style={{ display: 'block', fontSize: 13.5 }}>Weigh-In History</strong>
          <div className="history-list">
            {descending.map((entry) => (
              <div key={entry.id} className="history-row">
                <div style={{ minWidth: 0 }}>
                  <div className="mono" style={{ fontWeight: 600, fontSize: 14 }}>
                    {entry.weight} {pet.weightUnit}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {formatShortDate(entry.date)}
                    {entry.note ? ` · ${entry.note}` : ''}
                  </div>
                </div>

                <button
                  type="button"
                  className="icon-btn danger"
                  aria-label={`Delete weight entry from ${entry.date}`}
                  onClick={() => onDeleteWeight(entry.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
