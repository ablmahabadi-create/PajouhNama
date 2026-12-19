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

// Applies the persisted theme before first paint so dark users do not get a
// light flash on load. Must mirror applyTheme() in workspace-provider.tsx
// (pn2:state -> prefs.theme, "system" follows prefers-color-scheme).
const themeScript = `(function(){try{var raw=JSON.parse(localStorage.getItem("pn2:state")||"{}");var prefs=raw&&raw.prefs?raw.prefs:{};var theme=prefs.theme==="light"||prefs.theme==="dark"?prefs.theme:"system";var dark=theme==="dark"||(theme==="system"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);var root=document.documentElement;if(dark){root.dataset.theme="dark";root.style.colorScheme="dark";}else{root.dataset.theme="light";}}catch(error){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <style dangerouslySetInnerHTML={{ __html: fontFace }} />
      </head>
      <body>
        <LegacyHashBridge />
        {children}
      </body>
    </html>
  );
}
