import React from 'react';

export const BrandLogo: React.FC = () => {
  return (
    <div className="flex items-center gap-3 select-none">
      <img
        src="/TugasKelompok/logo-jobready.png.jpg"
        alt="JobReady - MAIN PERAN, SIAP KERJA."
        className="h-10 sm:h-11 w-auto object-contain rounded-lg bg-white px-1.5 py-0.5"
      />
    </div>
  );
};