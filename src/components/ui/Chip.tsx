import React from 'react';
import { cn } from '@/src/lib/utils';

interface ChipProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
  className?: string;
  icon?: React.ReactNode;
}

export const Chip: React.FC<ChipProps> = ({ label, active, onClick, className, icon }) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        'h-9 px-4 rounded-full text-sm font-medium transition-all whitespace-nowrap flex items-center gap-2',
        active 
          ? 'bg-accent text-white font-semibold' 
          : 'bg-bg-secondary text-text-secondary',
        className
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
};
