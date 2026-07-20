import * as React from "react"
import { Sparkles } from "lucide-react"
import { Button } from "./button"
import { cn } from "../../lib/utils"

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center p-12 rounded-3xl border border-dashed border-zinc-200 bg-zinc-50/50 my-6",
        className
      )}
    >
      <div className="h-12 w-12 rounded-2xl bg-white border border-zinc-200 shadow-subtle flex items-center justify-center text-zinc-900 mb-4">
        {icon || <Sparkles className="h-6 w-6 stroke-[1.5]" />}
      </div>
      <h3 className="text-base font-semibold text-zinc-950 mb-1">{title}</h3>
      <p className="text-sm text-zinc-500 max-w-sm mb-6 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="default" size="sm" className="gap-2">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{actionLabel}</span>
        </Button>
      )}
    </div>
  )
}
