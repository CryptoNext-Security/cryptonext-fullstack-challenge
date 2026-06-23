"use client";

import { useEffect, type ReactNode } from "react";
import type { EventDto } from "@cryptonext/contracts";
import { Button } from "@/components/ui/Button";
import { AlgorithmBadge } from "./AlgorithmBadge";
import { SeverityBadge } from "./SeverityBadge";
import { assetTypeOptions } from "@/features/filters/filter-options";

type EventDetailSheetProps = {
  event: EventDto | null;
  onClose: () => void;
};

const assetTypeLabelByValue = Object.fromEntries(
  assetTypeOptions.map((option) => [option.value, option.label]),
);

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-3 border-b border-zinc-100 py-3 text-sm last:border-b-0">
      <dt className="font-medium text-zinc-500">{label}</dt>
      <dd className="text-zinc-900">{children}</dd>
    </div>
  );
}

export function EventDetailSheet({ event, onClose }: EventDetailSheetProps) {
  useEffect(() => {
    if (!event) {
      return;
    }

    const handleKeyDown = (keyboardEvent: KeyboardEvent): void => {
      if (keyboardEvent.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [event, onClose]);

  if (!event) {
    return null;
  }

  const assetTypeLabel =
    assetTypeLabelByValue[event.assetType] ?? event.assetType;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close event details"
        className="absolute inset-0 bg-zinc-900/30"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-detail-title"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-6 py-5">
          <div>
            <h2
              id="event-detail-title"
              className="text-lg font-semibold text-zinc-900"
            >
              Event details
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Full context for investigation
            </p>
          </div>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>

        <dl className="flex-1 overflow-y-auto px-6">
          <DetailRow label="Asset ID">
            <span className="font-mono text-sm break-all">{event.assetId}</span>
          </DetailRow>
          <DetailRow label="Asset type">{assetTypeLabel}</DetailRow>
          <DetailRow label="Algorithm">
            <AlgorithmBadge algorithm={event.algorithm} />
          </DetailRow>
          <DetailRow label="Severity">
            <SeverityBadge severity={event.severity} />
          </DetailRow>
          <DetailRow label="Event type">
            {event.eventType ?? "—"}
          </DetailRow>
          <DetailRow label="Source IP">
            <span className="font-mono text-sm">{event.sourceIp}</span>
          </DetailRow>
          <DetailRow label="Observed at">
            {new Date(event.observedAt).toLocaleString()}
          </DetailRow>
          <DetailRow label="Event ID">
            <span className="font-mono text-xs break-all text-zinc-600">
              {event.id}
            </span>
          </DetailRow>
        </dl>
      </aside>
    </div>
  );
}
