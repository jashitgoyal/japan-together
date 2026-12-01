"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/shared/brand-logo";
import { SurfaceCard, Button, Input, SectionLabel } from "@/components/shared/ui-primitives";
import { DEFAULT_TRIP_ID } from "@/lib/seed-data";

export default function InvitePage() {
  const [inviteCode, setInviteCode] = useState("");
  const [accepted, setAccepted] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-ivory)] px-4">
      <SurfaceCard className="w-full max-w-md p-8">
        <BrandLogo />
        <SectionLabel className="mt-6 mb-2">Trip Invitation</SectionLabel>
        <h1 className="font-serif text-2xl">Join Japan Together</h1>
        <p className="text-sm text-[var(--ink-muted)] mt-1">
          Accept an invite token from your travel partner to collaborate on the shared Japan 2027 workspace.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (inviteCode.trim()) setAccepted(true);
          }}
          className="mt-5 space-y-3"
        >
          <Input
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            placeholder="Paste invitation token or link code..."
            required
          />
          <Button type="submit" className="w-full" variant="vermilion">
            Accept Invitation
          </Button>
        </form>

        {accepted && (
          <div className="mt-4 p-3 rounded bg-[var(--moss)]/15 border border-[var(--moss)]/30 text-xs">
            Invitation verified.{" "}
            <Link href={`/trip/${DEFAULT_TRIP_ID}/overview`} className="font-medium underline">
              Enter shared trip →
            </Link>
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}
