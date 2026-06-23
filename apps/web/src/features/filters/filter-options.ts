import {
  algorithmSchema,
  assetTypeSchema,
  severitySchema,
  type Algorithm,
  type AssetType,
  type Severity,
} from "@cryptonext/contracts";

type FilterOption<T extends string> = {
  value: T;
  label: string;
};

const assetTypeLabels: Record<AssetType, string> = {
  certificate: "Certificate",
  "ssh-key": "SSH key",
  "api-key": "API key",
};

const severityLabels: Record<Severity, string> = {
  info: "Info",
  warning: "Warning",
  critical: "Critical",
};

export const assetTypeOptions: FilterOption<AssetType>[] =
  assetTypeSchema.options.map((value) => ({
    value,
    label: assetTypeLabels[value],
  }));

export const algorithmOptions: FilterOption<Algorithm>[] =
  algorithmSchema.options.map((value) => ({
    value,
    label: value,
  }));

export const severityOptions: FilterOption<Severity>[] =
  severitySchema.options.map((value) => ({
    value,
    label: severityLabels[value],
  }));
