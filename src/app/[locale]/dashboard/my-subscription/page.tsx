import React from "react";
import { getCurrentUserSubscription } from "@/lib/billing/db";
import { MySubscriptionView } from "@/components/billing/MySubscriptionView";

export default async function MySubscriptionPage() {
  const data = await getCurrentUserSubscription();
  return <MySubscriptionView data={data as { subscription: Record<string, unknown> | null; trial: Record<string, unknown> | null } | null} />;
}
