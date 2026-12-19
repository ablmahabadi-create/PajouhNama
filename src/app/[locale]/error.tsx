"use client";

import { useWorkspace } from "@/components/workspace-provider";

export default function LocaleError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { locale } = useWorkspace();
  const fa = locale === "fa";
  return <section className="container content-section"><div className="empty-state"><h1>{fa ? "مشکلی پیش آمد" : "Something went wrong"}</h1><p>{fa ? "نمایش این بخش ممکن نشد. داده ورودی شما پاک نشده است." : "This section could not be displayed. Your input has not been cleared."}</p><button type="button" className="button button-primary" onClick={reset}>{fa ? "تلاش دوباره" : "Try again"}</button></div></section>;
}
