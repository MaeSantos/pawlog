import {
  CalendarCheck2,
  ClipboardList,
  Lock,
  Moon,
  Plus,
  Scale,
  Sun,
  UserRound,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { AddPetModal } from './components/AddPetModal';
import { CareView } from './components/CareView';
import { NotesView } from './components/NotesView';
import { ProfileView } from './components/ProfileView';
import { WeightView } from './components/WeightView';
import { getCareStatus, toIsoDate } from './lib/careLogic';
import { createStarterData, loadPawlogData, savePawlogData } from './lib/storage';
import type { PawlogData, PetProfile } from './lib/types';

type TabId = 'care' | 'weight' | 'notes' | 'profile';

const TABS: Array<{ id: TabId; label: string; icon: typeof CalendarCheck2 }> = [
  { id: 'care', label: 'Care', icon: CalendarCheck2 },
  { id: 'weight', label: 'Weight', icon: Scale },
  { id: 'notes', label: 'Notes', icon: ClipboardList },
  { id: 'profile', label: 'Profile', icon: UserRound },
];

export default function App() {
  const [data, setData] = useState<PawlogData>(() => loadPawlogData());
  const [activeTab, setActiveTab] = useState<TabId>('care');
  const [showAddPet, setShowAddPet] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = window.localStorage.getItem('pawlog-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'light';
  });

  useEffect(() => {
    savePawlogData(data);
  }, [data]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('pawlog-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const activePet: PetProfile =
    data.pets.find((p) => p.id === data.activePetId) ?? data.pets[0];

  const petCare = data.careItems.filter((c) => c.petId === activePet.id);
  const petWeights = data.weightEntries.filter((w) => w.petId === activePet.id);
  const petNotes = data.notes.filter((n) => n.petId === activePet.id);

  const today = toIsoDate();
  const overdueCount = petCare.filter(
    (c) => getCareStatus(c.dueDate, today).urgency === 'overdue',
  ).length;

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  return (
    <div className="app-shell">
      {/* Desktop / Landscape Tablet Left Rail */}
      <aside className="desktop-rail" aria-label="Main navigation">
        <div className="brand-header">
          <h2 className="brand-title">Pawlog</h2>
          <p className="brand-sub">Offline Pet Health &amp; Care</p>
        </div>

        <div className="rail-section-label">Records</div>
        <nav className="rail-nav">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                className={`rail-btn${activeTab === tab.id ? ' active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="rail-btn-left">
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </span>
                {tab.id === 'care' && overdueCount > 0 && (
                  <span className="rail-badge">{overdueCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="rail-footer">
          <div className="offline-chip">
            <Lock size={14} />
            <span>
              <strong>Offline-first.</strong> Saved locally on this device with JSON backup.
            </span>
          </div>

          <button type="button" className="theme-toggle-btn" onClick={toggleTheme}>
            <span>{theme === 'light' ? 'Dark appearance' : 'Light appearance'}</span>
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
          </button>
        </div>
      </aside>

      {/* Mobile & Portrait Tablet Sticky Top Bar */}
      <header className="mobile-topbar">
        <div className="mobile-topbar-left">
          <span className="brand-title" style={{ fontSize: 18 }}>
            Pawlog
          </span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Offline Pet Care</span>
        </div>

        <button
          type="button"
          className="icon-btn"
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          onClick={toggleTheme}
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>
      </header>

      {/* Main Content */}
      <main className="main-area">
        <div className="main-inner">
          {/* Pet Switcher Pills */}
          <div className="pet-switcher-bar" role="tablist" aria-label="Switch pet">
            {data.pets.map((p) => {
              const isSelected = p.id === activePet.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`pet-pill${isSelected ? ' active' : ''}`}
                  onClick={() => setData((prev) => ({ ...prev, activePetId: p.id }))}
                >
                  <span className="pet-avatar-dot">
                    {p.avatarDataUrl ? (
                      <img src={p.avatarDataUrl} alt="" />
                    ) : (
                      p.name.slice(0, 1).toUpperCase()
                    )}
                  </span>
                  <span>{p.name}</span>
                </button>
              );
            })}

            <button
              type="button"
              className="pet-pill add-pill"
              onClick={() => setShowAddPet(true)}
            >
              <Plus size={14} />
              <span>Add pet</span>
            </button>
          </div>

          {activeTab === 'care' && (
            <CareView
              pet={activePet}
              items={petCare}
              onAddItem={(item) =>
                setData((prev) => ({ ...prev, careItems: [...prev.careItems, item] }))
              }
              onUpdateItem={(updated) =>
                setData((prev) => ({
                  ...prev,
                  careItems: prev.careItems.map((c) => (c.id === updated.id ? updated : c)),
                }))
              }
              onDeleteItem={(id) =>
                setData((prev) => ({
                  ...prev,
                  careItems: prev.careItems.filter((c) => c.id !== id),
                }))
              }
            />
          )}

          {activeTab === 'weight' && (
            <WeightView
              pet={activePet}
              entries={petWeights}
              onAddWeight={(entry) =>
                setData((prev) => ({
                  ...prev,
                  weightEntries: [...prev.weightEntries, entry],
                }))
              }
              onDeleteWeight={(id) =>
                setData((prev) => ({
                  ...prev,
                  weightEntries: prev.weightEntries.filter((w) => w.id !== id),
                }))
              }
            />
          )}

          {activeTab === 'notes' && (
            <NotesView
              pet={activePet}
              notes={petNotes}
              onAddNote={(note) =>
                setData((prev) => ({ ...prev, notes: [note, ...prev.notes] }))
              }
              onDeleteNote={(id) =>
                setData((prev) => ({
                  ...prev,
                  notes: prev.notes.filter((n) => n.id !== id),
                }))
              }
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              data={data}
              pet={activePet}
              careItems={petCare}
              weightEntries={petWeights}
              notes={petNotes}
              canDeletePet={data.pets.length > 1}
              onUpdatePet={(updated) =>
                setData((prev) => ({
                  ...prev,
                  pets: prev.pets.map((p) => (p.id === updated.id ? updated : p)),
                }))
              }
              onDeletePet={(petId) =>
                setData((prev) => {
                  const remaining = prev.pets.filter((p) => p.id !== petId);
                  if (remaining.length === 0) return prev;
                  return {
                    ...prev,
                    activePetId: remaining[0].id,
                    pets: remaining,
                    careItems: prev.careItems.filter((c) => c.petId !== petId),
                    weightEntries: prev.weightEntries.filter((w) => w.petId !== petId),
                    notes: prev.notes.filter((n) => n.petId !== petId),
                  };
                })
              }
              onImportData={(next) => setData(next)}
              onResetStarter={() => setData(createStarterData())}
            />
          )}
        </div>
      </main>

      {/* Mobile & Portrait Tablet Native Bottom Tab Bar */}
      <nav className="mobile-bottom-nav" aria-label="Bottom navigation">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              className={`bottom-tab${activeTab === tab.id ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={20} />
              <span>{tab.label}</span>
              {tab.id === 'care' && overdueCount > 0 && (
                <span className="bottom-tab-dot">{overdueCount}</span>
              )}
            </button>
          );
        })}
      </nav>

      {showAddPet && (
        <AddPetModal
          onClose={() => setShowAddPet(false)}
          onAdd={(newPet) =>
            setData((prev) => ({
              ...prev,
              activePetId: newPet.id,
              pets: [...prev.pets, newPet],
            }))
          }
        />
      )}
    </div>
  );
}
