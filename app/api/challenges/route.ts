import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Difficulty, BugCategory } from "@/lib/types";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const difficulty = (searchParams.get("difficulty") ?? "beginner") as Difficulty;
  const bugType = searchParams.get("bug_type") as BugCategory | null;
  const exclude = searchParams.get("exclude")?.split(",").filter(Boolean) ?? [];

  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: () => {},
      },
    }
  );

  let query = supabase
    .from("challenges")
    .select("*")
    .eq("difficulty", difficulty)
    .order("created_at", { ascending: false });

  if (bugType) query = query.eq("bug_type", bugType);
  if (exclude.length > 0) query = query.not("id", "in", `(${exclude.join(",")})`);

  const { data, error } = await query.limit(10);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data || data.length === 0) {
    // Фоллбэк: любая задача той же сложности без фильтра bug_type
    const { data: fallback } = await supabase
      .from("challenges")
      .select("*")
      .eq("difficulty", difficulty)
      .limit(10);

    const pool = fallback ?? [];
    const challenge = pool[Math.floor(Math.random() * pool.length)] ?? null;
    return NextResponse.json({ challenge });
  }

  // Случайная из пула
  const challenge = data[Math.floor(Math.random() * data.length)];
  return NextResponse.json({ challenge });
}
