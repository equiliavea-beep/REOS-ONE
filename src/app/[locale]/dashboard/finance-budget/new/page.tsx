import { redirect } from "next/navigation";

export default async function FinanceBudgetNewRedirect({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect(`/${locale}/dashboard/finance-budget`);
}
