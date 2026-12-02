import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ tripId: string }> }
) {
  const { tripId } = await context.params;
  if (!tripId) {
    return NextResponse.json({ error: "Missing tripId" }, { status: 400 });
  }

  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase admin not configured" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("trip_workspaces")
    .select("state, updated_at")
    .eq("trip_id", tripId)
    .maybeSingle();

  if (error) {
    // 42P01 = undefined_table (migration 0002_trip_workspaces.sql not run yet)
    const status = error.code === "42P01" ? 503 : 500;
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status }
    );
  }

  if (!data) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(
    { state: data.state, updated_at: data.updated_at },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ tripId: string }> }
) {
  const { tripId } = await context.params;
  if (!tripId) {
    return NextResponse.json({ error: "Missing tripId" }, { status: 400 });
  }

  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase admin not configured" }, { status: 503 });
  }

  let body: { state?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body?.state || typeof body.state !== "object") {
    return NextResponse.json({ error: "Missing workspace state" }, { status: 400 });
  }

  const updatedAt = new Date().toISOString();
  const { error } = await supabase
    .from("trip_workspaces")
    .upsert(
      {
        trip_id: tripId,
        state: body.state,
        updated_at: updatedAt,
      },
      { onConflict: "trip_id" }
    );

  if (error) {
    const status = error.code === "42P01" ? 503 : 500;
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status }
    );
  }

  return NextResponse.json({ ok: true, updated_at: updatedAt });
}
