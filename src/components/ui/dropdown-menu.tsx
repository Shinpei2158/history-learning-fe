"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface DropdownMenuContextType {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const DropdownMenuContext = React.createContext<DropdownMenuContextType | null>(
  null
);

function useDropdownMenuContext() {
  const ctx = React.useContext(DropdownMenuContext);
  if (!ctx)
    throw new Error(
      "DropdownMenu components must be used inside <DropdownMenu>"
    );
  return ctx;
}

// ------------------- DropdownMenu -------------------
export function DropdownMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  return (
    <DropdownMenuContext.Provider value={{ open, setOpen }}>
      <div className="relative inline-block text-left">{children}</div>
    </DropdownMenuContext.Provider>
  );
}

// ------------------- DropdownMenuTrigger -------------------
interface DropdownMenuTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

export const DropdownMenuTrigger = React.forwardRef<
  HTMLButtonElement,
  DropdownMenuTriggerProps
>(({ children, asChild = false, className, ...props }, ref) => {
  const { open, setOpen } = useDropdownMenuContext();

  if (asChild && React.isValidElement(children)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const child = children as React.ReactElement<any>;

    return React.cloneElement(child, {
      ...props,
      onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
        setOpen(!open);
        child.props.onClick?.(e);
      },
    });
  }

  return (
    <button
      type="button"
      ref={ref}
      className={cn(
        "inline-flex justify-center items-center rounded-md border border-gray-300 px-3 py-2 bg-white text-sm font-medium shadow-sm hover:bg-gray-50 focus:outline-none",
        className
      )}
      onClick={() => setOpen(!open)}
      {...props}
    >
      {children}
    </button>
  );
});
DropdownMenuTrigger.displayName = "DropdownMenuTrigger";

// ------------------- DropdownMenuContent -------------------
interface DropdownMenuContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  align?: "start" | "center" | "end";
  forceMount?: boolean;
}

export const DropdownMenuContent = React.forwardRef<
  HTMLDivElement,
  DropdownMenuContentProps
>(
  (
    { children, className, align = "start", forceMount = false, ...props },
    ref
  ) => {
    const { open } = useDropdownMenuContext();

    if (!open && !forceMount) return null;

    let alignClass = "left-0";
    if (align === "center") alignClass = "left-1/2 -translate-x-1/2";
    if (align === "end") alignClass = "right-0";

    return (
      <div
        ref={ref}
        className={cn(
          "absolute mt-2 w-56 rounded-md border border-gray-200 bg-white shadow-lg z-50",
          alignClass,
          className
        )}
        {...props}
      >
        <div className="py-1">{children}</div>
      </div>
    );
  }
);
DropdownMenuContent.displayName = "DropdownMenuContent";

// ------------------- DropdownMenuItem -------------------
interface DropdownMenuItemProps extends React.HTMLAttributes<HTMLDivElement> {
  onClick?: () => void;
  asChild?: boolean;
}

export const DropdownMenuItem = React.forwardRef<
  HTMLDivElement,
  DropdownMenuItemProps
>(({ children, className, onClick, asChild = false, ...props }, ref) => {
  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<
      React.HTMLAttributes<HTMLElement>
    >;

    return React.cloneElement(child, {
      ...props,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onClick: (e: React.MouseEvent<any>) => {
        if (onClick) onClick();
        child.props.onClick?.(e);
      },
    });
  }

  return (
    <div
      ref={ref}
      className={cn(
        "cursor-pointer px-4 py-2 text-sm text-gray-700 hover:bg-gray-100",
        className
      )}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
});

DropdownMenuItem.displayName = "DropdownMenuItem";

// ------------------- DropdownMenuLabel -------------------
export const DropdownMenuLabel = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ children, className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("px-4 py-1 text-xs text-gray-500 uppercase", className)}
    {...props}
  >
    {children}
  </div>
));
DropdownMenuLabel.displayName = "DropdownMenuLabel";

// ------------------- DropdownMenuSeparator -------------------
export const DropdownMenuSeparator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("my-1 h-px bg-gray-200", className)}
    {...props}
  />
));
DropdownMenuSeparator.displayName = "DropdownMenuSeparator";
