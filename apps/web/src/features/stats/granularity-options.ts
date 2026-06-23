import type { StatsGranularity } from "@cryptonext/contracts";

type GranularityOption = {
  value: StatsGranularity;
  label: string;
};

export const granularityOptions: GranularityOption[] = [
  { value: "day", label: "Day" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];

export const granularityChartTitle: Record<StatsGranularity, string> = {
  day: "Events per day by severity",
  month: "Events per month by severity",
  year: "Events per year by severity",
};
