"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getOpportunity, opportunityPath } from "@/domain/catalog";
import type { Locale } from "@/domain/types";

// Old links used /opportunity?id=...; redirect to the canonical detail route in the browser.
export function LegacyOpportunityRedirect({ locale }: { locale: Locale }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  React.useEffect(() => {
    const id = searchParams.get("id") || "";
    const item = id ? getOpportunity(id) : undefined;
    router.replace(item ? opportunityPath(item, locale) : `/${locale}/opportunities`);
  }, [locale, router, searchParams]);
  return null;
}
