import Link from "next/link";

export default function NotFound() {
  return <main className="container content-section"><div className="empty-state"><h1>404 — Page not found</h1><p>این صفحه وجود ندارد. / This page does not exist.</p><Link className="button button-primary" href="/fa">پژوه‌نما</Link></div></main>;
}
