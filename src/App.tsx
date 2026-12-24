import {
  CheckCircle2,
  FileText,
  Moon,
  Plus,
  Scale,
  Sun,
  User,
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

const TABS: Array<{ id: TabId; label: string; icon: typeof CheckCircle2 }> = [
  { id: 'care', label: 'Care', icon: CheckCircle2 },
  { id: 'weight', label: 'Weight', icon: Scale },
  { id: 'notes', label: 'Notes', icon: FileText },
  { id: 'profile', label: 'Profile', icon: User },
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

  return (
    <div className="app-container">
      <header className="top-nav">
        <div className="top-nav-inner">
          <div className="pet-selector" role="tablist" aria-label="Switch pet">
            {data.pets.map((p) => {
              const selected = p.id === activePet.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`pet-chip${selected ? ' active' : ''}`}
                  onClick={() => setData((prev) => ({ ...prev, activePetId: p.id }))}
                >
                  {p.name}
                </button>
              );
            })}
            <button
              type="button"
              className="pet-chip pet-chip-add"
              aria-label="Add pet"
              title="Add pet"
              onClick={() => setShowAddPet(true)}
            >
              <Plus size={16} />
            </button>
          </div>

          <button
            type="button"
            className="nav-icon-btn muted"
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>
      </header>

      <main className="content-wrap">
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
      </main>

      <nav className="tab-bar" aria-label="Bottom navigation">
        <div className="tab-bar-inner">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                className={`tab-item${activeTab === tab.id ? ' active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={21} strokeWidth={activeTab === tab.id ? 2.2 : 1.75} />
                <span>{tab.label}</span>
                {tab.id === 'care' && overdueCount > 0 && (
                  <span className="tab-dot tabular">{overdueCount}</span>
                )}
              </button>
            );
          })}
        </div>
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
