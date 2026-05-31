import React from 'react';
import { cn } from '@/src/lib/utils';
import { motion } from 'motion/react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const Card = ({ children, className, onClick }: CardProps) => {
  return (
    <motion.div
      whileTap={onClick ? { scale: 0.97, y: 0.5 } : undefined}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      onClick={onClick}
      className={cn(
        'bg-surface-card rounded-card p-space-4 border border-[#0F0F10]/[0.04] shadow-[0_2px_10px_rgba(15,15,16,0.015),0_8px_24px_rgba(15,15,16,0.03)] hover:shadow-[0_4px_16px_rgba(15,15,16,0.03),0_16px_36px_rgba(15,15,16,0.055)] transition-all duration-300 ease-out',
        onClick && 'cursor-pointer active:bg-neutral-50/50',
        className
      )}
    >
      {children}
    </motion.div>
  );
};
