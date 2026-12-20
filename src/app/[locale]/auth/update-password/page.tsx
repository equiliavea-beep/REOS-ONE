"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, Lock, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function UpdatePasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = useTranslations("auth.update_password");
  const common = useTranslations("common");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [validToken, setValidToken] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    const code = searchParams.get("code");
    const type = searchParams.get("type");

    if (code && type === "recovery") {
      supabase.auth.exchangeCodeForSession(code).catch(() => {
        setValidToken(false);
        setError(t("error_invalid_token"));
      });
    } else {
      setValidToken(false);
      setError(t("error_missing_token"));
    }
  }, [searchParams, locale, supabase, t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validToken) return;

    if (!password || !confirmPassword) {
      setError(t("error_required"));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("error_password_mismatch"));
      return;
    }
    if (password.length < 8) {
      setError(t("error_password_short"));
      return;
    }

    setIsLoading(true);

    try {
      const { error: authError } = await supabase.auth.updateUser({
        password,
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      setSuccess(t("success"));
      setTimeout(() => {
        router.push(`/${locale}/dashboard`);
        router.refresh();
      }, 2000);
    } catch (err) {
      setError(common("error"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-warm-parchment px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href={`/${locale}`} className="inline-flex items-center gap-2 mb-6">
            <div className="h-10 w-10 rounded-[6px] bg-walnut-shell flex items-center justify-center">
              <Building2 className="h-6 w-6 text-amber-glow" />
            </div>
            <span className="font-modernera text-2xl font-bold text-walnut-shell">REOS ONE</span>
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

            {validToken && !success && (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium text-walnut-shell">
                    {t("new_password")}
                  </Label>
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
                      autoComplete="new-password"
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
                  <p className="text-xs text-obsidian/50">{t("password_hint")}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium text-walnut-shell">
                    {t("confirm_password")}
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-obsidian/40" />
                    <Input
                      id="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="pl-10"
                      required
                      autoComplete="new-password"
                      disabled={isLoading}
                    />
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
            )}
          </CardContent>

          <CardFooter className="pt-4 text-center">
            <p className="text-sm text-obsidian/60">
              {t("back_to_login")}{" "}
              <Link href={`/${locale}/auth/login`} className="text-amber-glow hover:underline font-medium">
                {t("login")}
              </Link>
            </p>
          </CardFooter>
        </Card>

        <p className="text-center text-sm text-obsidian/50 mt-6">
          {common("copyright", { year: new Date().getFullYear() })}
        </p>
      </div>
    </div>
  );
}