import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { BugCategory } from "@/lib/types";

interface AttemptBody {
  challenge_id: string;
  clicked_line: number;
  user_explanation: string;
  reasoning_score: number;
  fixed: boolean;
  response_time_ms: number;
  bug_type: BugCategory;
  xp_gained: number;
}

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (list) => {
          try { list.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); }
          catch {}
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body: AttemptBody = await req.json();

  // 1. Сохранить попытку
  const { error: attemptErr } = await supabase.from("attempts").insert({
    user_id: user.id,
    challenge_id: body.challenge_id,
    clicked_line: body.clicked_line,
    user_explanation: body.user_explanation,
    reasoning_score: body.reasoning_score,
    fixed: body.fixed,
    response_time_ms: body.response_time_ms,
  });

  if (attemptErr) {
    return NextResponse.json({ error: attemptErr.message }, { status: 500 });
  }

  // 2. Обновить XP пользователя
  if (body.xp_gained > 0) {
    await supabase.rpc("increment_xp", {
      user_id: user.id,
      amount: body.xp_gained,
    }).then(() => {});
    // Фоллбэк если RPC не существует
    const { data: userData } = await supabase
      .from("users")
      .select("xp, streak")
      .eq("id", user.id)
      .single();

    if (userData) {
      await supabase
        .from("users")
        .update({ xp: userData.xp + body.xp_gained })
        .eq("id", user.id);
    }
  }

  // 3. Обновить Fear Map для данной категории
  const confidenceDelta = body.fixed
    ? Math.round(body.reasoning_score * 0.3)
    : -5;

  const { data: existing } = await supabase
    .from("fear_map")
    .select("*")
    .eq("user_id", user.id)
    .eq("bug_type", body.bug_type)
    .single();

  if (existing) {
    const newConf = Math.max(0, Math.min(100, existing.confidence_score + confidenceDelta));
    await supabase
      .from("fear_map")
      .update({
        confidence_score: newConf,
        fear_score: 100 - newConf,
        avoidance_count: body.fixed ? existing.avoidance_count : existing.avoidance_count + 1,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", user.id)
      .eq("bug_type", body.bug_type);
  } else {
    const initial = 50 + confidenceDelta;
    await supabase.from("fear_map").insert({
      user_id: user.id,
      bug_type: body.bug_type,
      confidence_score: Math.max(0, Math.min(100, initial)),
      fear_score: 100 - Math.max(0, Math.min(100, initial)),
      avoidance_count: body.fixed ? 0 : 1,
    });
  }

  return NextResponse.json({ ok: true });
}
