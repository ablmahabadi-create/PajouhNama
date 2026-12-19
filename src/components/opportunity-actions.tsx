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
