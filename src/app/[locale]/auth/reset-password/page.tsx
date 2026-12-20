"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, Mail, Loader2, AlertCircle, CheckCircle2, RotateCcw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = useTranslations("auth.reset_password");
  const common = useTranslations("common");

  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [sent, setSent] = useState(false);

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/${locale}/auth/update-password`,
      });

      if (authError) {
        if (authError.message.includes("not found") || authError.message.includes("Invalid email")) {
          setError(t("error_not_found"));
        } else {
          setError(authError.message);
        }
        return;
      }

      setSent(true);
      setSuccess(t("success"));
    } catch (err) {
      setError(common("error"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/${locale}/auth/update-password`,
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      setSuccess(t("resent"));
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
            <CardDescription className="text-obsidian/60">{sent ? t("subtitle_sent") : t("subtitle")}</CardDescription>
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

            {!sent ? (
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
            ) : (
              <div className="space-y-4 text-center">
                <p className="text-obsidian/60">{t("check_email", { email })}</p>
                <p className="text-sm text-obsidian/50">{t("check_spam")}</p>
                <Button variant="outline" onClick={handleResend} disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <>
                      <RotateCcw className="mr-2 h-4 w-4 animate-spin" />
                      {common("loading")}
                    </>
                  ) : (
                    <>
                      <RotateCcw className="mr-2 h-4 w-4" />
                      {t("resend")}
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