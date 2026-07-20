import React from 'react'

interface ProgressRingProps {
  progress: number
  size?: number
  strokeWidth?: number
  className?: string
  showText?: boolean
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress,
  size = 44,
  strokeWidth = 3.5,
  className = '',
  showText = false,
}) => {
  const normalizedProgress = Math.min(100, Math.max(0, progress))
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const strokeDashoffset = circumference - (normalizedProgress / 100) * circumference

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-zinc-200"
          fill="transparent"
        />
        {/* Progress Indicator */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="text-zinc-950 transition-all duration-500 ease-out"
        />
      </svg>
      {showText && (
        <span className="absolute font-sans text-[10px] font-bold text-zinc-950">
          {Math.round(normalizedProgress)}%
        </span>
      )}
    </div>
  )
}
