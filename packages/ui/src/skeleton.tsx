import * as React from "react";
import { cn } from "@cpxindo/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> { }

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
    ({ className, ...props }, ref) => (
        <div
            ref={ref}
            className={cn(
                "animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800",
                className
            )}
            {...props}
        />
    )
);

Skeleton.displayName = "Skeleton";

// Pre-made skeleton components for common use cases
const SkeletonText = ({ lines = 3 }: { lines?: number }) => (
    <div className="space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
            <Skeleton
                key={i}
                className="h-4"
                style={{ width: i === lines - 1 ? "60%" : "100%" }}
            />
        ))}
    </div>
);

const SkeletonCard = () => (
    <div className="space-y-3">
        <Skeleton className="h-48 w-full" />
        <div className="space-y-2 p-3">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-6 w-1/3" />
        </div>
    </div>
);

const SkeletonAvatar = ({ size = "md" }: { size?: "sm" | "md" | "lg" }) => {
    const sizes = {
        sm: "h-8 w-8",
        md: "h-10 w-10",
        lg: "h-14 w-14",
    };
    return <Skeleton className={cn("rounded-full", sizes[size])} />;
};

export { Skeleton, SkeletonText, SkeletonCard, SkeletonAvatar };
