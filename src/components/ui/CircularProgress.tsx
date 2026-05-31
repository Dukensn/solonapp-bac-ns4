import React from 'react';
import { motion } from 'motion/react';

interface CircularProgressProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  emptyColor?: string;
}

export const CircularProgress = ({
  percentage,
  size = 64,
  strokeWidth = 5,
  color = 'currentColor',
  emptyColor = 'rgba(255,255,255,0.1)',
}: CircularProgressProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <svg width={size} height={size}>
      {/* Track */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="transparent"
        stroke={emptyColor}
        strokeWidth={strokeWidth}
      />
      {/* Progress */}
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="transparent"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        animate={{ strokeDashoffset: offset }}
        initial={{ strokeDashoffset: circumference }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        strokeLinecap="round"
      />
    </svg>
  );
};
