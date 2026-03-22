import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: "default" | "secondary" | "destructive" | "outline" | "success"
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
    const variants = {
        default: "border-transparent bg-rose-600 text-white hover:bg-rose-700",
        secondary: "border-transparent bg-slate-800 text-slate-50 hover:bg-slate-800/80",
        destructive: "border-transparent bg-red-900 text-red-50 hover:bg-red-900/80",
        success: "border-transparent bg-emerald-900 text-emerald-50 hover:bg-emerald-900/80",
        outline: "text-slate-50",
    }

    return (
        <div
            className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                variants[variant],
                className
            )}
            {...props}
        />
    )
}

export { Badge }
