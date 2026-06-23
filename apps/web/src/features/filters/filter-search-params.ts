import { parseAsString } from "nuqs";
import {
  DEFAULT_DASHBOARD_FROM,
  DEFAULT_DASHBOARD_GRANULARITY,
  DEFAULT_DASHBOARD_TO,
} from "./dashboard-defaults";

export const dashboardSearchParams = {
  assetType: parseAsString,
  algorithm: parseAsString,
  severity: parseAsString,
  from: parseAsString.withDefault(DEFAULT_DASHBOARD_FROM),
  to: parseAsString.withDefault(DEFAULT_DASHBOARD_TO),
  granularity: parseAsString.withDefault(DEFAULT_DASHBOARD_GRANULARITY),
  cursor: parseAsString,
} as const;
