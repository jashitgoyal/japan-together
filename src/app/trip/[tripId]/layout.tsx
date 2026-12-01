import React, { Suspense } from "react";
import { TripProvider } from "@/features/trips/trip-context";
import { AppShell } from "@/components/navigation/app-shell";

async function TripLayoutInner({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tripId: string }>;
}) {
  const { tripId } = await params;
  return (
    <TripProvider tripId={tripId}>
      <AppShell tripId={tripId}>{children}</AppShell>
    </TripProvider>
  );
}

export default function TripLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tripId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-ivory)] text-sm text-[var(--ink-muted)]">
          Loading Japan Together...
        </div>
      }
    >
      <TripLayoutInner params={params}>{children}</TripLayoutInner>
    </Suspense>
  );
}
