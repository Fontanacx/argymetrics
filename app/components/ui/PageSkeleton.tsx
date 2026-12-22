import { Navbar, Footer } from "@/app/components/layout";

/** Loading state for server-rendered pages: header and content placeholders. */
export default function PageSkeleton() {
  return (
    <div className="flex min-h-screen flex-col" style={{ background: "var(--bg-primary)" }}>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8" aria-busy="true">
        <p className="sr-only" role="status">Cargando…</p>
        <div className="skeleton h-10 w-72 max-w-full" />
        <div className="skeleton mt-4 h-5 w-full max-w-xl" />
        <div className="skeleton mt-8 h-80 w-full" />
      </main>
      <Footer />
    </div>
  );
}
