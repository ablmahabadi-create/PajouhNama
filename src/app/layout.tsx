import type { Metadata, Viewport } from "next";
import { LegacyHashBridge } from "@/components/legacy-hash-bridge";
import { basePath, demoRobots } from "@/domain/site";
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

const base = basePath();
const fontFace = `@font-face{font-family:"Vazirmatn";src:url("${base}/assets/vazirmatn-arabic-wght-normal.woff2") format("woff2");font-weight:100 900;font-display:swap;}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" data-theme="light" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: fontFace }} />
      </head>
      <body>
        <LegacyHashBridge />
        {children}
      </body>
    </html>
  );
}
