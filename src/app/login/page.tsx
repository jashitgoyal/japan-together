"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/shared/brand-logo";
import { SurfaceCard, Button, Input, SectionLabel } from "@/components/shared/ui-primitives";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { DEFAULT_TRIP_ID } from "@/lib/seed-data";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const supabaseReady = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabaseReady) return;
    setLoading(true);
    setMessage(null);
    const supabase = createClient();
    if (!supabase) return;

    const { error } =
      mode === "signin"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });

    setLoading(false);
    if (error) {
      setMessage(error.message);
    } else {
      setMessage(
        mode === "signup"
          ? "Account created. Check your email for verification or open your trip workspace."
          : "Signed in! Redirecting to workspace..."
      );
      if (mode === "signin") {
        window.location.href = `/trip/${DEFAULT_TRIP_ID}/overview`;
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-ivory)] px-4">
      <SurfaceCard className="w-full max-w-md p-8">
        <BrandLogo />
        <p className="text-xs text-[var(--ink-muted)] mt-2">
          Two travellers. One journey. Everything in place.
        </p>

        <div className="mt-6 pt-6 border-t border-[var(--border-soft)]">
          <SectionLabel className="mb-3">
            {mode === "signin" ? "Sign in to shared trip" : "Create collaborator account"}
          </SectionLabel>

          {!supabaseReady && (
            <div className="mb-4 p-3 rounded border border-amber-500/30 bg-amber-500/10 text-xs text-amber-800 dark:text-amber-300">
              Supabase environment variables are not configured yet. You can continue using the full
              offline-first local workspace immediately, or add your Supabase keys to <code>.env.local</code> for cloud sync.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs text-[var(--ink-muted)] mb-1">Email</label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={!supabaseReady}
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--ink-muted)] mb-1">Password</label>
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={!supabaseReady}
              />
            </div>
            {message && <p className="text-xs text-[var(--vermilion)]">{message}</p>}
            <Button type="submit" className="w-full" disabled={!supabaseReady || loading}>
              {loading ? "Please wait..." : mode === "signin" ? "Sign In" : "Create Account"}
            </Button>
          </form>

          <div className="mt-4 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              className="text-[var(--indigo-deep)] hover:underline cursor-pointer"
            >
              {mode === "signin" ? "Need an account? Sign up" : "Already have an account? Sign in"}
            </button>
            <Link href={`/trip/${DEFAULT_TRIP_ID}/overview`} className="text-[var(--vermilion)] font-medium hover:underline">
              Open workspace →
            </Link>
          </div>
        </div>
      </SurfaceCard>
    </div>
  );
}
