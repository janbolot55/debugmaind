import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { SquadRole } from "@/lib/types";

function randomCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

// POST /api/squad — создать сессию или присоединиться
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

  const body = await req.json();
  const action: "create" | "join" | "matchmaking" = body.action;

  if (action === "create") {
    // Подобрать случайную задачу intermediate+
    const { data: challenge } = await supabase
      .from("challenges")
      .select("id")
      .in("difficulty", ["intermediate", "senior"])
      .limit(20);

    const pool = challenge ?? [];
    const picked = pool[Math.floor(Math.random() * pool.length)];

    const inviteCode = randomCode();
    const { data: session, error } = await supabase
      .from("squad_sessions")
      .insert({
        challenge_id: picked?.id ?? null,
        player1_id: user.id,
        roles_json: { [user.id]: body.role as SquadRole },
        invite_code: inviteCode,
        result: "pending",
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ session, invite_code: inviteCode });
  }

  if (action === "join") {
    const { data: session } = await supabase
      .from("squad_sessions")
      .select("*")
      .eq("invite_code", body.invite_code)
      .eq("result", "pending")
      .single();

    if (!session) {
      return NextResponse.json({ error: "Session not found or already started" }, { status: 404 });
    }

    // Найти свободный слот
    const slots = ["player2_id", "player3_id", "player4_id"] as const;
    const freeSlot = slots.find((s) => !session[s]);

    if (!freeSlot) {
      return NextResponse.json({ error: "Session is full" }, { status: 400 });
    }

    const roles = session.roles_json as Record<string, SquadRole>;
    const { data: updated, error } = await supabase
      .from("squad_sessions")
      .update({
        [freeSlot]: user.id,
        roles_json: { ...roles, [user.id]: body.role as SquadRole },
      })
      .eq("id", session.id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ session: updated });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}

// GET /api/squad?session_id=... — получить состояние сессии
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("session_id");

  if (!sessionId) {
    return NextResponse.json({ error: "session_id required" }, { status: 400 });
  }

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

  const { data: session, error } = await supabase
    .from("squad_sessions")
    .select("*, challenges(*)")
    .eq("id", sessionId)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  return NextResponse.json({ session });
}
