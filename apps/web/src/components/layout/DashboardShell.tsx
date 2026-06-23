import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type DashboardShellProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function DashboardShell({
  children,
  className,
  ...props
}: DashboardShellProps) {
  return (
    <div className={cn("min-h-screen bg-zinc-50", className)} {...props}>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-8">
        {children}
      </div>
    </div>
  );
}
