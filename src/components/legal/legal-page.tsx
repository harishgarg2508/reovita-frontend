import type { ReactNode } from "react";

// Shared layout and small building blocks for the legal pages.

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-16 text-ink sm:px-8">
      <h1 className="text-4xl font-extrabold tracking-[-0.03em]">{title}</h1>
      <div className="mt-8 space-y-5 leading-7 text-ink/85">{children}</div>
    </main>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10 border-t border-ink/10 pt-6">
      <h2 className="text-xl font-bold text-ink">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

export function LegalSubheading({ children }: { children: ReactNode }) {
  return <h3 className="pt-2 font-bold text-ink">{children}</h3>;
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-2 pl-6">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

// Text that must be filled in before publishing is highlighted.
export function Field({ children }: { children: ReactNode }) {
  return <mark className="rounded bg-[#E9F3A6] px-1 text-ink">{children}</mark>;
}
