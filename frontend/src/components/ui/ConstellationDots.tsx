import React from 'react'

interface ConstellationDotsProps {
  size?: number
  className?: string
}

export const ConstellationDots: React.FC<ConstellationDotsProps> = ({ size = 24, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`text-zinc-950 ${className}`}
    >
      <circle cx="12" cy="4" r="2.2" fill="currentColor" className="animate-pulse" />
      <circle cx="20" cy="12" r="2.2" fill="currentColor" />
      <circle cx="12" cy="20" r="2.2" fill="currentColor" />
      <circle cx="4" cy="12" r="2.2" fill="currentColor" />
      <circle cx="12" cy="12" r="3.2" fill="currentColor" />
      
      <line x1="12" y1="4" x2="12" y2="20" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.4" />
      <line x1="4" y1="12" x2="20" y2="12" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.4" />
      <line x1="6.34" y1="6.34" x2="17.66" y2="17.66" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.25" />
      <line x1="17.66" y1="6.34" x2="6.34" y2="17.66" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.25" />
    </svg>
  )
}
