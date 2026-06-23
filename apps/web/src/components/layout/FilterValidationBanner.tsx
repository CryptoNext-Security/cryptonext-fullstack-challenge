type FilterValidationBannerProps = {
  ignoredParams: string[];
  filterErrors: string[];
};

export function FilterValidationBanner({
  ignoredParams,
  filterErrors,
}: FilterValidationBannerProps) {
  if (ignoredParams.length === 0 && filterErrors.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      {ignoredParams.length > 0 ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Some URL filters were reset to defaults because they are invalid:{" "}
          {ignoredParams.join(", ")}.
        </div>
      ) : null}
      {filterErrors.map((error) => (
        <div
          key={error}
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          {error}
        </div>
      ))}
    </div>
  );
}
