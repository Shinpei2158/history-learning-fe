import * as React from "react";
import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  circle?: boolean; // nếu muốn skeleton tròn (avatar)
}

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, circle = false, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "animate-pulse bg-gray-200 dark:bg-gray-700",
        circle && "rounded-full",
        !circle && "rounded-lg",
        className
      )}
      {...props}
    />
  )
);

Skeleton.displayName = "Skeleton";
