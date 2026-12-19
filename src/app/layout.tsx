import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { LegacyHashBridge } from "@/components/legacy-hash-bridge";
import { demoRobots } from "@/domain/site";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "پژوه‌نما | کشف فرصت‌های پژوهشی",
    template: "%s | پژوه‌نما",
  },
  description:
    "پژوه‌نما؛ جست‌وجو و پیگیری فرصت‌های پژوهشی ایران و جهان. نسخه نمایشی فرانت‌اند با داده‌های فرضی.",
  robots: demoRobots(),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#123950",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const requestHeaders = await headers();
  const locale = requestHeaders.get("x-pajouh-locale") === "en" ? "en" : "fa";
  return (
    <html lang={locale} dir={locale === "fa" ? "rtl" : "ltr"} data-theme="light">
      <body>
        <LegacyHashBridge />
        {children}
      </body>
    </html>
  );
}
