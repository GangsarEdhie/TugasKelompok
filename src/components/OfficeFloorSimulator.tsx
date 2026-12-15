import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CareerRole,
  GadgetId,
  MissionOption,
  MissionStage,
  ShiftRunResult,
  StationNode,
  StationUpgrades,
} from '../types/career';
import { TACTICAL_GADGETS } from '../data/careerCatalog';

interface Props {
  role: CareerRole;
  credits: number;
  upgrades: StationUpgrades;
  onSpendCredits: (amount: number) => boolean;
  onUpgradeStation: (stationId: string, cost: number) => void;
  onCompleteShift: (result: ShiftRunResult) => void;
}

export const OfficeFloorSimulator: React.FC<Props> = ({
  role,
  credits,
  upgrades,
  onSpendCredits,
  onUpgradeStation,
  onCompleteShift,
}) => {
  const [activeStationIdx, setActiveStationIdx] = useState<number>(0);
  const [completedStations, setCompletedStations] = useState<string[]>([]);
  const [collectedLoot, setCollectedLoot] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState<number>(role.shiftDurationSec);
  const [focus, setFocus] = useState<number>(100);
  const [satisfaction, setSatisfaction] = useState<number>(75);
  const [score, setScore] = useState<number>(0);

  const [hazardStationIdx, setHazardStationIdx] = useState<number>(1);
  const [shieldActive, setShieldActive] = useState<boolean>(false);
  const [eliminatedOptionIds, setEliminatedOptionIds] = useState<string[]>([]);
  const [distractionsEvaded, setDistractionsEvaded] = useState<number>(0);
  const [caughtCount, setCaughtCount] = useState<number>(0);
  const [alertBanner, setAlertBanner] = useState<string | null>(null);

  const [openMissionStationId, setOpenMissionStationId] = useState<string | null>(null);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const [shiftResult, setShiftResult] = useState<ShiftRunResult | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const finalizeShift = useCallback(
    (
      finalTime: number,
      finalFocus: number,
      finalSatisfaction: number,
      finalScore: number,
      finalCaught: number,
      evadedTotal: number
    ) => {
      const timeBonus: number = finalTime * 8;
      const stealthBonus: number = Math.max(0, 150 - finalCaught * 60);
      const grandTotal: number = finalScore + timeBonus + stealthBonus;

      let stars: 1 | 2 | 3 = 1;
      if (grandTotal >= 1350 && finalSatisfaction >= 85 && finalCaught === 0) {
        stars = 3;
      } else if (grandTotal >= 950 && finalSatisfaction >= 65) {
        stars = 2;
      }

      const rank: 'S' | 'A' | 'B' | 'C' =
        stars === 3 ? 'S' : stars === 2 ? 'A' : grandTotal >= 650 ? 'B' : 'C';

      const creditsEarned: number = stars * 45 + Math.round(finalTime * 0.5);

      const result: ShiftRunResult = {
        roleId: role.id,
        roleTitle: role.title,
        stars,
        rank,
        totalScore: grandTotal,
        remainingTimeSec: finalTime,
        focusLeft: finalFocus,
        satisfactionLeft: finalSatisfaction,
        distractionsEvaded: evadedTotal,
        caughtCount: finalCaught,
        creditsEarned,
        completedAt: new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setShiftResult(result);
      onCompleteShift(result);
    },
    [onCompleteShift, role.id, role.title]
  );

  useEffect(() => {
    setActiveStationIdx(0);
    setCompletedStations([]);
    setCollectedLoot([]);
    setTimeLeft(role.shiftDurationSec);
    setFocus(100);
    setSatisfaction(75);
    setScore(0);
    setHazardStationIdx(role.stations.length > 1 ? 1 : 0);
    setShieldActive(false);
    setEliminatedOptionIds([]);
    setDistractionsEvaded(0);
    setCaughtCount(0);
    setAlertBanner(null);
    setOpenMissionStationId(null);
    setLastFeedback(null);
    setShiftResult(null);
    setIsPaused(false);
  }, [role]);

  useEffect(() => {
    if (shiftResult || isPaused) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev: number) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          finalizeShift(0, focus, satisfaction, score, caughtCount + 1, distractionsEvaded);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const patrol = window.setInterval(() => {
      setHazardStationIdx((prev: number) => (prev + 1) % role.stations.length);
    }, 5500);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(patrol);
    };
  }, [
    caughtCount,
    distractionsEvaded,
    finalizeShift,
    focus,
    isPaused,
    role.stations.length,
    satisfaction,
    score,
    shiftResult,
  ]);

  const currentStation: StationNode = role.stations[activeStationIdx] ?? role.stations[0];
  const currentStage: MissionStage | undefined = useMemo(
    () => role.stages.find((s: MissionStage) => s.stationId === openMissionStationId),
    [role.stages, openMissionStationId]
  );

  const handleSelectStation = useCallback(
    (idx: number) => {
      setActiveStationIdx(idx);
      const target: StationNode = role.stations[idx];
      if (!target) return;
      const stationLevel: number = upgrades[target.id] || 1;

      if (idx === hazardStationIdx && !completedStations.includes(target.id)) {
        if (shieldActive) {
          setShieldActive(false);
          setDistractionsEvaded((d: number) => d + 1);
          setAlertBanner(
            '🎧 ANC Headset menahan gangguan Stakeholder! Kamu menyelinap masuk tanpa penalti.'
          );
        } else {
          const penaltyFocus: number = Math.max(4, 12 - stationLevel * 2);
          setCaughtCount((c: number) => c + 1);
          setFocus((f: number) => Math.max(10, f - penaltyFocus));
          setTimeLeft((t: number) => Math.max(5, t - 4));
          setAlertBanner(
            `🚨 Caught by Urgent Ping! Stakeholder mencegat di ${target.name} (-4d waktu, -${penaltyFocus} Fokus).`
          );
        }
      } else if (!completedStations.includes(target.id)) {
        setDistractionsEvaded((d: number) => d + 1);
        setAlertBanner(`✅ Jalur aman! Kamu tiba di ${target.name} tanpa gangguan.`);
      }
    },
    [completedStations, hazardStationIdx, role.stations, shieldActive, upgrades]
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (openMissionStationId || shiftResult) return;
      const num: number = parseInt(e.key, 10);
      if (num >= 1 && num <= role.stations.length) {
        handleSelectStation(num - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleSelectStation, openMissionStationId, role.stations.length, shiftResult]);

  const handleUseGadget = (gadgetId: GadgetId) => {
    const gadget = TACTICAL_GADGETS.find((g) => g.id === gadgetId);
    if (!gadget) return;

    if (!onSpendCredits(gadget.cost)) {
      setAlertBanner('⚠️ Career Credits tidak cukup untuk mengaktifkan gadget ini.');
      return;
    }

    if (gadgetId === 'headset') {
      setShieldActive(true);
      setAlertBanner('🎧 ANC Headset Pro aktif! Kebal terhadap 1x deteksi gangguan.');
    } else if (gadgetId === 'espresso') {
      setTimeLeft((t: number) => t + 15);
      setFocus((f: number) => Math.min(100, f + 15));
      setAlertBanner('☕ Double Espresso diminum! +15 detik waktu & +15 Fokus.');
    } else if (gadgetId === 'cheatsheet') {
      const targetStage: MissionStage | undefined =
        currentStage ?? role.stages.find((s: MissionStage) => s.stationId === currentStation.id);
      const weakOption: MissionOption | undefined = targetStage?.options.find(
        (o: MissionOption) => !o.isOptimal
      );
      if (weakOption) {
        setEliminatedOptionIds((prev: string[]) =>
          prev.includes(weakOption.id) ? prev : [...prev, weakOption.id]
        );
        setAlertBanner('📘 Framework Playbook mengeliminasi 1 opsi yang kurang efektif!');
      } else {
        setAlertBanner('📘 Framework Playbook diaktifkan untuk tahap ini.');
      }
    }
  };

  const handleAnswerMission = (option: MissionOption) => {
    if (!currentStage) return;

    const stationId: string = currentStage.stationId;
    const stationObj: StationNode | undefined = role.stations.find(
      (s: StationNode) => s.id === stationId
    );
    const stationLv: number = upgrades[stationId] || 1;

    const lvMultiplier: number = 1 + (stationLv - 1) * 0.15;
    const adjustedFocusDelta: number =
      option.impactFocus < 0
        ? Math.min(-2, Math.round(option.impactFocus / lvMultiplier))
        : option.impactFocus;
    const gainedScore: number = Math.round(option.scoreBonus * lvMultiplier);

    const nextFocus: number = Math.max(0, Math.min(100, focus + adjustedFocusDelta));
    const nextSatisfaction: number = Math.max(
      0,
      Math.min(100, satisfaction + option.impactSatisfaction)
    );
    const nextScore: number = score + gainedScore;

    setFocus(nextFocus);
    setSatisfaction(nextSatisfaction);
    setScore(nextScore);
    setLastFeedback(`${option.feedback} (+${gainedScore} pts | Lv.${stationLv} Station Bonus)`);

    const updatedCompleted: string[] = completedStations.includes(stationId)
      ? completedStations
      : [...completedStations, stationId];
    setCompletedStations(updatedCompleted);

    if (stationObj && !collectedLoot.includes(stationObj.lootItem)) {
      setCollectedLoot((prev: string[]) => [...prev, stationObj.lootItem]);
    }

    setOpenMissionStationId(null);

    if (updatedCompleted.length >= role.stations.length) {
      finalizeShift(
        timeLeft,
        nextFocus,
        nextSatisfaction,
        nextScore,
        caughtCount,
        distractionsEvaded
      );
    } else {
      const nextIdx: number = role.stations.findIndex(
        (s: StationNode) => !updatedCompleted.includes(s.id)
      );
      if (nextIdx !== -1) setActiveStationIdx(nextIdx);
    }
  };

  const handleRestartShift = () => {
    setActiveStationIdx(0);
    setCompletedStations([]);
    setCollectedLoot([]);
    setTimeLeft(role.shiftDurationSec);
    setFocus(100);
    setSatisfaction(75);
    setScore(0);
    setShieldActive(false);
    setEliminatedOptionIds([]);
    setDistractionsEvaded(0);
    setCaughtCount(0);
    setAlertBanner(null);
    setLastFeedback(null);
    setShiftResult(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow-xl">
        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
          <div className="text-xs text-slate-400">⏳ Clock-Out Timer</div>
          <div
            className={`text-2xl font-bold mt-1 ${
              timeLeft <= 20 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
            }`}
          >
            00:{timeLeft.toString().padStart(2, '0')}
          </div>
        </div>

        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
          <div className="flex justify-between text-xs text-slate-400">
            <span>🧠 Energi & Fokus</span>
            <span className="text-sky-400 font-semibold">{focus}%</span>
          </div>
          <div className="w-full bg-slate-800 h-2.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-sky-400 h-full transition-all duration-300"
              style={{ width: `${focus}%` }}
            />
          </div>
        </div>

        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
          <div className="flex justify-between text-xs text-slate-400">
            <span>😊 Kepuasan Klien</span>
            <span className="text-amber-400 font-semibold">{satisfaction}%</span>
          </div>
          <div className="w-full bg-slate-800 h-2.5 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-amber-400 h-full transition-all duration-300"
              style={{ width: `${satisfaction}%` }}
            />
          </div>
        </div>

        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
          <div className="text-xs text-slate-400">🎒 Data Loot Terkumpul</div>
          <div className="text-lg font-bold text-indigo-300 mt-1">
            {collectedLoot.length} / {role.stations.length} Aset
          </div>
        </div>

        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 col-span-2 md:col-span-1 flex flex-col justify-between">
          <div className="text-xs text-slate-400">💰 Career Credits</div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xl font-bold text-yellow-400">{credits} CR</span>
            <button
              type="button"
              onClick={() => setIsPaused((p: boolean) => !p)}
              className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
            >
              {isPaused ? '▶ Lanjut' : '⏸ Jeda'}
            </button>
          </div>
        </div>
      </div>

      {(alertBanner || lastFeedback) && (
        <div className="flex flex-col sm:flex-row gap-2 justify-between items-start sm:items-center bg-indigo-950/60 border border-indigo-500/40 px-4 py-3 rounded-xl text-sm text-indigo-100">
          <span>{alertBanner || lastFeedback}</span>
          {shieldActive && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              🎧 Shield Aktif
            </span>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
            <div>
              <h3 className="text-lg font-bold text-white">Denah Operasi: {role.title}</h3>
              <p className="text-xs text-slate-400">
                Klik stasiun (atau tekan tombol 1–{role.stations.length}) saat zona aman, lalu
                selesaikan tugas untuk mengamankan Data Loot.
              </p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
              👁️ Zona Merah = Stakeholder Patrol
            </span>
          </div>

          <div className="relative h-80 w-full rounded-xl bg-slate-950 border border-slate-800/90 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:18px_18px]">
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {role.stations.map((st: StationNode, idx: number) => {
                if (idx === role.stations.length - 1) return null;
                const next: StationNode = role.stations[idx + 1];
                return (
                  <line
                    key={st.id}
                    x1={`${st.x}%`}
                    y1={`${st.y}%`}
                    x2={`${next.x}%`}
                    y2={`${next.y}%`}
                    stroke="#334155"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                  />
                );
              })}
            </svg>

            {role.stations.map((station: StationNode, idx: number) => {
              const isSelected: boolean = activeStationIdx === idx;
              const isDone: boolean = completedStations.includes(station.id);
              const isHazard: boolean = hazardStationIdx === idx && !isDone;
              const lv: number = upgrades[station.id] || 1;

              return (
                <button
                  type="button"
                  key={station.id}
                  onClick={() => handleSelectStation(idx)}
                  style={{ left: `${station.x}%`, top: `${station.y}%` }}
                  className={`-translate-x-1/2 -translate-y-1/2 absolute group w-44 text-left p-3 rounded-xl border transition-all duration-200 ${
                    isDone
                      ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-100'
                      : isHazard
                      ? 'bg-rose-950/85 border-rose-500 shadow-lg shadow-rose-500/20 text-rose-100'
                      : isSelected
                      ? 'bg-indigo-950/90 border-indigo-400 shadow-lg shadow-indigo-500/25 text-white scale-105'
                      : 'bg-slate-900/95 border-slate-700 hover:border-slate-500 text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                      #{idx + 1} · Lv.{lv}
                    </span>
                    {isDone ? (
                      <span className="text-emerald-400">✔ Selesai</span>
                    ) : isHazard ? (
                      <span className="text-rose-400 animate-pulse">👁️ Pantau!</span>
                    ) : (
                      <span className="text-sky-400">● Aman</span>
                    )}
                  </div>
                  <div className="font-bold text-xs mt-1.5 truncate">{station.name}</div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">
                    📦 {station.lootItem}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-950/90 border border-slate-800 p-4 rounded-xl">
            <div>
              <div className="text-xs text-indigo-400 font-semibold">
                {currentStation.roleLabel} · Stasiun Level {upgrades[currentStation.id] || 1}
              </div>
              <div className="text-base font-bold text-white">{currentStation.name}</div>
              <p className="text-xs text-slate-400 mt-0.5">{currentStation.description}</p>
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
              <button
                type="button"
                disabled={completedStations.includes(currentStation.id) || Boolean(shiftResult)}
                onClick={() => setOpenMissionStationId(currentStation.id)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl font-semibold text-sm bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white transition"
              >
                {completedStations.includes(currentStation.id)
                  ? '✔ Aset Diamankan'
                  : '⚡ Kerjakan Tugas Stasiun'}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <h4 className="text-sm font-bold text-white">🧰 Gadget Taktis Shift</h4>
            <p className="text-xs text-slate-400 mt-0.5 mb-3">
              Gunakan kredit untuk membantu lolos dari distraksi & keputusan sulit.
            </p>
            <div className="space-y-2.5">
              {TACTICAL_GADGETS.map((g) => (
                <div
                  key={g.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-100">
                      {g.icon} {g.name}{' '}
                      <span className="text-indigo-400 font-normal">({g.tagline})</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">{g.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUseGadget(g.id)}
                    disabled={Boolean(shiftResult)}
                    className="shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 disabled:opacity-40"
                  >
                    {g.cost} CR
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <h4 className="text-sm font-bold text-white">🏗️ Upgrade Workstation</h4>
            <p className="text-xs text-slate-400 mt-0.5 mb-3">
              Tingkatkan efisiensi stasiun (+15% skor & hemat Fokus per level).
            </p>
            <div className="space-y-2">
              {role.stations.map((st: StationNode) => {
                const lv: number = upgrades[st.id] || 1;
                const upgradeCost: number = lv * 60;
                const isMax: boolean = lv >= 3;
                return (
                  <div
                    key={st.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-200">{st.name}</div>
                      <div className="text-[11px] text-emerald-400">
                        Level {lv} / 3 {isMax ? '(Maksimal)' : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={isMax || credits < upgradeCost}
                      onClick={() => onUpgradeStation(st.id, upgradeCost)}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/40 disabled:opacity-40"
                    >
                      {isMax ? 'MAX' : `Upgrade (${upgradeCost} CR)`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {openMissionStationId && currentStage && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 max-w-xl w-full rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                  Misi Stasiun · {currentStation.name}
                </span>
                <h3 className="text-lg font-bold text-white mt-1">{currentStage.prompt}</h3>
              </div>
              <button
                type="button"
                onClick={() => setOpenMissionStationId(null)}
                className="text-slate-400 hover:text-white text-sm px-2 py-1"
              >
                ✕
              </button>
            </div>

            <div className="text-xs bg-slate-950 border border-slate-800 text-slate-300 p-3 rounded-xl">
              💡 <strong>Petunjuk Lapangan:</strong> {currentStage.contextHint}
            </div>

            <div className="space-y-2.5">
              {currentStage.options.map((opt: MissionOption) => {
                const isEliminated: boolean = eliminatedOptionIds.includes(opt.id);
                return (
                  <button
                    type="button"
                    key={opt.id}
                    disabled={isEliminated}
                    onClick={() => handleAnswerMission(opt)}
                    className={`w-full text-left p-3.5 rounded-xl border transition ${
                      isEliminated
                        ? 'bg-slate-950/40 border-slate-800 text-slate-600 line-through cursor-not-allowed'
                        : 'bg-slate-950 hover:bg-indigo-950/60 border-slate-700 hover:border-indigo-400 text-slate-100'
                    }`}
                  >
                    <div className="text-sm font-medium">{opt.label}</div>
                    {isEliminated && (
                      <div className="text-[11px] text-amber-400 mt-1">
                        📘 Dieliminasi oleh Framework Playbook
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {shiftResult && (
        <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border border-indigo-500/50 rounded-2xl p-6 shadow-2xl">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                Laporan Clock-Out & Akreditasi Shift
              </div>
              <h3 className="text-2xl font-extrabold text-white mt-1">
                {shiftResult.roleTitle} — Rank {shiftResult.rank}
              </h3>
              <div className="flex items-center gap-1 text-2xl mt-2">
                {[1, 2, 3].map((starNum: number) => (
                  <span
                    key={starNum}
                    className={
                      starNum <= shiftResult.stars ? 'text-yellow-400' : 'text-slate-700'
                    }
                  >
                    ★
                  </span>
                ))}
                <span className="text-xs text-slate-300 ml-2">
                  ({shiftResult.stars}/3 Bintang Akreditasi)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto">
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-center">
                <div className="text-[11px] text-slate-400">Total Skor</div>
                <div className="text-lg font-bold text-white">{shiftResult.totalScore}</div>
              </div>
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-center">
                <div className="text-[11px] text-slate-400">Stealth Lolos</div>
                <div className="text-lg font-bold text-emerald-400">
                  {shiftResult.distractionsEvaded}x
                </div>
              </div>
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-center">
                <div className="text-[11px] text-slate-400">Kepuasan</div>
                <div className="text-lg font-bold text-amber-400">
                  {shiftResult.satisfactionLeft}%
                </div>
              </div>
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-center">
                <div className="text-[11px] text-slate-400">Kredit Didapat</div>
                <div className="text-lg font-bold text-yellow-400">
                  +{shiftResult.creditsEarned} CR
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRestartShift}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
            >
              🔄 Ulangi Shift untuk 3 Bintang
            </button>
          </div>
        </div>
      )}
    </div>
  );
};