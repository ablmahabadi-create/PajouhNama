export const archiveExamples = [
  [
    "پایش آلودگی هوا با حسگرهای شهری|Urban air quality monitoring",
    "ir",
    4,
    "تهیه نقشه تغییرات کیفیت هوا در محله‌های شهری.|Mapped neighborhood changes in air quality.",
  ],
  [
    "ارزیابی عملکرد نیروگاه‌های بادی ساحلی|Offshore wind farm performance",
    "nl",
    1,
    "مقایسه تولید انرژی در فصل‌های مختلف.|Compared seasonal energy generation.",
  ],
  [
    "تدوین اطلس دسترسی به آموزش|Mapping educational access",
    "ca",
    3,
    "تحلیل تفاوت دسترسی مناطق روستایی به آموزش.|Analyzed rural disparities in education.",
  ],
];
export function localDate(date = new Date()) {
  return new Date(+date - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function shift(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return localDate(d);
}
export function link(value) {
  try {
    const u = new URL(value);
    if (["https:", "http:"].includes(u.protocol) && !u.username && !u.password)
      return u.href;
  } catch {}
  return "";
}
export const statuses = {
  draft: "پیش‌نویس|Draft",
  pending: "در انتظار بررسی|Pending",
  published: "منتشرشده محلی|Published locally",
  closed: "بسته|Closed",
  merged: "ادغام‌شده|Merged",
};
export const tabs = {
  desk: "پژوهشگر|Researcher",
  org: "سازمان|Organization",
  review: "مدیریت|Review",
};
export function download(name, text, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
export function calendar(o, title) {
  const date = o.date.replaceAll("-", "");
  const stamp =
    new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  download(
    "pajouhnama.ics",
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Pajouhnama//EN",
      "BEGIN:VEVENT",
      `UID:pn-${date}-${o.id}@local`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${date}`,
      `SUMMARY:${title.replace(/[\\,;]/g, "\\$&").replace(/[\r\n]/g, " ")}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:Research deadline",
      "TRIGGER:-P1D",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n"),
    "text/calendar",
  );
}
export const columns = [
  "title",
  "host",
  "url",
  "date",
  "country",
  "field",
  "type",
  "amount",
  "who",
  "summary",
];
export function valid(row) {
  return (
    columns.every(
      (k) =>
        typeof row[k] === "string" &&
        row[k].trim() &&
        row[k].length <= 1500 &&
        !row[k].includes("|"),
    ) &&
    link(row.url) &&
    Object.hasOwn(countries, row.country) &&
    /^[0-5]$/.test(row.field) &&
    /^[0-3]$/.test(row.type) &&
    /^\d{4}-\d\d-\d\d$/.test(row.date) &&
    Number.isFinite(Date.parse(row.date)) &&
    new Date(row.date).toISOString().startsWith(row.date) &&
    row.date >= localDate()
  );
}
export function parseBatch(text) {
  let rows = JSON.parse(text);
  if (!Array.isArray(rows) || !rows.length || rows.length > 100)
    throw Error("1–100");
  return rows.map((row, i) => {
    if (!row || !valid(row)) throw Error("#" + (i + 1));
    return Object.fromEntries(columns.map((k) => [k, row[k].trim()]));
  });
}
