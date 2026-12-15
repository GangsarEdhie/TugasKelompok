import React, { useEffect, useMemo, useState } from 'react';
import { JOB_FIELDS, JOB_ROLES } from './data/careerCatalog';
import { CareerRecord, JobFieldId, JobRole, MainTabId, ShiftScenario } from './types/career';
import { ShiftSimulatorModal } from './components/ShiftSimulatorModal';
import { MiniGamesHub } from './components/MiniGamesHub';
import { PracticeToolsHub } from './components/PracticeToolsHub';
import { RoleIllustration } from './components/RoleIllustration';
import { soundFx } from './utils/soundFx';

const STORAGE_KEY = 'jobready_career_state_v1';

const DEFAULT_STATE: CareerRecord = {
  completedShiftIds: [],
  totalPoints: 0,
  heartsRemaining: 3,
  dailyCompletedDate: null,
  dailyScore: null,
  endlessBest: 0,
  idleCash: 75000,
  idleLevel: 1,
  idleAutoRate: 5000,
  certificates: [],
};

function loadInitialState(): CareerRecord {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATE;
  }
}

export function App() {
  const [state, setState] = useState<CareerRecord>(loadInitialState);
  const [activeTab, setActiveTab] = useState<MainTabId>('jobs');
  const [selectedField, setSelectedField] = useState<JobFieldId | 'all'>('all');
  const [activeRoleId, setActiveRoleId] = useState<string>(JOB_ROLES[0].id);
  const [simModalState, setSimModalState] = useState<{ role: JobRole; shift: ShiftScenario } | null>(null);
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);
  const [jobsMenuOpen, setJobsMenuOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const activeRole = useMemo(
    () => JOB_ROLES.find((r) => r.id === activeRoleId) || JOB_ROLES[0],
    [activeRoleId]
  );

  const featuredRoles = useMemo(
    () =>
      JOB_ROLES.filter((r) => typeof r.featuredRank === 'number').sort(
        (a, b) => (a.featuredRank || 99) - (b.featuredRank || 99)
      ),
    []
  );

  const filteredRoles = useMemo(() => {
    if (selectedField === 'all') return JOB_ROLES;
    return JOB_ROLES.filter((r) => r.fieldId === selectedField);
  }, [selectedField]);

  const handleCompleteShift = ({
    shiftId,
    roleTitle,
    shiftTitle,
    score,
    mistakesMade,
  }: {
    shiftId: string;
    roleTitle: string;
    shiftTitle: string;
    score: number;
    mistakesMade: number;
  }) => {
    setState((prev) => {
      const alreadyDone = prev.completedShiftIds.includes(shiftId);
      const nextCompleted = alreadyDone
        ? prev.completedShiftIds
        : [...prev.completedShiftIds, shiftId];
      const certId = `JR-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

      return {
        ...prev,
        completedShiftIds: nextCompleted,
        totalPoints: prev.totalPoints + score,
        heartsRemaining: Math.max(1, 3 - mistakesMade),
        certificates: [
          {
            id: certId,
            roleTitle,
            shiftTitle,
            score,
            issuedAt: new Date().toLocaleDateString('id-ID'),
          },
          ...prev.certificates,
        ],
      };
    });
    setBannerNotice(`Shift tercatat! Skor ${score}/100 ditambahkan ke progres kariermu.`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF7F2] text-[#2B1910]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-2 border-[#3F2518]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setActiveTab('jobs');
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="w-10 h-10 rounded-xl bg-[#3F2518] text-[#EAB308] border-2 border-[#2B1910] font-extrabold text-base flex items-center justify-center">
              JR
            </span>
            <div>
              <span className="font-extrabold text-lg sm:text-xl tracking-tight text-[#2B1910] block leading-none">
                JobReady
              </span>
              <span className="text-[10px] font-bold tracking-[0.14em] text-[#754830] uppercase block mt-0.5">
                CHOCO EDITION · SIMULASI KARIER
              </span>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1.5 bg-[#F5ECE2] p-1.5 rounded-2xl border-2 border-[#3F2518] relative">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setActiveTab('jobs');
                  setJobsMenuOpen((prev) => !prev);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                  activeTab === 'jobs'
                    ? 'bg-[#3F2518] text-white'
                    : 'text-[#593624] hover:text-[#2B1910]'
                }`}
              >
                Jobs ▾
              </button>
              {jobsMenuOpen && (
                <div className="absolute left-0 mt-2 w-72 ptj-card p-3 z-50 space-y-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#754830] px-2">
                    By field
                  </p>
                  {JOB_FIELDS.map((field) => {
                    const count = JOB_ROLES.filter((r) => r.fieldId === field.id).length;
                    return (
                      <button
                        key={field.id}
                        type="button"
                        onClick={() => {
                          setSelectedField(field.id);
                          setActiveTab('jobs');
                          setJobsMenuOpen(false);
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg hover:bg-[#F5ECE2] flex items-center justify-between text-xs font-bold text-[#2B1910]"
                      >
                        <span>{field.name}</span>
                        <span className="font-mono text-[#754830]">{count}</span>
                      </button>
                    );
                  })}
                  <div className="border-t border-[#E6CCB5] pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedField('all');
                        setActiveTab('jobs');
                        setJobsMenuOpen(false);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#3F2518] text-white text-xs font-extrabold text-left"
                    >
                      All {JOB_ROLES.length} jobs
                    </button>
                  </div>
                </div>
              )}
            </div>

            {(
              [
                ['games', 'Games'],
                ['practice', 'Skill practice'],
                ['daily', 'Daily shift'],
                ['my-career', `Karier Saya (${state.completedShiftIds.length})`],
              ] as [MainTabId, string][]
            ).map(([tabKey, label]) => (
              <button
                key={tabKey}
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setJobsMenuOpen(false);
                  setActiveTab(tabKey);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                  activeTab === tabKey
                    ? 'bg-[#3F2518] text-white'
                    : 'text-[#593624] hover:text-[#2B1910]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex font-mono text-xs font-extrabold px-3 py-1.5 rounded-xl bg-[#F5ECE2] border-2 border-[#3F2518] text-[#2B1910]">
              {state.totalPoints} PTS
            </span>
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setSimModalState({ role: activeRole, shift: activeRole.shifts[0] });
              }}
              className="px-4 py-2.5 rounded-xl bg-[#EAB308] hover:bg-amber-400 border-2 border-[#2B1910] text-[#2B1910] text-xs font-extrabold transition"
            >
              Pick a shift
            </button>
          </div>
        </div>

        {/* Mobile Tab Strip */}
        <div className="flex md:hidden overflow-x-auto gap-1.5 px-4 pb-2.5">
          {(
            [
              ['jobs', 'Jobs'],
              ['games', 'Games'],
              ['practice', 'Skill practice'],
              ['daily', 'Daily shift'],
              ['my-career', `Karier (${state.completedShiftIds.length})`],
            ] as [MainTabId, string][]
          ).map(([tabKey, label]) => (
            <button
              key={tabKey}
              type="button"
              onClick={() => {
                soundFx.playClick();
                setActiveTab(tabKey);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap ${
                activeTab === tabKey
                  ? 'bg-[#3F2518] text-white'
                  : 'bg-white border-2 border-[#3F2518] text-[#2B1910]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {bannerNotice && (
        <div className="bg-[#F5ECE2] border-b-2 border-[#3F2518] px-4 py-2.5 text-center text-xs font-extrabold text-[#2B1910]">
          {bannerNotice}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        {activeTab === 'jobs' && (
          <>
            {/* Chocolate Editorial Hero */}
            <section className="ptj-card overflow-hidden">
              <div className="bg-[#3F2518] text-[#FBF7F2] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-4">
                  <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#593624] border border-[#B07B5B] text-[#EAB308]">
                    Simulasi Kerja Interaktif · Tanpa Wajib Daftar Akun
                  </span>
                  <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
                    Latih Peran Kerja Nyata Lewat <span className="text-[#EAB308]">10 Shift</span> &amp; Game 3D
                  </h1>
                  <p className="text-sm sm:text-base text-[#E6CCB5] leading-relaxed max-w-2xl">
                    Pilih profesi, masuk ke meja kerja simulasi, tangkap jebakan aturan/kode/risiko, mainkan kasir &amp; 3D games, lalu pantau capaian portofolio langsung di browser.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playSuccess();
                        setSimModalState({ role: activeRole, shift: activeRole.shifts[0] });
                      }}
                      className="px-6 py-3.5 rounded-xl bg-[#EAB308] hover:bg-amber-400 border-2 border-[#2B1910] text-[#2B1910] font-extrabold text-sm transition"
                    >
                      Mulai Shift ({activeRole.title})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playClick();
                        setActiveTab('practice');
                      }}
                      className="px-6 py-3.5 rounded-xl bg-[#593624] hover:bg-[#754830] border-2 border-[#E6CCB5] text-white font-extrabold text-sm transition"
                    >
                      Buka Skill Practice
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-[#FBF7F2] text-[#2B1910] border-2 border-[#2B1910] rounded-2xl p-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#754830]">
                      Peran Terpilih Saat Ini
                    </span>
                    <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-[#F5ECE2] border border-[#3F2518]">
                      {activeRole.shifts.length} Shift
                    </span>
                  </div>
                  <RoleIllustration roleId={activeRole.id} />
                  <h2 className="text-xl font-extrabold text-[#2B1910]">{activeRole.title}</h2>
                  <p className="text-xs text-[#593624] leading-relaxed">{activeRole.summary}</p>
                </div>
              </div>
              <div className="hazard-stripe-choco" />
            </section>

            {/* Featured Strip */}
            <section className="ptj-card p-6 space-y-4">
              <div className="flex items-center justify-between border-b-2 border-[#E6CCB5] pb-3">
                <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-[#3F2518]">
                  DIFITURKAN · FEATURED ROLES
                </h2>
                <span className="text-xs text-[#754830] font-semibold">Klik kartu untuk memuat jadwal 10 shift</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {featuredRoles.map((role) => {
                  const selected = role.id === activeRole.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => {
                        soundFx.playClick();
                        setActiveRoleId(role.id);
                      }}
                      className={`p-4 rounded-2xl border-2 text-left flex flex-col justify-between gap-3 transition ${
                        selected
                          ? 'bg-[#3F2518] text-white border-[#2B1910] shadow-md'
                          : 'bg-[#FBF7F2] text-[#2B1910] border-[#3F2518] hover:bg-white'
                      }`}
                    >
                      <RoleIllustration roleId={role.id} compact />
                      <div>
                        <span className={`text-[10px] font-extrabold uppercase ${selected ? 'text-[#EAB308]' : 'text-[#754830]'}`}>
                          {role.storefrontRibbon || 'FEATURED'}
                        </span>
                        <h3 className="text-sm font-extrabold mt-0.5">{role.title}</h3>
                        <p className={`text-[11px] mt-1 line-clamp-2 ${selected ? 'text-[#E6CCB5]' : 'text-[#593624]'}`}>
                          {role.summary}
                        </p>
                      </div>
                      <span className={`font-mono text-[11px] font-extrabold ${selected ? 'text-[#EAB308]' : 'text-[#3F2518]'}`}>
                        {role.priceLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Browse By Field + Jobs Grid */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#754830]">
                    Direktori Profesi Lintas Bidang
                  </span>
                  <h2 className="text-2xl font-extrabold text-[#2B1910]">Jelajahi Berdasarkan Bidang</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedField('all')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 transition ${
                      selectedField === 'all'
                        ? 'bg-[#3F2518] text-white border-[#2B1910]'
                        : 'bg-white border-[#3F2518] text-[#2B1910]'
                    }`}
                  >
                    Semua ({JOB_ROLES.length})
                  </button>
                  {JOB_FIELDS.map((field) => (
                    <button
                      key={field.id}
                      type="button"
                      onClick={() => setSelectedField(field.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 transition ${
                        selectedField === field.id
                          ? 'bg-[#3F2518] text-white border-[#2B1910]'
                          : 'bg-white border-[#3F2518] text-[#2B1910]'
                      }`}
                    >
                      {field.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {filteredRoles.map((role) => {
                  const isSelected = role.id === activeRole.id;
                  return (
                    <div
                      key={role.id}
                      className={`p-5 rounded-2xl border-2 bg-white flex flex-col justify-between gap-3 transition ${
                        isSelected ? 'border-[#2B1910] ring-2 ring-[#EAB308]' : 'border-[#3F2518]'
                      }`}
                    >
                      <RoleIllustration roleId={role.id} compact />
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-[#754830]">
                            {JOB_FIELDS.find((f) => f.id === role.fieldId)?.name}
                          </span>
                          <span className="font-mono text-[11px] font-extrabold text-[#2E6F40]">
                            {role.priceLabel}
                          </span>
                        </div>
                        <h3 className="text-base font-extrabold text-[#2B1910]">{role.title}</h3>
                        <p className="text-xs text-[#593624] leading-relaxed">{role.summary}</p>
                      </div>

                      <div className="pt-3 border-t border-[#E6CCB5] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveRoleId(role.id)}
                          className="text-xs font-extrabold text-[#3F2518] hover:underline"
                        >
                          {isSelected ? '✓ Terpilih' : 'Pilih Peran'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSimModalState({ role, shift: role.shifts[0] })}
                          className="px-3.5 py-2 rounded-xl bg-[#3F2518] text-white text-xs font-extrabold"
                        >
                          Buka Shift
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 10-Shift Schedule */}
            <section className="ptj-card p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#754830]">
                    Kurikulum Bertahap
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#2B1910]">
                    Jadwal 10 Shift — {activeRole.title}
                  </h2>
                </div>
                <p className="text-xs text-[#593624]">
                  Setiap shift menambah satu fokus keterampilan dan mempertahankan aturan sebelumnya.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                {activeRole.shifts.map((shift) => {
                  const done = state.completedShiftIds.includes(shift.id);
                  return (
                    <button
                      key={shift.id}
                      type="button"
                      onClick={() => {
                        soundFx.playClick();
                        setSimModalState({ role: activeRole, shift });
                      }}
                      className={`p-4 rounded-2xl border-2 text-left flex flex-col justify-between transition ${
                        done
                          ? 'bg-emerald-50 border-[#2E6F40]'
                          : 'bg-[#FBF7F2] border-[#3F2518] hover:bg-white'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-extrabold text-[#3F2518]">
                            #{shift.shiftNumber}
                          </span>
                          <span className="text-[10px] font-bold text-[#754830]">
                            {shift.estimatedMinutes} mnt
                          </span>
                        </div>
                        <p className="text-xs font-extrabold text-[#2B1910] leading-snug">
                          {shift.title}
                        </p>
                        <p className="text-[11px] text-[#593624] line-clamp-2">{shift.focusSkill}</p>
                      </div>

                      <span
                        className={`mt-4 inline-block text-[11px] font-extrabold ${
                          done ? 'text-[#2E6F40]' : 'text-[#754830]'
                        }`}
                      >
                        {done ? '✓ Selesai' : 'Mulai Shift →'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {activeTab === 'games' && (
          <MiniGamesHub
            idleCash={state.idleCash}
            idleLevel={state.idleLevel}
            idleAutoRate={state.idleAutoRate}
            endlessBest={state.endlessBest}
            onAddIdleCash={(amt) =>
              setState((prev) => ({ ...prev, idleCash: prev.idleCash + amt }))
            }
            onUpgradeIdle={(cost, boost) =>
              setState((prev) => ({
                ...prev,
                idleCash: Math.max(0, prev.idleCash - cost),
                idleLevel: prev.idleLevel + 1,
                idleAutoRate: prev.idleAutoRate + boost,
              }))
            }
            onUpdateEndlessBest={(score) =>
              setState((prev) => ({ ...prev, endlessBest: score }))
            }
          />
        )}

        {activeTab === 'practice' && (
          <PracticeToolsHub
            onEarnDrillPoints={(pts) =>
              setState((prev) => ({ ...prev, totalPoints: prev.totalPoints + pts }))
            }
          />
        )}

        {activeTab === 'daily' && (
          <section className="space-y-6">
            <div className="ptj-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#754830]">
                  Tantangan Harian Serentak
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2B1910] mt-1">
                  Today&apos;s shift in every job
                </h2>
                <p className="text-xs sm:text-sm text-[#593624] mt-1">
                  They change at midnight UTC, at the same moment for everybody.
                </p>
              </div>
              <span className="font-mono text-xs font-extrabold px-3.5 py-1.5 rounded-xl bg-[#3F2518] text-white">
                {JOB_ROLES.length} Jobs
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {JOB_ROLES.map((role) => (
                <div
                  key={role.id}
                  className="ptj-card p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-28 shrink-0">
                      <RoleIllustration roleId={role.id} compact />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-extrabold text-[#2B1910] truncate">
                        {role.title}
                      </h3>
                      <p className="text-xs text-[#593624] truncate">{role.dailyShiftSummary}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Mulai shift harian ${role.title}`}
                    onClick={() => {
                      soundFx.playClick();
                      setSimModalState({ role, shift: role.shifts[0] });
                    }}
                    className="w-11 h-11 rounded-xl bg-[#2E6F40] hover:opacity-90 border-2 border-[#2B1910] text-white font-extrabold flex items-center justify-center shrink-0 transition"
                  >
                    ▶
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'my-career' && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="ptj-card p-5">
                <span className="text-xs font-bold text-[#754830]">Shift Tuntas</span>
                <p className="font-mono text-2xl font-extrabold text-[#2B1910] mt-1">
                  {state.completedShiftIds.length} / {JOB_ROLES.length * 10}
                </p>
              </div>
              <div className="ptj-card p-5">
                <span className="text-xs font-bold text-[#754830]">Total Poin Keterampilan</span>
                <p className="font-mono text-2xl font-extrabold text-[#2E6F40] mt-1">
                  {state.totalPoints} PTS
                </p>
              </div>
              <div className="ptj-card p-5">
                <span className="text-xs font-bold text-[#754830]">Rekor Endless Rush</span>
                <p className="font-mono text-2xl font-extrabold text-[#3F2518] mt-1">
                  {state.endlessBest} Kasus
                </p>
              </div>
            </div>

            <div className="ptj-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#2B1910]">Catatan Sesi &amp; ID Verifikasi</h2>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setState(DEFAULT_STATE);
                    window.localStorage.removeItem(STORAGE_KEY);
                    setBannerNotice('Progres lokal telah direset.');
                  }}
                  className="text-xs font-bold text-red-700 hover:underline"
                >
                  Reset Progres Lokal
                </button>
              </div>

              {state.certificates.length === 0 ? (
                <p className="text-xs text-[#593624]">
                  Belum ada catatan shift yang diselesaikan. Buka salah satu shift di tab Jobs untuk memulai.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {state.certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="p-4 rounded-2xl bg-[#FBF7F2] border-2 border-[#3F2518] flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-extrabold text-[#2B1910]">
                          {cert.roleTitle} — {cert.shiftTitle}
                        </p>
                        <p className="text-[#593624]">
                          Tanggal: {cert.issuedAt} · Kode: <code className="font-bold">{cert.id}</code>
                        </p>
                      </div>
                      <span className="font-mono font-extrabold px-3 py-1 rounded-lg bg-emerald-50 text-[#2E6F40] border border-[#2E6F40]">
                        Skor {cert.score}/100
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#3F2518] text-[#FBF7F2] border-t-2 border-[#2B1910] py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div>
            <p className="font-extrabold text-white">JobReady — Simulasi Peran &amp; Keterampilan Kerja</p>
            <p className="text-[#E6CCB5] mt-0.5">
              Seluruh skenario, nama tokoh, dan angka simulasi disusun untuk tujuan latihan dan pembelajaran interaktif.
            </p>
          </div>
          <div className="flex items-center gap-4 font-bold text-[#EAB308]">
            <button type="button" onClick={() => setActiveTab('jobs')} className="hover:underline">
              Jobs
            </button>
            <button type="button" onClick={() => setActiveTab('games')} className="hover:underline">
              Games
            </button>
            <button type="button" onClick={() => setActiveTab('practice')} className="hover:underline">
              Skill practice
            </button>
          </div>
        </div>
      </footer>

      {simModalState && (
        <ShiftSimulatorModal
          role={simModalState.role}
          shift={simModalState.shift}
          onClose={() => setSimModalState(null)}
          onCompleteShift={handleCompleteShift}
        />
      )}
    </div>
  );
}

export default App;
