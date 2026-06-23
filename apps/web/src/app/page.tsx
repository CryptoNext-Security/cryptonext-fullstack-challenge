import { Suspense } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { DashboardPageContent } from "./dashboard-content";

export default function HomePage() {
  return (
    <DashboardShell>
      <PageHeader
        title="Cryptonext Events Dashboard"
        description="Monitor cryptographic events, filter by asset metadata, and explore daily trends."
      />
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-72 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        }
      >
        <DashboardPageContent />
      </Suspense>
    </DashboardShell>
  );
}
