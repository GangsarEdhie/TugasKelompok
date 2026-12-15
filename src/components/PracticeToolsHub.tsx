import React, { useMemo, useState } from 'react';
import { JOB_FIELDS, PRACTICE_TOOLS } from '../data/careerCatalog';
import { PracticeToolItem } from '../types/career';
import { soundFx } from '../utils/soundFx';

interface PracticeToolsHubProps {
  onEarnDrillPoints: (points: number) => void;
}

export const PracticeToolsHub: React.FC<PracticeToolsHubProps> = ({ onEarnDrillPoints }) => {
  const [selectedField, setSelectedField] = useState<string>('all');
  const [selectedTool, setSelectedTool] = useState<PracticeToolItem>(PRACTICE_TOOLS[0]);
  const [pickedChoice, setPickedChoice] = useState<number | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  // Interactive calculator states
  const [totalUnits, setTotalUnits] = useState(90);
  const [dailyDose, setDailyDose] = useState(3);

  const [ivVolume, setIvVolume] = useState(600);
  const [ivHours, setIvHours] = useState(6);

  const [fluidOz, setFluidOz] = useState(4);
  const [fluidMl, setFluidMl] = useState(180);

  const [baseVal, setBaseVal] = useState(100);
  const [adjustDir, setAdjustDir] = useState<'plus' | 'minus'>('plus');

  const filteredTools = useMemo(() => {
    if (selectedField === 'all') return PRACTICE_TOOLS;
    return PRACTICE_TOOLS.filter((t) => t.fieldId === selectedField);
  }, [selectedField]);

  const groupedByRole = useMemo(() => {
    const map = new Map<string, PracticeToolItem[]>();
    for (const tool of filteredTools) {
      const list = map.get(tool.roleGroup) || [];
      list.push(tool);
      map.set(tool.roleGroup, list);
    }
    return Array.from(map.entries());
  }, [filteredTools]);

  const handleChoose = (idx: number) => {
    setPickedChoice(idx);
    if (idx === selectedTool.correctIndex) {
      soundFx.playSuccess();
      if (!solvedIds.includes(selectedTool.id)) {
        setSolvedIds((prev) => [...prev, selectedTool.id]);
        onEarnDrillPoints(25);
      }
    } else {
      soundFx.playError();
    }
  };

  const daysSupplyResult = dailyDose > 0 ? (totalUnits / dailyDose).toFixed(1) : '0';
  const ivRateResult = ivHours > 0 ? (ivVolume / ivHours).toFixed(1) : '0';
  const totalFluidMl = fluidOz * 30 + fluidMl;
  const adjustedFifteen =
    adjustDir === 'plus' ? (baseVal * 1.15).toFixed(1) : (baseVal * 0.85).toFixed(1);

  return (
    <div className="space-y-8">
      {/* Chocolate-and-Mustard Header Banner like reference */}
      <section className="ptj-card overflow-hidden">
        <div className="bg-[#3F2518] text-[#FBF7F2] px-6 py-7 sm:px-8 sm:py-9 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#E6CCB5]">
            <span>Home &gt; Skill practice</span>
            <span>Terpecahkan: {solvedIds.length} / {PRACTICE_TOOLS.length}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Job skills practice: drills, tests and calculators
          </h1>
          <p className="text-sm text-[#E6CCB5] max-w-2xl">
            Latihan cepat, kalkulator interaktif, dan aturan kerja lintas peran — langsung bisa dicoba di browser.
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setSelectedField('all');
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border-2 transition ${
                selectedField === 'all'
                  ? 'bg-[#EAB308] text-[#2B1910] border-[#2B1910]'
                  : 'bg-[#593624] text-[#FBF7F2] border-[#8F5B3E] hover:bg-[#754830]'
              }`}
            >
              Semua ({PRACTICE_TOOLS.length})
            </button>
            {JOB_FIELDS.map((f) => {
              const active = selectedField === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setSelectedField(f.id);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border-2 transition ${
                    active
                      ? 'bg-[#EAB308] text-[#2B1910] border-[#2B1910]'
                      : 'bg-[#593624] text-[#FBF7F2] border-[#8F5B3E] hover:bg-[#754830]'
                  }`}
                >
                  {f.name}
                </button>
              );
            })}
          </div>
        </div>
        <div className="hazard-stripe-choco" />
      </section>

      {/* Active Interactive Drill & Live Calculator Workbench */}
      <section className="ptj-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#E6CCB5] pb-4">
          <div className="space-y-1">
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#F5ECE2] border border-[#3F2518] text-[11px] font-extrabold text-[#3F2518]">
              {selectedTool.badgeType} · {selectedTool.roleGroup}
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#2B1910]">{selectedTool.title}</h2>
            <p className="text-xs sm:text-sm text-[#593624]">{selectedTool.description}</p>
          </div>
          {solvedIds.includes(selectedTool.id) && (
            <span className="px-3 py-1 rounded-xl bg-emerald-50 border-2 border-[#2E6F40] text-[#2E6F40] text-xs font-extrabold">
              ✓ Selesai (+25 PTS)
            </span>
          )}
        </div>

        {/* Live Calculator Controls when applicable */}
        {selectedTool.calcMode === 'days-supply' && (
          <div className="bg-[#FBF7F2] border-2 border-[#3F2518] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold text-[#3F2518] mb-1">Total Unit / Tablet</label>
              <input
                type="number"
                min={1}
                value={totalUnits}
                onChange={(e) => setTotalUnits(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#3F2518] bg-white font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#3F2518] mb-1">Pemakaian / Hari</label>
              <input
                type="number"
                min={1}
                value={dailyDose}
                onChange={(e) => setDailyDose(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#3F2518] bg-white font-mono text-sm"
              />
            </div>
            <div className="bg-[#3F2518] text-white rounded-xl p-3">
              <span className="text-[11px] text-[#E6CCB5] block">Hasil Hitungan</span>
              <span className="font-mono text-lg font-extrabold">{daysSupplyResult} hari</span>
            </div>
          </div>
        )}

        {selectedTool.calcMode === 'iv-drip' && (
          <div className="bg-[#FBF7F2] border-2 border-[#3F2518] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold text-[#3F2518] mb-1">Volume (mL)</label>
              <input
                type="number"
                min={1}
                value={ivVolume}
                onChange={(e) => setIvVolume(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#3F2518] bg-white font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#3F2518] mb-1">Durasi (Jam)</label>
              <input
                type="number"
                min={1}
                value={ivHours}
                onChange={(e) => setIvHours(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#3F2518] bg-white font-mono text-sm"
              />
            </div>
            <div className="bg-[#3F2518] text-white rounded-xl p-3">
              <span className="text-[11px] text-[#E6CCB5] block">Laju Infus</span>
              <span className="font-mono text-lg font-extrabold">{ivRateResult} mL/jam</span>
            </div>
          </div>
        )}

        {selectedTool.calcMode === 'intake-output' && (
          <div className="bg-[#FBF7F2] border-2 border-[#3F2518] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold text-[#3F2518] mb-1">Cairan (fl oz × 30 mL)</label>
              <input
                type="number"
                min={0}
                value={fluidOz}
                onChange={(e) => setFluidOz(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#3F2518] bg-white font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#3F2518] mb-1">Tambahan (mL)</label>
              <input
                type="number"
                min={0}
                value={fluidMl}
                onChange={(e) => setFluidMl(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#3F2518] bg-white font-mono text-sm"
              />
            </div>
            <div className="bg-[#3F2518] text-white rounded-xl p-3">
              <span className="text-[11px] text-[#E6CCB5] block">Total Cairan</span>
              <span className="font-mono text-lg font-extrabold">{totalFluidMl} mL</span>
            </div>
          </div>
        )}

        {selectedTool.calcMode === 'fifteen-rule' && (
          <div className="bg-[#FBF7F2] border-2 border-[#3F2518] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold text-[#3F2518] mb-1">Nilai Awal</label>
              <input
                type="number"
                min={0}
                value={baseVal}
                onChange={(e) => setBaseVal(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#3F2518] bg-white font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#3F2518] mb-1">Arah Penyesuaian</label>
              <select
                value={adjustDir}
                onChange={(e) => setAdjustDir(e.target.value === 'minus' ? 'minus' : 'plus')}
                className="w-full px-3 py-2 rounded-xl border-2 border-[#3F2518] bg-white text-sm font-bold"
              >
                <option value="plus">+15% (Naik)</option>
                <option value="minus">-15% (Turun)</option>
              </select>
            </div>
            <div className="bg-[#3F2518] text-white rounded-xl p-3">
              <span className="text-[11px] text-[#E6CCB5] block">Nilai Baru</span>
              <span className="font-mono text-lg font-extrabold">{adjustedFifteen}</span>
            </div>
          </div>
        )}

        {/* Drill Question */}
        <div className="space-y-3">
          <p className="text-sm font-extrabold text-[#2B1910]">{selectedTool.samplePrompt}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {selectedTool.sampleChoices.map((choice, idx) => {
              const isPicked = pickedChoice === idx;
              const isRight = idx === selectedTool.correctIndex;
              let cardStyle = 'bg-[#FBF7F2] border-[#3F2518] hover:bg-[#F5ECE2]';
              if (isPicked) {
                cardStyle = isRight
                  ? 'bg-emerald-50 border-2 border-[#2E6F40]'
                  : 'bg-red-50 border-2 border-red-600';
              }
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => handleChoose(idx)}
                  className={`p-4 rounded-xl border-2 text-left text-xs font-bold text-[#2B1910] transition ${cardStyle}`}
                >
                  {choice}
                </button>
              );
            })}
          </div>
          {pickedChoice !== null && (
            <div className="p-4 rounded-xl bg-[#F5ECE2] border-2 border-[#3F2518] text-xs text-[#2B1910]">
              <strong className="font-extrabold">Penjelasan: </strong>
              {selectedTool.explanation}
            </div>
          )}
        </div>
      </section>

      {/* Grouped Directory of Drills, Calculators & Quizzes */}
      <div className="space-y-8">
        {groupedByRole.map(([roleHeading, items]) => (
          <section key={roleHeading} className="space-y-3">
            <div className="border-b-2 border-[#3F2518] pb-2 flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-[#2B1910]">{roleHeading}</h2>
              <span className="font-mono text-xs font-bold text-[#754830]">{items.length} modul</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {items.map((tool) => {
                const active = selectedTool.id === tool.id;
                const done = solvedIds.includes(tool.id);
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      setSelectedTool(tool);
                      setPickedChoice(null);
                    }}
                    className={`p-4 rounded-xl border-2 text-left flex flex-col justify-between transition ${
                      active
                        ? 'bg-[#3F2518] text-white border-[#2B1910] shadow-md'
                        : 'bg-white text-[#2B1910] border-[#3F2518] hover:bg-[#FBF7F2]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-extrabold px-2 py-0.5 rounded ${
                            active
                              ? 'bg-[#EAB308] text-[#2B1910]'
                              : 'bg-[#F5ECE2] text-[#593624]'
                          }`}
                        >
                          {tool.badgeType}
                        </span>
                        <span className="text-xs font-extrabold">{done ? '✓' : '→'}</span>
                      </div>
                      <h3 className="text-sm font-extrabold leading-snug">{tool.title}</h3>
                      <p className={`text-xs leading-relaxed ${active ? 'text-[#E6CCB5]' : 'text-[#593624]'}`}>
                        {tool.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
