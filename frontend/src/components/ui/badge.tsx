import * as React from "react"
import { cva } from "class-variance-authority"
import { cn } from "../../lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border border-transparent bg-zinc-950 text-white hover:bg-zinc-800",
        secondary:
          "border border-zinc-200 bg-zinc-100 text-zinc-900 hover:bg-zinc-200/80",
        outline: "border border-zinc-200 text-zinc-800 bg-white hover:bg-zinc-50",
        subtle: "border border-zinc-100 bg-zinc-50 text-zinc-600",
        success: "border border-emerald-200/60 bg-emerald-50 text-emerald-700",
        warning: "border border-amber-200/60 bg-amber-50 text-amber-700",
        destructive: "border border-red-200/60 bg-red-50 text-red-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "outline" | "subtle" | "success" | "warning" | "destructive"
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
