# پژوه‌نما | PajouhNama

وب‌اپ استاتیک دوزبانه (فارسی/انگلیسی) برای کشف فرصت‌های پژوهشی: گرنت، نیاز پژوهشی، پسادکتری و پایان‌نامه در ۹ کشور.
A bilingual (Persian/English) static web app for discovering research opportunities: grants, research needs, postdoc positions and thesis topics across 9 countries.

## اجرای سریع | Quick start

- **بدون نصب | No install:** پوشهٔ `dist/` را روی هر میزبان استاتیک قرار دهید؛ برای مشاهدهٔ آفلاین `dist/index.html` را در مرورگر باز کنید. / Serve the `dist/` folder on any static host, or open `dist/index.html` directly for offline use.
- **توسعه | Development:** به Node.js ≥ 22.12 نیاز دارد. / Requires Node.js ≥ 22.12.

```sh
npm ci
npm run dev      # سرور توسعه | dev server
npm run build    # ساخت در dist/ | build into dist/
```

## ساختار | Structure

| مسیر | Path | توضیح | Description |
| --- | --- | --- | --- |
| `index.html` + `app.js`, `model.js`, `atlas.js` | source | کد منبع | application source |
| `public/` | | استایل‌ها، داده‌های نمونه و دارایی‌ها | styles, sample data, assets |
| `dist/` | | خروجی ساخت آمادهٔ انتشار | ready-to-serve build output |
| `smoke.cjs` | | آزمون دودی با Playwright | Playwright smoke test |
| `README-fa.md` | | راهنمای کامل فارسی | full Persian guide |

## آزمون | Test

پس از build، متغیر محیطی `BROWSER` را روی مسیر فایل اجرایی Chromium بگذارید و `node smoke.cjs` را اجرا کنید. / After building, point the `BROWSER` environment variable at a Chromium executable and run `node smoke.cjs`.

## نکتهٔ داده‌ها | Data note

همهٔ فرصت‌ها و مبالغ، نمونه‌های فرضی برای تمرین رابط‌اند و داده‌ها فقط در `localStorage` مرورگر ذخیره می‌شوند. / All opportunities and amounts are fictional UI samples; data lives only in the browser's localStorage.

## مجوزهای شخص ثالث | Third-party licenses

- آیکون‌ها | icons: [Lucide](https://lucide.dev) — ISC (برخی از Feather با MIT / some Feather-derived icons under MIT)
- فونت | font: [Vazirmatn](https://github.com/rastikerdar/vazirmatn) — SIL OFL 1.1

متن مجوزها در `public/assets/` و `dist/assets/` همراه پروژه است. / License texts are bundled in the assets folders.
