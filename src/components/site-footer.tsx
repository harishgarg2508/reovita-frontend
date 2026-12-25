import Image from "next/image";
import Link from "next/link";
import logo from "../../public/reovita-logo.png";

// Destinations are placeholders until those pages exist.
const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#how-it-works" },
      { label: "For Patients", href: "#patients" },
      { label: "For Doctors", href: "#doctors" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Careers", href: "#careers" },
      { label: "Contact", href: "#contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms and Conditions", href: "/terms" },
      { label: "Data & Security", href: "#security" },
    ],
  },
];

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M3.5 10h13M11.5 5l5 5-5 5" />
    </svg>
  );
}

/** The year is computed when the page is prerendered and cached with it. */
async function CopyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

export function SiteFooter() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-ink text-white">
      {/* Glows in the hero's colours, so the page ends where it began. */}
      <div aria-hidden className="pointer-events-none absolute top-[-14rem] left-1/2 h-[34rem] w-[64rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(117,69,237,0.35),transparent)]" />
      <div aria-hidden className="pointer-events-none absolute top-24 right-[-8rem] h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(closest-side,rgba(212,255,63,0.12),transparent)]" />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 sm:px-10 lg:px-20">
        {/* Closing call to action: the hero's promise, answered. */}
        <div className="flex flex-col items-start justify-between gap-10 border-b border-white/10 py-20 sm:py-28 lg:flex-row lg:items-end">
          <div>
            <p className="flex items-center gap-3 text-[0.7rem] font-semibold tracking-[0.26em] text-white/70 uppercase sm:text-[0.8rem]">
              <span aria-hidden className="h-[2px] w-8 rounded-full bg-chartreuse" />
              Ready when you are
            </p>
            <h2 className="mt-5 text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.95] font-extrabold tracking-[-0.05em]">
              Stop tracking.
              <br />
              <span className="text-chartreuse">Start understanding.</span>
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="#get-started"
              className="group inline-flex items-center gap-3 rounded-full bg-chartreuse px-8 py-4 text-lg font-semibold text-ink transition duration-300 hover:scale-[1.03] hover:bg-[#e2ff7a] active:scale-[0.98]"
            >
              Get Started
              <ArrowIcon className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1.5" />
            </Link>
            <Link
              href="#get-app"
              className="inline-flex items-center gap-3 rounded-full border border-white/20 px-8 py-4 text-lg font-medium transition hover:border-white/50 hover:bg-white/5"
            >
              Get the App
            </Link>
          </div>
        </div>

        <div className="grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Reovita home">
              <Image src={logo} alt="" sizes="44px" className="h-11 w-auto" />
              <span className="text-[1.75rem] leading-none font-extrabold tracking-[-0.035em]">
                Re<span className="text-[#d4a64f]">o</span>vita
              </span>
            </Link>
            <p className="mt-5 max-w-xs leading-relaxed text-white/55">
              Your family&apos;s health, in one place. Understand it, act on it, and share it with the people who care.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-[0.7rem] font-semibold tracking-[0.22em] text-white/40 uppercase">{col.title}</p>
              <ul className="mt-5 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-white/75 transition hover:text-chartreuse">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 py-8 text-sm text-white/45 md:flex-row md:items-center md:justify-between">
          <p>
            © <CopyrightYear /> Reovita. All rights reserved.
          </p>
          <p className="max-w-xl md:text-right">
            Reovita helps you understand your health information. It does not provide medical diagnosis or replace advice from
            your doctor.
          </p>
        </div>
      </div>

      {/* The wordmark, oversized and fading out at the very bottom of the page. */}
      <p
        aria-hidden
        className="pointer-events-none -mb-[0.22em] text-center text-[25vw] leading-none font-extrabold tracking-[-0.06em] bg-[linear-gradient(180deg,rgba(255,255,255,0.1),rgba(255,255,255,0))] bg-clip-text text-transparent select-none"
      >
        Reovita
      </p>
    </footer>
  );
}
