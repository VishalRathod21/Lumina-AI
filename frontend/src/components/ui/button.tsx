import * as React from "react"
import { cva } from "class-variance-authority"
import { cn } from "../../lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 disabled:pointer-events-none disabled:opacity-40 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-zinc-950 text-white shadow-button-primary hover:bg-zinc-800",
        secondary:
          "bg-white border border-zinc-200/90 text-zinc-900 shadow-subtle hover:bg-zinc-50 hover:border-zinc-300",
        outline:
          "border border-zinc-200 bg-transparent text-zinc-900 hover:bg-zinc-100 hover:text-zinc-950",
        ghost:
          "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
        link: "text-zinc-950 underline-offset-4 hover:underline",
        destructive:
          "bg-red-600 text-white shadow-sm hover:bg-red-700",
        subtle:
          "bg-zinc-100 text-zinc-900 hover:bg-zinc-200/80",
      },
      size: {
        default: "h-10 px-4 py-2 text-sm",
        xs: "h-7 rounded-lg px-2.5 text-xs",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-6 text-base font-semibold",
        xl: "h-14 rounded-2xl px-8 text-base font-semibold",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "secondary" | "outline" | "ghost" | "link" | "destructive" | "subtle"
  size?: "default" | "xs" | "sm" | "lg" | "xl" | "icon"
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
