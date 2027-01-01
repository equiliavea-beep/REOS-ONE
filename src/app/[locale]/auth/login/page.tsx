"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { safeInternalPath } from "@/lib/safe-redirect";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Mail, Lock, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useOAuthProviders } from "@/hooks/use-oauth-providers";

export default function LoginPage() {
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = useTranslations("auth.login");
  const common = useTranslations("common");
  const oauth = useOAuthProviders();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const callbackUrl = safeInternalPath(
    searchParams.get("callbackUrl") || searchParams.get("next"),
    `/${locale}/dashboard`
  );

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        if (authError.message.includes("Invalid login credentials")) {
          setError(t("error_invalid"));
        } else if (authError.message.includes("locked")) {
          setError(t("error_locked"));
        } else {
          setError(authError.message);
        }
        return;
      }

      if (data.user) {
        setSuccess("Connexion réussie ! Redirection...");
        // Navigation complète : garantit que les cookies de session sont
        // envoyés au middleware avant l'accès au dashboard.
        window.location.assign(callbackUrl);
      }
    } catch (err) {
      setError(common("error"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthLogin = async (provider: "google" | "azure") => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/${locale}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (err) {
      setError(common("error"));
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-warm-parchment px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href={`/${locale}`} className="mb-6 inline-block" aria-label="REOS ONE — accueil">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-reosone-h96.png"
              alt="REOS ONE — The Complete Real Estate Operating System"
              className="mx-auto h-16 w-auto object-contain"
            />
          </Link>
          <h1 className="font-modernera text-3xl font-bold text-walnut-shell mb-2">{t("title")}</h1>
          <p className="text-obsidian/60">{t("subtitle")}</p>
        </div>

        <Card className="bg-white border-obsidian/10">
          <CardHeader className="pb-4">
            <CardTitle className="font-modernera text-2xl text-walnut-shell">{t("title")}</CardTitle>
            <CardDescription className="text-obsidian/60">{t("subtitle")}</CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {error && (
              <div className="p-3 rounded-[8px] bg-obsidian/5 border border-obsidian/10 text-sm text-obsidian/70 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-obsidian/50" />
                {error}
              </div>
            )}

            {success && (
              <div className="p-3 rounded-[8px] bg-amber-glow/10 border border-amber-glow/30 text-sm text-walnut-shell flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-amber-glow" />
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-walnut-shell">
                  {t("email")}
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-obsidian/40" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vous@entreprise.com"
                    className="pl-10"
                    required
                    autoComplete="email"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-medium text-walnut-shell">
                    {t("password")}
                  </Label>
                  <Link href={`/${locale}/auth/reset-password`} className="text-sm text-amber-glow hover:underline">
                    {t("forgot")}
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-obsidian/40" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-10 pr-10"
                    required
                    autoComplete="current-password"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-obsidian/40 hover:text-walnut-shell transition-colors"
                    aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember"
                    checked={remember}
                    onCheckedChange={(checked) => setRemember(checked)}
                    className="data-[state=checked]:bg-walnut-shell data-[state=checked]:border-walnut-shell"
                  />
                  <Label htmlFor="remember" className="text-sm text-obsidian/70 cursor-pointer">
                    {t("remember")}
                  </Label>
                </div>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {common("loading")}
                  </>
                ) : (
                  t("submit")
                )}
              </Button>
            </form>

            {(oauth.google || oauth.azure) && (
              <>
            <div className="relative my-6">
              <Separator />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3 text-sm text-obsidian/50">
                {t("sso")}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {oauth.google && (
              <Button
                variant="outline"
                onClick={() => handleOAuthLogin("google")}
                disabled={isLoading}
                className="h-11"
              >
                <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                {t("google")}
              </Button>
              )}
              {oauth.azure && (
              <Button
                variant="outline"
                onClick={() => handleOAuthLogin("azure")}
                disabled={isLoading}
                className="h-11"
              >
                <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M19.5 10.5c0 2.48-2.02 4.5-4.5 4.5S10.5 12.98 10.5 10.5 12.52 6 15 6s4.5 2.02 4.5 4.5zM15 5.25c-1.8 0-3.25 1.46-3.25 3.25s1.45 3.25 3.25 3.25 3.25-1.46 3.25-3.25-1.45-3.25-3.25-3.25z"
                  />
                  <path
                    fill="currentColor"
                    d="M21.75 9c0 1.24-.2 2.4-.56 3.47l-1.56 1.56c.72.46 1.3 1.04 1.67 1.74.37.7.56 1.5.56 2.34 0 2.48-2.02 4.5-4.5 4.5s-4.5-2.02-4.5-4.5c0-.73.13-1.43.36-2.07l1.84-1.84c-.52-.43-.9-.93-1.14-1.5-.23-.57-.36-1.19-.36-1.84 0-2.48 2.02-4.5 4.5-4.5s4.5 2.02 4.5 4.5c0 .65-.13 1.27-.36 1.84l1.84 1.84c.52-.43.9-.93 1.14-1.5.23-.57.36-1.19.36-1.84 0-2.48-2.02-4.5-4.5-4.5S12 4.5 12 7c0 .73.13 1.43.36 2.07l-1.84 1.84c.52.43.9.93 1.14 1.5.23.57.36 1.19.36 1.84 0 2.48 2.02 4.5 4.5 4.5s4.5-2.02 4.5-4.5c0-.73-.13-1.43-.36-2.07l-1.84-1.84c.52-.43.9-.93 1.14-1.5.23-.57.36-1.19.36-1.84zm-7.5 1.5c0 1.24-.2 2.4-.56 3.47l-1.56 1.56c.72.46 1.3 1.04 1.67 1.74.37.7.56 1.5.56 2.34 0 2.48-2.02 4.5-4.5 4.5s-4.5-2.02-4.5-4.5c0-.73.13-1.43.36-2.07l1.84-1.84c-.52-.43-.9-.93-1.14-1.5-.23-.57-.36-1.19-.36-1.84 0-2.48 2.02-4.5 4.5-4.5s4.5 2.02 4.5 4.5c0 .65-.13 1.27-.36 1.84l1.84 1.84c.52-.43.9-.93 1.14-1.5.23-.57.36-1.19.36-1.84 0-2.48-2.02-4.5-4.5-4.5S19.5 4.5 19.5 7c0 .73.13 1.43.36 2.07l-1.84 1.84c.52.43.9.93 1.14 1.5.23.57.36 1.19.36 1.84z"
                  />
                </svg>
                {t("microsoft")}
              </Button>
              )}
            </div>
              </>
            )}
          </CardContent>

          <CardFooter className="pt-4 text-center">
            <p className="text-sm text-obsidian/60">
              {t("no_account")}{" "}
              <Link href={`/${locale}/auth/register`} className="text-amber-glow hover:underline font-medium">
                {t("register")}
              </Link>
            </p>
          </CardFooter>
        </Card>

        <p className="text-center text-sm text-obsidian/50 mt-6">
          {common("copyright", { year: new Date().getFullYear() })}
        </p>
        <p className="mt-2 text-center text-xs text-obsidian/50">
          <Link href="/legal/terms" className="hover:underline">Conditions générales</Link>
          {" · "}
          <Link href="/legal/privacy" className="hover:underline">Confidentialité</Link>
          {" · "}
          <Link href="/security" className="hover:underline">Sécurité</Link>
        </p>
      </div>
    </div>
  );
}