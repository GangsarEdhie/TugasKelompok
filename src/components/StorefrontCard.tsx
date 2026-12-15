import React from 'react';
import { JobRole } from '../types/career';
import { RoleIllustration } from './RoleIllustration';
import { soundFx } from '../utils/soundFx';

interface StorefrontCardProps {
  role: JobRole;
  onSelectRole: (roleId: string) => void;
}

export const StorefrontCard: React.FC<StorefrontCardProps> = ({ role, onSelectRole }) => {
  return (
    <button
      type="button"
      onClick={() => {
        soundFx.playClick();
        onSelectRole(role.id);
      }}
      className="ptj-card p-4 text-left flex flex-col justify-between gap-3"
    >
      <RoleIllustration roleId={role.id} compact />
      <div>
        <h3 className="text-sm font-extrabold text-[#2B1910]">{role.title}</h3>
        <p className="text-xs text-[#593624] mt-1 line-clamp-2">{role.summary}</p>
      </div>
      <span className="font-mono text-xs font-extrabold text-[#3F2518]">{role.priceLabel}</span>
    </button>
  );
};
