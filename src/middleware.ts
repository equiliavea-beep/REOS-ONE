import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["fr", "en", "es", "de", "it", "pt", "nl", "pl", "ar"];

/**
 * Middleware unique :
 * - rafraîchit la session Supabase (cookies) sur toutes les routes ;
 * - protège les espaces /dashboard : tout visiteur non authentifié est
 *   redirigé vers la page de connexion avec retour `next`.
 * Les API routes conservent leur propre vérification (cookie ou Bearer).
 */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseAnonKey) {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { pathname } = request.nextUrl;
    const isDashboard = /(^|\/)dashboard(\/|$)/.test(pathname);

    if (isDashboard && !user) {
      const segment = pathname.split("/")[1] ?? "";
      const locale = LOCALES.includes(segment) ? segment : "fr";
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = `/${locale}/auth/login`;
      loginUrl.search = "";
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return response;
}

export const config = {
  // Exclut les assets statiques et les fichiers avec extension (html, xml, txt, images…).
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|json|html|css|js|map|woff|woff2|ttf|eot)$).*)",
  ],
};
