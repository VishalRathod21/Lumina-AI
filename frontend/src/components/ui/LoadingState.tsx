import { Loader2 } from "lucide-react"
import { cn } from "../../lib/utils"

interface LoadingStateProps {
  message?: string
  className?: string
  size?: "sm" | "md" | "lg"
}

export function LoadingState({
  message = "Loading intelligence...",
  className,
  size = "md"
}: LoadingStateProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8"
  }

  return (
    <div className={cn("flex flex-col items-center justify-center p-12 text-center", className)}>
      <div className="flex items-center justify-center rounded-2xl bg-zinc-50 border border-zinc-200/80 p-4 shadow-subtle mb-4">
        <Loader2 className={cn("animate-spin text-zinc-900", sizeClasses[size])} />
      </div>
      <p className="text-sm font-medium text-zinc-600 animate-pulse">{message}</p>
    </div>
  )
}
