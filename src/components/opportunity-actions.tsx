"use client";

import * as React from "react";
import { useWorkspace } from "./workspace-provider";

export function SaveButton({ id, className = "" }: { id: string; className?: string }) {
  const { saved, toggleSaved, ready, locale } = useWorkspace();
  const isSaved = saved.includes(id);
  return (
    <button
      type="button"
      className={`button button-ghost button-small ${className}`}
      aria-pressed={isSaved}
      disabled={!ready}
      onClick={() => toggleSaved(id)}
    >
      <span aria-hidden="true">{isSaved ? "★" : "☆"}</span>
      {isSaved
        ? locale === "fa"
          ? "ذخیره شده"
          : "Saved"
        : locale === "fa"
          ? "ذخیره"
          : "Save"}
    </button>
  );
}

export function ShareButton({
  title,
  locale,
  className = "",
}: {
  title: string;
  locale: "fa" | "en";
  className?: string;
}) {
  const [status, setStatus] = React.useState("");
  const share = async () => {
    if (typeof window === "undefined") return;
    // Only the public page URL and title are shared; local notes and profile never enter the link.
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        setStatus(locale === "fa" ? "اشتراک‌گذاری شد" : "Shared");
        return;
      }
      await navigator.clipboard.writeText(url);
      setStatus(locale === "fa" ? "لینک کپی شد" : "Link copied");
    } catch {
      setStatus(locale === "fa" ? "کپی لینک ممکن نشد" : "Could not share the link");
    }
  };
  return (
    <button type="button" className={`button button-ghost button-small ${className}`} onClick={share}>
      {locale === "fa" ? "اشتراک‌گذاری" : "Share"}
      {status && <span role="status" className="visually-hidden">{" "}{status}</span>}
    </button>
  );
}

export function CompareButton({ id, className = "" }: { id: string; className?: string }) {
  const { compare, toggleCompare, ready, locale } = useWorkspace();
  const selected = compare.includes(id);
  const full = compare.length >= 3 && !selected;
  return (
    <button
      type="button"
      className={`button button-ghost button-small ${className}`}
      aria-pressed={selected}
      disabled={!ready || full}
      title={full ? (locale === "fa" ? "حداکثر سه فرصت" : "Maximum of three opportunities") : undefined}
      onClick={() => toggleCompare(id)}
    >
      <span aria-hidden="true">⇄</span>
      {selected
        ? locale === "fa"
          ? "حذف از مقایسه"
          : "Remove from compare"
        : locale === "fa"
          ? "مقایسه"
          : "Compare"}
    </button>
  );
}
