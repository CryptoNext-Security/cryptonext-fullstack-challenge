import type { StatsGranularity } from "@cryptonext/contracts";
import { MAX_CHART_BUCKETS } from "@cryptonext/contracts";
import { granularityOptions } from "@/features/stats/granularity-options";

type ActivePeriodBannerProps = {
  from: string;
  to: string;
  granularity: StatsGranularity;
  coarsened: boolean;
};

const granularityLabelByValue = Object.fromEntries(
  granularityOptions.map((option) => [option.value, option.label]),
) as Record<StatsGranularity, string>;

export function ActivePeriodBanner({
  from,
  to,
  granularity,
  coarsened,
}: ActivePeriodBannerProps) {
  const granularityLabel = granularityLabelByValue[granularity];

  return (
    <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-950">
      <p>
        Active period: <span className="font-medium">{from}</span> →{" "}
        <span className="font-medium">{to}</span> · Chart granularity:{" "}
        <span className="font-medium">{granularityLabel}</span>
      </p>
      {coarsened ? (
        <p className="mt-1 text-sky-800">
          Day view exceeds {MAX_CHART_BUCKETS} days — monthly granularity was
          applied automatically.
        </p>
      ) : (
        <p className="mt-1 text-sky-800">
          Table, KPIs, and chart use the same filters and date range.
        </p>
      )}
    </div>
  );
}
