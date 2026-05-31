import * as React from 'react';
import { cn } from '@/src/lib/utils';
import { motion, HTMLMotionProps } from 'motion/react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'tertiaire' | 'danger';
  fullWidth?: boolean;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', fullWidth, loading, children, disabled, ...props }, ref) => {
    const variants = {
      primary: 'bg-accent text-white hover:bg-opacity-90',
      secondary: 'bg-bg-tertiary text-text-primary hover:bg-opacity-90',
      tertiaire: 'text-accent-text bg-transparent hover:underline',
      danger: 'text-danger bg-transparent hover:bg-danger/10',
    };

    return (
      <motion.button
        ref={ref}
        disabled={disabled || loading}
        whileTap={{ scale: 0.98, opacity: 0.85 }}
        className={cn(
          'inline-flex items-center justify-center h-[52px] px-6 rounded-button font-semibold text-base transition-colors disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
          variants[variant],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
        {children as React.ReactNode}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';
