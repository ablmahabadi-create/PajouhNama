"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { countryByCode, label } from "@/domain/catalog";
import { formatAmount, formatStatus, formatType } from "@/domain/format";
import { formatShortDate } from "@/domain/date";
import { basePath } from "@/domain/site";
import type { Locale, Opportunity } from "@/domain/types";
import { useWorkspace } from "./workspace-provider";
import { EmptyState } from "./ui";

export function CompareExperience({
  items,
  initialIds,
  locale,
}: {
  items: Opportunity[];
  initialIds: string[];
  locale: Locale;
}) {
  const { compare, toggleCompare, ready } = useWorkspace();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const fa = locale === "fa";
  const [differencesOnly, setDifferencesOnly] = React.useState(false);
  const urlIds = React.useMemo(
    () => Array.from(new Set(searchParams.getAll("id").flatMap((value) => value.split(",")).filter(Boolean))).slice(0, 3),
    [searchParams],
  );
  const explicitIds = initialIds.length ? initialIds : urlIds;
  const workspaceIds = ready ? compare.filter((id) => items.some((item) => item.id === id)) : [];
  const ids = explicitIds.length ? explicitIds : workspaceIds;
  const selected = ids.map((id) => items.find((item) => item.id === id)).filter((item): item is Opportunity => Boolean(item));

  const remove = (id: string) => {
    toggleCompare(id);
    const next = selected.filter((item) => item.id !== id).map((item) => item.id);
    const base = basePath();
    const cleanPath = base && pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
    router.replace(next.length ? `${cleanPath}?${new URLSearchParams({ id: next.join(",") }).toString()}` : cleanPath);
  };

  if (selected.length < 2) {
    return <EmptyState title={fa ? "برای مقایسه حداقل دو فرصت انتخاب کنید" : "Select at least two opportunities to compare"} description={fa ? "از کارت فرصت‌ها گزینه مقایسه را بزنید یا شناسه‌ها را در نشانی اضافه کنید." : "Use Compare on an opportunity card or add IDs to the URL."} action={<Link className="button button-primary" href={`/${locale}/search`}>{fa ? "رفتن به جست‌وجو" : "Go to search"}</Link>} />;
  }

  const rows: Array<{ label: string; value: (item: Opportunity) => string }> = [
    { label: fa ? "عنوان" : "Title", value: (item) => item[locale] },
    { label: fa ? "شناسه رسمی نمونه" : "Demo official ID", value: (item) => item.officialId },
    { label: fa ? "حامی" : "Sponsor", value: (item) => item.sponsor?.[locale] || item.sponsorId },
    { label: fa ? "نوع فرصت" : "Type", value: (item) => formatType(item.opportunityType, locale) },
    { label: fa ? "کشور" : "Country", value: (item) => countryByCode.get(item.country)?.[locale] || item.country },
    { label: fa ? "رشته" : "Discipline", value: (item) => item.discipline?.[locale] || item.primaryDiscipline },
    { label: fa ? "حمایت" : "Funding", value: (item) => formatAmount(item, locale) },
    { label: fa ? "مهلت" : "Deadline", value: (item) => item.deadlineDate ? formatShortDate(item.deadlineDate, locale) : (fa ? "نامشخص" : "Unknown") },
    { label: fa ? "وضعیت" : "Status", value: (item) => formatStatus(item.acceptanceStatus, locale) },
    { label: fa ? "خلاصه" : "Summary", value: (item) => label(item.summary, locale) },
  ];

  const visibleRows = differencesOnly
    ? rows.filter((row) => new Set(selected.map((item) => row.value(item))).size > 1)
    : rows;

  return <>
    <label className="differences-toggle"><input type="checkbox" checked={differencesOnly} onChange={(event) => setDifferencesOnly(event.target.checked)} />{fa ? "فقط تفاوت‌ها" : "Only differences"}</label>
    <div className="table-scroll"><table className="data-table"><thead><tr><th>{fa ? "مشخصه" : "Attribute"}</th>{selected.map((item) => <th key={item.id}>{item[locale]}<br /><button type="button" className="button button-ghost button-small" onClick={() => remove(item.id)}>{fa ? "حذف ستون" : "Remove column"}</button></th>)}</tr></thead><tbody>{visibleRows.map((row) => <tr key={row.label}><th scope="row">{row.label}</th>{selected.map((item) => <td key={item.id}>{row.value(item)}</td>)}</tr>)}<tr><th scope="row">{fa ? "جزئیات" : "Details"}</th>{selected.map((item) => <td key={item.id}><Link href={`/${locale}/${item.recordType === "need" ? "need" : "opportunities"}/${item.id}/${item.slug}`}>{fa ? "مشاهده" : "View"}</Link></td>)}</tr></tbody></table></div>
    {differencesOnly && visibleRows.length === 0 && <p>{fa ? "تفاوتی برای نمایش وجود ندارد." : "No differing rows to show."}</p>}
  </>;
}
