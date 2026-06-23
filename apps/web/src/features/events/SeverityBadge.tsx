import type { Severity } from "@cryptonext/contracts";
import { Badge } from "@/components/ui/Badge";
import { severityOptions } from "@/features/filters/filter-options";

const severityVariant: Record<Severity, "info" | "warning" | "critical"> = {
  info: "info",
  warning: "warning",
  critical: "critical",
};

const severityLabelByValue = Object.fromEntries(
  severityOptions.map((option) => [option.value, option.label]),
) as Record<Severity, string>;

type SeverityBadgeProps = {
  severity: Severity | null;
};

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  if (!severity) {
    return <span className="text-zinc-400">—</span>;
  }

  return (
    <Badge variant={severityVariant[severity]}>
      {severityLabelByValue[severity]}
    </Badge>
  );
}
