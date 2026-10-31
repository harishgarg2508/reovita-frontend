"use client";

import { useEffect, useRef, useState } from "react";

/** True once the element has scrolled into view; stays true so the entrance plays once. */
function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, inView] as const;
}

/** A bento card that rises in after `order` steps and lifts on hover. */
function Card({
  order,
  className = "",
  dark = false,
  children,
}: {
  order: number;
  className?: string;
  dark?: boolean;
  children: React.ReactNode;
}) {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      data-in={inView}
      style={{ transitionDelay: inView ? `${order * 90}ms` : "0ms" }}
      className={`group relative flex flex-col overflow-hidden rounded-[2rem] p-7 transition-[opacity,translate,box-shadow] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:-translate-y-1.5 sm:p-8 ${
        inView ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
      } ${
        dark
          ? "bg-ink text-white shadow-[0_30px_60px_-30px_rgba(20,10,60,0.6)]"
          : "border border-black/[0.06] bg-white shadow-[0_24px_60px_-36px_rgba(40,20,90,0.35)] hover:shadow-[0_34px_70px_-34px_rgba(117,69,237,0.45)]"
      } ${className}`}
    >
      {children}
    </div>
  );
}

function CardText({ tag, title, body, dark = false }: { tag: string; title: string; body: string; dark?: boolean }) {
  return (
    <div className="relative z-10">
      <p className={`text-[0.7rem] font-semibold tracking-[0.22em] uppercase ${dark ? "text-chartreuse" : "text-violet"}`}>{tag}</p>
      <h3 className="mt-3 text-2xl leading-tight font-bold tracking-[-0.03em] sm:text-[1.7rem]">{title}</h3>
      <p className={`mt-2 max-w-[26rem] text-[0.95rem] leading-relaxed ${dark ? "text-white/65" : "text-ink/60"}`}>{body}</p>
    </div>
  );
}

/* ------------------------------------------------------------ Visuals */

function RecordsVisual() {
  const reports = [
    { name: "Complete Blood Count", lab: "Apollo Diagnostics", date: "12 Oct", tag: "Normal", tone: "bg-emerald-50 text-emerald-700" },
    { name: "Lipid Profile", lab: "Metropolis Labs", date: "28 Sep", tag: "1 flag", tone: "bg-amber-50 text-amber-700" },
    { name: "Chest X-Ray", lab: "City Imaging", date: "02 Aug", tag: "Reviewed", tone: "bg-violet/10 text-violet" },
    { name: "Prescription", lab: "Dr. Mehra", date: "19 Jul", tag: "Active", tone: "bg-sky-50 text-sky-700" },
  ];
  return (
    <div className="relative mt-8 flex-1 lg:pb-24">
      <div className="absolute top-2 bottom-24 left-[1.1rem] w-px bg-gradient-to-b from-violet/40 via-violet/15 to-transparent" />
      <ul className="space-y-3">
        {reports.map((r, i) => (
          <li
            key={r.name}
            className="relative flex items-center gap-4 rounded-2xl border border-black/[0.05] bg-[#faf9ff] py-3 pr-4 pl-3 transition duration-500 group-hover:translate-x-1"
            style={{ transitionDelay: `${i * 50}ms` }}
          >
            <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-violet shadow-sm ring-1 ring-black/[0.04]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-4.5 w-4.5" aria-hidden>
                <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z M14 3v5h5 M9 13h6 M9 17h4" />
              </svg>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.92rem] font-semibold">{r.name}</span>
              <span className="block truncate text-xs text-ink/50">
                {r.lab} · {r.date}
              </span>
            </span>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold ${r.tone}`}>{r.tag}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex items-center gap-3 rounded-2xl bg-ink px-4 py-3.5 text-white lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-chartreuse text-ink">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
            <path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M6 18l2-2M16 8l2-2" />
          </svg>
        </span>
        <p className="text-sm leading-snug">
          <span className="font-semibold">4 reports read.</span>{" "}
          <span className="text-white/65">Your LDL is slightly high, everything else looks normal.</span>
        </p>
      </div>
    </div>
  );
}

function VitalsVisual() {
  // A heartbeat trace drawn once on reveal, with a pulsing "live" point at its end.
  const trace = "M0 52 L40 52 L52 50 L60 22 L70 78 L80 44 L92 52 L150 52 L162 50 L170 26 L180 74 L190 46 L202 52 L260 52 L272 50 L280 30 L290 70 L300 48 L312 52 L340 52";
  return (
    <div className="mt-6">
      <div className="flex items-start gap-7">
        <div>
          <p className="text-xs text-ink/50">Heart rate</p>
          <p className="text-2xl font-bold tracking-tight">
            72<span className="ml-1 text-sm font-medium text-ink/45">bpm</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-ink/50">Blood pressure</p>
          <p className="text-2xl font-bold tracking-tight">118/76</p>
        </div>
        <div>
          <p className="text-xs text-ink/50">Sugar</p>
          <p className="text-2xl font-bold tracking-tight">94</p>
        </div>
      </div>
      <svg viewBox="0 0 340 96" className="mt-4 h-24 w-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id="vitals-line" x1="0" x2="1">
            <stop offset="0" stopColor="#e34255" stopOpacity="0.15" />
            <stop offset="0.6" stopColor="#e34255" />
          </linearGradient>
        </defs>
        <path d={trace} fill="none" stroke="url(#vitals-line)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="vitals-trace" pathLength={1} />
        <circle cx="340" cy="52" r="4.5" fill="#e34255" />
        <circle cx="340" cy="52" r="4.5" fill="#e34255" className="vitals-ping" />
      </svg>
    </div>
  );
}

function InsightsVisual() {
  const bars = [38, 44, 41, 52, 58, 66, 74];
  return (
    <div className="mt-6 flex flex-1 items-end gap-5">
      <div className="flex h-28 flex-1 items-end gap-2">
        {bars.map((h, i) => (
          <span
            key={i}
            className={`flex-1 origin-bottom rounded-t-lg transition-transform duration-700 group-hover:scale-y-105 ${
              i === bars.length - 1 ? "bg-violet" : "bg-violet/15"
            }`}
            style={{ height: `${h}%`, transitionDelay: `${i * 40}ms` }}
          />
        ))}
      </div>
      <div className="w-36 shrink-0 rounded-2xl bg-[#f5f1ff] p-3.5">
        <p className="text-2xl font-bold tracking-tight text-violet">+32%</p>
        <p className="mt-1 text-xs leading-snug text-ink/60">Vitamin D improved since March</p>
      </div>
    </div>
  );
}

function MedsVisual() {
  const doses = [
    { name: "Metformin 500mg", time: "8:00 AM", done: true },
    { name: "Vitamin D3", time: "1:00 PM", done: true },
    { name: "Atorvastatin 10mg", time: "9:00 PM", done: false },
  ];
  return (
    <ul className="mt-6 space-y-2.5">
      {doses.map((d) => (
        <li key={d.name} className="flex items-center gap-3 rounded-2xl bg-[#faf9ff] px-3.5 py-3">
          <span
            className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${
              d.done ? "bg-violet text-white" : "border-2 border-dashed border-violet/40"
            }`}
          >
            {d.done && (
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden>
                <path d="m5 10 3.5 3.5L15 7" />
              </svg>
            )}
          </span>
          <span className={`flex-1 text-sm font-medium ${d.done ? "text-ink/45 line-through decoration-ink/25" : ""}`}>{d.name}</span>
          <span className="text-xs text-ink/45">{d.time}</span>
        </li>
      ))}
    </ul>
  );
}

function AlertsVisual() {
  // A risk gauge: the arc fills to "low" when the card is seen.
  return (
    <div className="mt-6 flex items-center gap-5">
      <svg viewBox="0 0 120 120" className="h-28 w-28 shrink-0 -rotate-90" aria-hidden>
        <circle cx="60" cy="60" r="48" fill="none" stroke="#f1edf9" strokeWidth={12} />
        <circle cx="60" cy="60" r="48" fill="none" stroke="url(#risk)" strokeWidth={12} strokeLinecap="round" pathLength={100} className="risk-arc" />
        <defs>
          <linearGradient id="risk" x1="0" x2="1">
            <stop offset="0" stopColor="#7545ed" />
            <stop offset="1" stopColor="#e34255" />
          </linearGradient>
        </defs>
      </svg>
      <div>
        <p className="text-xs text-ink/50">Heart risk</p>
        <p className="text-2xl font-bold tracking-tight">Low</p>
        <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#fdeef0] px-2.5 py-1 text-[0.7rem] font-semibold text-[#c22f43]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#e34255]" />
          LDL trending up
        </p>
      </div>
    </div>
  );
}

function NutritionVisual() {
  const macros = [
    { label: "Protein", value: 68, color: "bg-violet" },
    { label: "Fibre", value: 45, color: "bg-[#9ad300]" },
    { label: "Sugar", value: 30, color: "bg-[#e34255]" },
  ];
  return (
    <div className="mt-6 space-y-4">
      {macros.map((m, i) => (
        <div key={m.label}>
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="font-medium">{m.label}</span>
            <span className="text-ink/45">{m.value}%</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-[#f3f1f7]">
            <span
              className={`macro-bar block h-full rounded-full ${m.color}`}
              style={{ width: `${m.value}%`, animationDelay: `${300 + i * 120}ms` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function FamilyVisual() {
  const people = [
    { initials: "AM", label: "Mom", ring: "ring-violet", bg: "bg-[#efe8ff] text-violet" },
    { initials: "RK", label: "Dad", ring: "ring-[#e34255]", bg: "bg-[#fdeef0] text-[#c22f43]" },
    { initials: "SK", label: "You", ring: "ring-ink", bg: "bg-ink text-white" },
    { initials: "AK", label: "Aarav", ring: "ring-[#9ad300]", bg: "bg-[#f4ffd6] text-[#4d6b00]" },
  ];
  return (
    <div className="mt-7 flex items-end gap-2 sm:gap-3">
      {people.map((p, i) => (
        <div
          key={p.label}
          className="flex flex-col items-center gap-2 transition duration-500 group-hover:-translate-y-1"
          style={{ transitionDelay: `${i * 60}ms` }}
        >
          <span className={`grid h-12 w-12 place-items-center rounded-full text-sm font-bold ring-2 sm:h-14 sm:w-14 ring-offset-2 ${p.ring} ${p.bg}`}>
            {p.initials}
          </span>
          <span className="text-xs text-ink/55">{p.label}</span>
        </div>
      ))}
      <span className="mb-6 grid h-12 w-12 shrink-0 place-items-center sm:h-14 sm:w-14 rounded-full border-2 border-dashed border-ink/15 text-xl text-ink/35">+</span>
    </div>
  );
}

function DoctorVisual() {
  return (
    <div className="relative mt-2 flex shrink-0 items-center gap-4 sm:mt-0">
      <div className="flex -space-x-3">
        {["#7545ed", "#e34255", "#d4ff3f"].map((c, i) => (
          <span key={c} className="h-11 w-11 rounded-full border-2 border-ink" style={{ background: c, zIndex: 3 - i }} />
        ))}
      </div>
      <div className="shrink-0 rounded-2xl bg-white/[0.07] px-4 py-3 ring-1 ring-white/10 backdrop-blur">
        <p className="text-sm font-semibold whitespace-nowrap">Records shared with Dr. Mehra</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs whitespace-nowrap text-white/55">
          <span className="h-1.5 w-1.5 rounded-full bg-chartreuse" />
          Secure link · expires in 24h
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ Section */

export function Features() {
  const [headRef, headInView] = useInView<HTMLDivElement>();

  return (
    <section id="features" className="relative overflow-hidden bg-[#fbfaff] py-24 sm:py-32">
      {/* Soft violet and chartreuse light, echoing the hero's disc and helix. */}
      <div aria-hidden className="pointer-events-none absolute top-24 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(117,69,237,0.10),transparent)]" />
      <div aria-hidden className="pointer-events-none absolute right-[-10rem] bottom-0 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(212,255,63,0.18),transparent)]" />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 sm:px-10 lg:px-20">
        <div
          ref={headRef}
          className={`max-w-5xl transition-[opacity,translate] duration-1000 ease-[cubic-bezier(0.2,0.7,0.2,1)] ${
            headInView ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
        >
          <p className="flex items-center gap-3 text-[0.7rem] font-semibold tracking-[0.26em] text-ink/85 uppercase sm:text-[0.8rem]">
            <span aria-hidden className="h-[2px] w-8 rounded-full bg-violet" />
            Everything in one app
          </p>
          <h2 className="mt-5 text-[clamp(2.4rem,5vw,4.5rem)] leading-[0.98] font-extrabold tracking-[-0.045em]">
            Your whole health story,
            <br />
            <span className="text-violet">finally making sense.</span>
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/60">
            From lab reports to daily vitals, Reovita brings it all together, explains what it means, and helps you and
            your family act on it.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:mt-20 lg:grid-cols-12">
          <Card order={0} className="lg:col-span-7 lg:row-span-2">
            <CardText tag="Health Records" title="Every report, in one secure place." body="Upload a PDF or snap a photo. Reovita reads it, files it, and flags what needs your attention." />
            <RecordsVisual />
          </Card>

          <Card order={1} className="lg:col-span-5">
            <CardText tag="Vitals" title="Your body, at a glance." body="Heart rate, blood pressure and sugar, tracked over time." />
            <VitalsVisual />
          </Card>

          <Card order={2} className="lg:col-span-5">
            <CardText tag="Smart Insights" title="Trends, explained simply." body="Plain-language insights from your own numbers." />
            <InsightsVisual />
          </Card>

          <Card order={3} className="lg:col-span-4">
            <CardText tag="Reminders" title="Never miss a dose." body="Gentle nudges, right on time." />
            <MedsVisual />
          </Card>

          <Card order={4} className="lg:col-span-4">
            <CardText tag="Risk Alerts" title="Spot risks early." body="Know before it becomes a problem." />
            <AlertsVisual />
          </Card>

          <Card order={5} className="lg:col-span-4">
            <CardText tag="Nutrition" title="Eat right for your body." body="Guidance shaped by your reports." />
            <NutritionVisual />
          </Card>

          <Card order={6} className="lg:col-span-5">
            <CardText tag="Family Care" title="Look after your loved ones." body="One account for the whole family's health." />
            <FamilyVisual />
          </Card>

          <Card order={7} dark className="justify-between gap-6 sm:flex-row sm:items-end lg:col-span-7">
            {/* Chartreuse glow in the corner, like the disc behind the helix. */}
            <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(212,255,63,0.22),transparent)] transition-transform duration-700 group-hover:scale-110" />
            <CardText dark tag="Doctor Connect" title="Share with your doctor in one tap." body="Send a secure, time-limited link to your full history before any visit." />
            <DoctorVisual />
          </Card>
        </div>
      </div>
    </section>
  );
}
