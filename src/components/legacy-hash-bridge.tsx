"use client";

import * as React from "react";
import { withBasePath } from "@/domain/site";

const LOCALES = new Set(["fa", "en"]);
const SEGMENT = /^[a-zA-Z0-9_\-\.\u0600-\u06FF]+$/;

/**
 * Client-side bridge for bookmarks such as /#/fa/opportunity/1/slug.
 * The fragment never reaches the server, so this runs in the browser and uses
 * replace() to avoid adding a history entry. Only same-origin, allow-listed
 * locale paths are accepted; query parameters inside the hash are preserved.
 */
export function LegacyHashBridge() {
  React.useEffect(() => {
    const hash = window.location.hash;
    if (!hash.startsWith("#/")) return;
    const raw = hash.slice(2);
    const [rawPath, rawQuery = ""] = raw.split("?");
    const segments = rawPath.split("/").filter(Boolean);
    const locale = segments[0] || "";
    if (!LOCALES.has(locale)) return;
    const rest = segments.slice(1);
    if (rest[0] === "opportunity") rest[0] = "opportunities";
    if (rest.some((segment) => !SEGMENT.test(segment))) return;
    const path = `/${locale}${rest.length ? `/${rest.join("/")}` : ""}`;
    const query = rawQuery
      .split("&")
      .filter((pair) => {
        const key = pair.split("=")[0];
        return /^[a-zA-Z][a-zA-Z0-9_\-]*$/.test(key);
      })
      .join("&");
    const target = withBasePath(`${path}${query ? `?${query}` : ""}`);
    if (target === `${window.location.pathname}${window.location.search}`) return;
    window.location.replace(target);
  }, []);
  return null;
}
