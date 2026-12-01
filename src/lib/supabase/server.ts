import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

function getPublicKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function isSupabaseServerConfigured(): boolean {
  const key = getPublicKey();
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      key &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("your-project-id") &&
      !key.includes("paste-your-")
  );
}

export async function createServerSupabaseClient() {
  if (!isSupabaseServerConfigured()) {
    return null;
  }
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    getPublicKey()!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Component context; middleware/route handlers handle writes
          }
        },
      },
    }
  );
}
