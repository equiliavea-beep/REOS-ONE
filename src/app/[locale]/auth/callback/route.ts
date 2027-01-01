import { createServerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Empêche les open-redirects : n'autorise que des chemins relatifs
 * strictement internes (pas de `//host`, `/\host`, ou URL absolue).
 */
function safeNextPath(raw: string | null): string {
  const fallback = '/dashboard';
  if (!raw) return fallback;
  if (!raw.startsWith('/')) return fallback;
  if (raw.startsWith('//') || raw.startsWith('/\\')) return fallback;
  if (/[\r\n]/.test(raw)) return fallback;
  try {
    // Vérifie que le chemin reste sur la même origine après normalisation.
    const url = new URL(raw, 'https://reosone.cloud');
    if (url.origin !== 'https://reosone.cloud') return fallback;
    return `${url.pathname}${url.search}${url.hash}` || fallback;
  } catch {
    return fallback;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = safeNextPath(searchParams.get('next'));
  const type = searchParams.get('type');
  const locale = searchParams.get('locale') === 'en' ? 'en' : 'fr';

  if (code) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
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
              // The `setAll` method was called from a Server Component.
              // This can be ignored if you have middleware refreshing
              // user sessions.
            }
          },
        },
      }
    );

    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Handle different auth flows
      if (type === 'recovery') {
        return NextResponse.redirect(`${origin}/${locale}/auth/update-password?code=${code}`);
      }

      if (type === 'signup' || type === 'email_change') {
        return NextResponse.redirect(`${origin}/${locale}/auth/verify-email?verified=true`);
      }

      // Redirection interne unique (l'hôte est celui de la requête, jamais
      // un en-tête x-forwarded-host contrôlable par le client).
      // `next` peut déjà être préfixé par la locale (/fr/dashboard) :
      // ne pas dupliquer le préfixe.
      const target = next.startsWith(`/${locale}/`) ? next : `/${locale}${next}`;
      return NextResponse.redirect(`${origin}${target}`);
    }
  }

  // Return to auth page with error
  return NextResponse.redirect(`${origin}/${locale}/auth/login?error=auth_failed`);
}