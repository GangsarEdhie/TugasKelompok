import React, { useState } from 'react';
import { JobRole, ShiftScenario } from '../types/career';
import { RoleIllustration } from './RoleIllustration';
import { soundFx } from '../utils/soundFx';

interface ShiftSimulatorModalProps {
  role: JobRole;
  shift: ShiftScenario;
  onClose: () => void;
  onCompleteShift: (payload: {
    shiftId: string;
    roleTitle: string;
    shiftTitle: string;
    score: number;
    mistakesMade: number;
  }) => void;
}

export const ShiftSimulatorModal: React.FC<ShiftSimulatorModalProps> = ({
  role,
  shift,
  onClose,
  onCompleteShift,
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);

  const chosen = shift.options.find((o) => o.id === selectedOptionId) || null;

  const handlePick = (optId: string, isCorrect: boolean) => {
    setSelectedOptionId(optId);
    if (isCorrect) {
      soundFx.playSuccess();
    } else {
      soundFx.playError();
      setMistakes((prev) => prev + 1);
    }
  };

  const handleFinish = () => {
    const score = Math.max(50, 100 - mistakes * 15);
    soundFx.playSuccess();
    onCompleteShift({
      shiftId: shift.id,
      roleTitle: role.title,
      shiftTitle: shift.title,
      score,
      mistakesMade: mistakes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1A0F0A]/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="ptj-card bg-[#FBF7F2] max-w-2xl w-full p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#3F2518] pb-3">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#754830]">
              {role.title} · {shift.title}
            </span>
            <h2 className="text-xl font-extrabold text-[#2B1910] mt-0.5">{shift.focusSkill}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded-xl border-2 border-[#3F2518] bg-white text-xs font-extrabold"
          >
            Tutup ✕
          </button>
        </div>

        <RoleIllustration roleId={role.id} compact />

        <div className="bg-white border-2 border-[#3F2518] rounded-2xl p-4 space-y-2 text-xs">
          <p className="font-extrabold text-[#2B1910]">Situasi Shift:</p>
          <p className="text-[#593624] leading-relaxed">{shift.caseBrief}</p>
          <p className="font-bold text-[#754830] pt-1">Catatan Waspada: {shift.trapWarning}</p>
        </div>

        <div className="space-y-2.5">
          {shift.options.map((opt) => {
            const isSelected = selectedOptionId === opt.id;
            let style = 'bg-white border-[#3F2518] hover:bg-[#F5ECE2]';
            if (isSelected) {
              style = opt.isCorrect
                ? 'bg-emerald-50 border-2 border-[#2E6F40]'
                : 'bg-red-50 border-2 border-red-600';
            }
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePick(opt.id, opt.isCorrect)}
                className={`w-full p-4 rounded-xl border-2 text-left text-xs font-bold text-[#2B1910] transition ${style}`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {chosen && (
          <div className="p-4 rounded-xl bg-[#F5ECE2] border-2 border-[#3F2518] text-xs space-y-3">
            <p className="font-extrabold text-[#2B1910]">{chosen.feedback}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="font-mono font-bold text-[#593624]">
                {shift.computedOutputLabel}: {shift.computedOutputValue}
              </span>
              {chosen.isCorrect && (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="px-4 py-2 rounded-xl bg-[#3F2518] text-white font-extrabold"
                >
                  Selesaikan &amp; Simpan Skor
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
