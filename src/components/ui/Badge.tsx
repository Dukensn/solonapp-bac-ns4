import React from 'react';
import { cn } from '@/src/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'todo' | 'ongoing' | 'done' | 'urgent' | 'secondary' | 'accent';
  className?: string;
}

export const Badge = ({ children, variant = 'todo', className }: BadgeProps) => {
  const styles = {
    todo: 'bg-bg-tertiary text-text-secondary',
    ongoing: 'bg-[#F5E6C8] text-warning',
    done: 'bg-[#D4E9DC] text-success',
    urgent: 'bg-[#F2D9D7] text-danger',
    secondary: 'bg-bg-secondary text-text-tertiary',
    accent: 'bg-accent/10 text-accent',
  };

  return (
    <span className={cn(
      'inline-flex items-center h-6 px-2.5 rounded-full text-[12px] font-medium',
      styles[variant],
      className
    )}>
      {children}
    </span>
  );
};
