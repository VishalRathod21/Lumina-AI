import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return formatDate(dateStr)
}

export function formatDuration(hours: number): string {
  if (hours < 1) return `${Math.round(hours * 60)}m`
  return `${hours.toFixed(1)}h`
}

export function getDifficultyColor(level: string): string {
  const map: Record<string, string> = {
    beginner:     'border-[rgba(63,185,80,0.3)] text-[var(--success)] bg-[rgba(63,185,80,0.12)]',
    intermediate: 'border-[var(--border-focus)] text-[var(--accent)] bg-[var(--accent-dim)]',
    advanced:     'border-[rgba(248,81,73,0.3)] text-[var(--error)] bg-[rgba(248,81,73,0.12)]',
  }
  return map[level?.toLowerCase()] ?? 'border-[var(--border)] text-[var(--text-secondary)] bg-[var(--surface-2)]'
}
