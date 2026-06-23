import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "info" | "warning" | "critical" | "algorithm";
};

const variantStyles: Record<NonNullable<BadgeProps["variant"]>, string> = {
  default: "bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-200",
  info: "bg-sky-50 text-sky-800 ring-1 ring-inset ring-sky-200",
  warning: "bg-amber-50 text-amber-900 ring-1 ring-inset ring-amber-200",
  critical: "bg-red-50 text-red-800 ring-1 ring-inset ring-red-200",
  algorithm: "bg-violet-50 text-violet-900 ring-1 ring-inset ring-violet-200 font-mono",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
        variantStyles[variant],
        className,
      )}
      {...props}
    />
  );
}
