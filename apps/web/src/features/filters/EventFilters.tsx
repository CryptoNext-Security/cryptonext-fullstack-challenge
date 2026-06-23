"use client";

import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useQueryStates } from "nuqs";
import {
  algorithmOptions,
  assetTypeOptions,
  severityOptions,
} from "./filter-options";
import { granularityOptions } from "@/features/stats/granularity-options";
import { countActiveFilters } from "./count-active-filters";
import {
  DEFAULT_DASHBOARD_FROM,
  DEFAULT_DASHBOARD_GRANULARITY,
  DEFAULT_DASHBOARD_TO,
} from "./dashboard-defaults";
import { dashboardSearchParams } from "./filter-search-params";

export function EventFilters() {
  const [filters, setFilters] = useQueryStates(dashboardSearchParams, {
    history: "replace",
    shallow: false,
  });

  const activeFilterCount = countActiveFilters(filters);

  const updateFilters = (values: Partial<typeof filters>): void => {
    void setFilters({
      ...values,
      cursor: null,
    });
  };

  const clearAllFilters = (): void => {
    void setFilters({
      assetType: null,
      algorithm: null,
      severity: null,
      from: DEFAULT_DASHBOARD_FROM,
      to: DEFAULT_DASHBOARD_TO,
      granularity: DEFAULT_DASHBOARD_GRANULARITY,
      cursor: null,
    });
  };

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-zinc-900">Filters</h2>
          {activeFilterCount > 0 ? (
            <Badge variant="default">{activeFilterCount} active</Badge>
          ) : null}
        </div>
        {activeFilterCount > 0 ? (
          <Button variant="secondary" onClick={clearAllFilters}>
            Reset filters
          </Button>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">Asset type</span>
          <Select
            value={filters.assetType ?? ""}
            onChange={(event) =>
              updateFilters({
                assetType: event.target.value || null,
              })
            }
          >
            <option value="">All</option>
            {assetTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">Algorithm</span>
          <Select
            value={filters.algorithm ?? ""}
            onChange={(event) =>
              updateFilters({
                algorithm: event.target.value || null,
              })
            }
          >
            <option value="">All</option>
            {algorithmOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">Severity</span>
          <Select
            value={filters.severity ?? ""}
            onChange={(event) =>
              updateFilters({
                severity: event.target.value || null,
              })
            }
          >
            <option value="">All</option>
            {severityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">Chart granularity</span>
          <Select
            value={filters.granularity}
            onChange={(event) =>
              updateFilters({
                granularity: event.target.value,
              })
            }
          >
            {granularityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">From</span>
          <Input
            type="date"
            value={filters.from}
            onChange={(event) =>
              updateFilters({
                from: event.target.value || DEFAULT_DASHBOARD_FROM,
              })
            }
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-zinc-700">To</span>
          <Input
            type="date"
            value={filters.to}
            onChange={(event) =>
              updateFilters({
                to: event.target.value || DEFAULT_DASHBOARD_TO,
              })
            }
          />
        </label>
      </div>
    </Card>
  );
}
