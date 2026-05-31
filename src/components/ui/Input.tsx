import React from 'react';
import { cn } from '@/src/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  label?: string;
  multiline?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement & HTMLTextAreaElement, InputProps>(
  ({ label, multiline, className, ...props }, ref) => {
    const Component = multiline ? 'textarea' : 'input';
    
    return (
      <div className="w-full">
        {label && (
          <label className="caption-bold block mb-space-1 text-text-secondary">
            {label}
          </label>
        )}
        <Component
          ref={ref as any}
          className={cn(
            'w-full bg-bg-secondary rounded-radius-input text-body px-4 outline-none transition-all placeholder:text-text-tertiary focus:ring-1.5 focus:ring-accent',
            multiline ? 'py-3 min-h-[100px] resize-none' : 'h-12',
            className
          )}
          {...props as any}
        />
      </div>
    );
  }
);

Input.displayName = 'Input';
