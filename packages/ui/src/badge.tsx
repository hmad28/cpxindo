import * as React from "react";
import { cn } from "@cpxindo/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: "default" | "secondary" | "success" | "warning" | "destructive" | "outline";
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
    ({ className, variant = "default", ...props }, ref) => {
        const variants = {
            default:
                "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
            secondary:
                "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
            success:
                "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
            warning:
                "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
            destructive:
                "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
            outline:
                "border border-current bg-transparent",
        };

        return (
            <span
                ref={ref}
                className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                    variants[variant],
                    className
                )}
                {...props}
            />
        );
    }
);

Badge.displayName = "Badge";

export { Badge };
