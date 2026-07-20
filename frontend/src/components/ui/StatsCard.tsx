import { LucideIcon } from "lucide-react"
import { Card } from "./card"
import { cn } from "../../lib/utils"

interface StatsCardProps {
  title: string
  value: string | number
  change?: string
  trend?: "up" | "down" | "neutral"
  icon: LucideIcon
  description?: string
  className?: string
}

export function StatsCard({
  title,
  value,
  change,
  trend = "neutral",
  icon: Icon,
  description,
  className
}: StatsCardProps) {
  return (
    <Card className={cn("p-6 hover:shadow-card-hover transition-all duration-200", className)}>
      <div className="flex items-center justify-between gap-4 mb-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{title}</span>
        <div className="h-9 w-9 rounded-xl bg-zinc-100 border border-zinc-200/80 flex items-center justify-center text-zinc-900">
          <Icon className="h-4 w-4 stroke-[2]" />
        </div>
      </div>
      
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-3xl font-extrabold text-zinc-950 tracking-tight">{value}</span>
        {change && (
          <span
            className={cn(
              "text-xs font-medium px-2 py-0.5 rounded-full border",
              trend === "up"
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : trend === "down"
                ? "bg-red-50 border-red-200 text-red-700"
                : "bg-zinc-100 border-zinc-200 text-zinc-600"
            )}
          >
            {change}
          </span>
        )}
      </div>

      {description && (
        <p className="text-xs text-zinc-400 mt-2 font-normal">{description}</p>
      )}
    </Card>
  )
}
