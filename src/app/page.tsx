import { basePath } from "@/domain/site";

// Static-friendly entry redirect. On a server, middleware also redirects "/" to "/fa".
export default function RootPage() {
  const target = `${basePath()}/fa`;
  return (
    <>
      <meta httpEquiv="refresh" content={`0;url=${target}`} />
      <main className="container content-section">
        <p>
          <a href={target}>پژوه‌نما | PajouhNama</a>
        </p>
      </main>
    </>
  );
}
