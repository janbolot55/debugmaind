import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Маршруты, доступные без авторизации
const PUBLIC_PATHS = ["/", "/login", "/signup", "/auth/callback", "/train", "/arena", "/ghost"];

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Если Supabase не настроен — пропускаем всё (dev без .env)
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (
    !supabaseUrl ||
    !supabaseKey ||
    supabaseUrl === "your_supabase_project_url" ||
    supabaseKey === "your_supabase_anon_key"
  ) {
    return NextResponse.next();
  }

  // Supabase настроен — проверяем сессию через cookie
  try {
    const { createServerClient } = await import("@supabase/ssr");

    let response = NextResponse.next({ request: { headers: request.headers } });

    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request: { headers: request.headers } });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const { data: { user } } = await supabase.auth.getUser();

    const isPublic = PUBLIC_PATHS.some(
      (p) => path === p || path.startsWith(p + "/")
    );

    // Незалогиненный → защищённый маршрут → /login
    if (!user && !isPublic) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("redirectTo", path);
      return NextResponse.redirect(url);
    }

    // Залогиненный → /login или /signup → /dashboard
    if (user && (path === "/login" || path === "/signup")) {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      return NextResponse.redirect(url);
    }

    return response;
  } catch {
    // Ошибка инициализации Supabase — пропускаем без редиректов
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
