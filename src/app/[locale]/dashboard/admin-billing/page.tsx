import React from "react";
import { getAdminBillingOverview } from "@/lib/billing/db";
import { AdminBillingView } from "@/components/billing/AdminBillingView";

export default async function AdminBillingPage() {
  const overview = await getAdminBillingOverview();
  return <AdminBillingView overview={overview} />;
}
