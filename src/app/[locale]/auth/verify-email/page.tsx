"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Building2, Mail, Loader2, AlertCircle, CheckCircle2, RotateCcw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { startTrialAction } from "@/lib/billing/actions";

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = useTranslations("auth.verify_email");
  const common = useTranslations("common");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [status, setStatus] = useState<"verifying" | "success" | "error" | "resend">("verifying");

  const supabase = createClient();

  useEffect(() => {
    const code = searchParams.get("code");
    const type = searchParams.get("type");

    if (code && type === "signup") {
      verifyEmail(code);
    } else {
      setStatus("error");
      setError(t("error_invalid_link"));
    }
  }, [searchParams, locale, supabase, t]);

  const verifyEmail = async (code: string) => {
    setIsLoading(true);
    try {
      const { error: authError } = await supabase.auth.exchangeCodeForSession(code);

      if (authError) {
        if (authError.message.includes("expired") || authError.message.includes("invalid")) {
          setStatus("error");
          setError(t("error_expired"));
        } else {
          setStatus("error");
          setError(authError.message);
        }
        return;
      }

      // Activer l'essai gratuit 72 h (idempotent) apr?s v?rification email
      try { await startTrialAction(); } catch { /* non-blocking */ }

      setStatus("success");
      setSuccess(t("success"));
    } catch (err) {
      setStatus("error");
      setError(common("error"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setStatus("verifying");
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const { error: authError } = await supabase.auth.resend({
        type: "signup",
        email: searchParams.get("email") || "",
      });

      if (authError) {
        setStatus("error");
        setError(authError.message);
        return;
      }

      setStatus("resend");
      setSuccess(t("resent"));
    } catch (err) {
      setStatus("error");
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
            <CardDescription className="text-obsidian/60">
              {status === "verifying" && t("subtitle_verifying")}
              {status === "success" && t("subtitle_success")}
              {status === "error" && t("subtitle_error")}
              {status === "resend" && t("subtitle_resend")}
            </CardDescription>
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

            {status === "verifying" && (
              <div className="text-center py-8">
                <Loader2 className="h-10 w-10 animate-spin text-amber-glow mx-auto mb-4" />
                <p className="text-obsidian/60">{t("verifying")}</p>
              </div>
            )}

            {status === "success" && (
              <div className="text-center py-4">
                <CheckCircle2 className="h-16 w-16 text-amber-glow mx-auto mb-4" />
                <p className="text-obsidian/60">{t("verified")}</p>
                <Button className="mt-6" size="lg" onClick={() => router.push(`/${locale}/dashboard`)}>
                  {t("continue")}
                </Button>
              </div>
            )}

            {status === "error" && (
              <div className="text-center py-4 space-y-4">
                <AlertCircle className="h-16 w-16 text-obsidian/30 mx-auto" />
                <p className="text-obsidian/60">{t("failed")}</p>
                <Button variant="outline" onClick={handleResend} disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <>
                      <RotateCcw className="mr-2 h-4 w-4 animate-spin" />
                      {common("loading")}
                    </>
                  ) : (
                    <>
                      <RotateCcw className="mr-2 h-4 w-4" />
                      {t("resend_email")}
                    </>
                  )}
                </Button>
                <Button variant="ghost" onClick={() => router.push(`/${locale}/auth/register`)} className="w-full">
                  {t("register_again")}
                </Button>
              </div>
            )}

            {status === "resend" && (
              <div className="text-center py-4">
                <Mail className="h-16 w-16 text-amber-glow mx-auto mb-4" />
                <p className="text-obsidian/60">{t("resent_message")}</p>
                <Button variant="outline" onClick={handleResend} disabled={isLoading} className="w-full mt-4">
                  {isLoading ? (
                    <>
                      <RotateCcw className="mr-2 h-4 w-4 animate-spin" />
                      {common("loading")}
                    </>
                  ) : (
                    <>
                      <RotateCcw className="mr-2 h-4 w-4" />
                      {t("resend_again")}
                    </>
                  )}
                </Button>
              </div>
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