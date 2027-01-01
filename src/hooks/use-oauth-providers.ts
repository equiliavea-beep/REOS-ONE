"use client";

import { useEffect, useState } from "react";

export interface OAuthProviders {
  google: boolean;
  azure: boolean;
}

const DISABLED: OAuthProviders = { google: false, azure: false };

/**
 * Lit la configuration publique d'authentification Supabase et indique
 * quels fournisseurs OAuth sont réellement activés. Évite d'afficher des
 * boutons (Google / Microsoft) qui échoueraient côté Supabase.
 */
export function useOAuthProviders(): OAuthProviders {
  const [providers, setProviders] = useState<OAuthProviders>(DISABLED);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey) return;

    let active = true;
    fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: anonKey },
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((settings) => {
        if (!active || !settings?.external) return;
        setProviders({
          google: Boolean(settings.external.google),
          azure: Boolean(settings.external.azure),
        });
      })
      .catch(() => {
        // En cas d'indisponibilité, on garde les boutons masqués (comportement sûr).
      });

    return () => {
      active = false;
    };
  }, []);

  return providers;
}
