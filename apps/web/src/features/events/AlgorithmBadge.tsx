import type { Algorithm } from "@cryptonext/contracts";
import { Badge } from "@/components/ui/Badge";

type AlgorithmBadgeProps = {
  algorithm: Algorithm | null;
};

export function AlgorithmBadge({ algorithm }: AlgorithmBadgeProps) {
  if (!algorithm) {
    return <span className="text-zinc-400">—</span>;
  }

  return <Badge variant="algorithm">{algorithm}</Badge>;
}
