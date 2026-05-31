import React from 'react';

interface SolonLogoProps {
  size?: number;
  className?: string;
  theme?: 'light' | 'prestige' | 'flat';
}

export const SolonLogo: React.FC<SolonLogoProps> = ({ 
  size = 48, 
  className = '', 
  theme = 'prestige' 
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Outer decorative ring representing ancient Greek patterns */}
      {theme === 'prestige' && (
        <>
          <circle cx="60" cy="60" r="54" stroke="url(#gold-grad)" strokeWidth="2" strokeDasharray="4 2" className="opacity-60" />
          <circle cx="60" cy="60" r="50" fill="url(#blue-grad)" />
          {/* Inner golden ring */}
          <circle cx="60" cy="60" r="44" stroke="url(#gold-grad)" strokeWidth="1.5" className="opacity-80" />
        </>
      )}

      {theme === 'light' && (
        <circle cx="60" cy="60" r="50" fill="#E8EDF4" />
      )}

      {theme === 'flat' && (
        <circle cx="60" cy="60" r="50" fill="#1E3A5F" />
      )}

      {/* Styled Greek Sigma (Σ) forming an elegant 'S' */}
      <path
        d="M 80 40 L 46 40 L 66 60 L 46 80 L 80 80"
        stroke={theme === 'light' ? '#1E3A5F' : 'url(#gold-grad)'}
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Inner accent details */}
      <path
        d="M 46 40 C 46 40 40 46 40 50 C 40 54 44 60 44 60 M 44 60 C 44 60 40 66 40 70 C 40 74 46 80 46 80"
        stroke={theme === 'light' ? '#1E3A5F' : 'url(#gold-grad)'}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="opacity-40"
      />

      <defs>
        {/* Deep blue/navy palette of the application */}
        <linearGradient id="blue-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E3A5F" />
          <stop offset="100%" stopColor="#0B1A30" />
        </linearGradient>

        {/* Warm Greek Golden gradient representing intelligence/excellence */}
        <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE082" />
          <stop offset="50%" stopColor="#FFB300" />
          <stop offset="100%" stopColor="#FFA000" />
        </linearGradient>
      </defs>
    </svg>
  );
};
