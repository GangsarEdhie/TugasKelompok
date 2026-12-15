import React from 'react';

interface RoleIllustrationProps {
  roleId: string;
  compact?: boolean;
}

export const RoleIllustration: React.FC<RoleIllustrationProps> = ({ roleId, compact = false }) => {
  const heightClass = compact ? 'h-20' : 'h-32';

  const renderArtwork = () => {
    switch (roleId) {
      case 'pharmacy-technician':
        return (
          <>
            <rect x="16" y="18" width="108" height="62" rx="8" fill="#F5ECE2" stroke="#3F2518" strokeWidth="2.5" />
            <rect x="24" y="26" width="20" height="36" rx="4" fill="#B07B5B" stroke="#3F2518" strokeWidth="2" />
            <rect x="50" y="26" width="20" height="36" rx="4" fill="#2E6F40" stroke="#3F2518" strokeWidth="2" />
            <rect x="76" y="26" width="20" height="36" rx="4" fill="#EAB308" stroke="#3F2518" strokeWidth="2" />
            <rect x="134" y="34" width="38" height="44" rx="6" fill="#FFFFFF" stroke="#3F2518" strokeWidth="2.5" />
            <rect x="134" y="34" width="38" height="12" rx="4" fill="#593624" />
            <line x1="142" y1="56" x2="164" y2="56" stroke="#3F2518" strokeWidth="2" />
            <line x1="142" y1="64" x2="158" y2="64" stroke="#8F5B3E" strokeWidth="2" />
          </>
        );
      case 'cashier-retail':
        return (
          <>
            <rect x="18" y="22" width="154" height="56" rx="8" fill="#F5ECE2" stroke="#3F2518" strokeWidth="2.5" />
            <rect x="28" y="32" width="54" height="32" rx="5" fill="#3F2518" />
            <text x="55" y="52" textAnchor="middle" fill="#FBF7F2" fontSize="11" fontWeight="bold" fontFamily="monospace">
              PLU 4012
            </text>
            <rect x="92" y="32" width="34" height="32" rx="5" fill="#EAB308" stroke="#3F2518" strokeWidth="2" />
            <circle cx="150" cy="48" r="16" fill="#B07B5B" stroke="#3F2518" strokeWidth="2" />
            <path d="M144 48 L149 53 L157 43" fill="none" stroke="#2B1910" strokeWidth="2.5" />
          </>
        );
      case 'dispatcher-911':
        return (
          <>
            <rect x="18" y="20" width="154" height="58" rx="8" fill="#2B1910" stroke="#3F2518" strokeWidth="2.5" />
            <path d="M30 62 Q70 26 112 52 T160 36" fill="none" stroke="#EAB308" strokeWidth="3" strokeDasharray="5 4" />
            <circle cx="30" cy="62" r="6" fill="#F5ECE2" />
            <circle cx="160" cy="36" r="7" fill="#D97706" stroke="#FBF7F2" strokeWidth="2" />
            <rect x="118" y="24" width="46" height="16" rx="4" fill="#593624" />
            <text x="141" y="35" textAnchor="middle" fill="#FBF7F2" fontSize="8" fontWeight="bold">
              URGENT 01
            </text>
          </>
        );
      case 'barista-cafe':
      case 'line-cook':
        return (
          <>
            <rect x="18" y="22" width="154" height="56" rx="8" fill="#F5ECE2" stroke="#3F2518" strokeWidth="2.5" />
            <rect x="30" y="30" width="52" height="40" rx="6" fill="#593624" stroke="#3F2518" strokeWidth="2" />
            <circle cx="56" cy="50" r="12" fill="#CFA384" stroke="#2B1910" strokeWidth="2" />
            <rect x="94" y="34" width="68" height="32" rx="6" fill="#FFFFFF" stroke="#3F2518" strokeWidth="2" />
            <line x1="104" y1="45" x2="152" y2="45" stroke="#754830" strokeWidth="2.5" />
            <line x1="104" y1="55" x2="138" y2="55" stroke="#B07B5B" strokeWidth="2.5" />
          </>
        );
      default:
        return (
          <>
            <rect x="18" y="20" width="154" height="58" rx="8" fill="#F5ECE2" stroke="#3F2518" strokeWidth="2.5" />
            <rect x="30" y="30" width="66" height="38" rx="6" fill="#3F2518" />
            <line x1="40" y1="42" x2="86" y2="42" stroke="#CFA384" strokeWidth="2.5" />
            <line x1="40" y1="52" x2="74" y2="52" stroke="#EAB308" strokeWidth="2.5" />
            <rect x="108" y="30" width="52" height="38" rx="6" fill="#B07B5B" stroke="#3F2518" strokeWidth="2" />
            <text x="134" y="53" textAnchor="middle" fill="#2B1910" fontSize="11" fontWeight="bold" fontFamily="monospace">
              SHIFT
            </text>
          </>
        );
    }
  };

  return (
    <div
      className={`w-full ${heightClass} rounded-xl bg-[#F5ECE2] border-2 border-[#3F2518] overflow-hidden flex items-center justify-center p-2`}
    >
      <svg
        viewBox="0 0 190 96"
        className="w-full h-full object-contain"
        role="img"
        aria-label={`Ilustrasi peran ${roleId}`}
      >
        {renderArtwork()}
      </svg>
    </div>
  );
};
