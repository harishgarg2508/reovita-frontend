"use client";

import { useEffect, useRef, useState } from "react";

/**
 * One lab report's journey from paper to plan. On wide screens a phone stays pinned beside the
 * steps and its screen follows the step being read; on narrow screens each step shows its own screen.
 */
const STEPS = [
  {
    verb: "Upload",
    title: "Snap any report.",
    body: "Photograph a lab report or drop in a PDF. Reovita reads every value in seconds, from any lab, in any format.",
  },
  {
    verb: "Understand",
    title: "See what it really means.",
    body: "Numbers become plain words. Reovita compares each value with healthy ranges and your own history, and tells you what matters.",
  },
  {
    verb: "Act",
    title: "Get a plan you can follow.",
    body: "Simple next steps, reminders that keep you on track, and one tap to share everything with your doctor.",
  },
];

/** Index of the step whose block is crossing the middle of the viewport. */
function useActiveStep(count: number) {
  const blocks = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    blocks.current.slice(0, count).forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [count]);
  return [blocks, active] as const;
}

/* ------------------------------------------------------------ Screens */

function UploadScreen() {
  return (
    <div className="flex h-full flex-col bg-[#14121c] p-4 text-white">
      <p className="text-center text-[0.7rem] font-medium text-white/60">Scan report</p>
      {/* Viewfinder over a sheet of paper, with a scan line sweeping it. */}
      <div className="relative mt-4 flex-1 overflow-hidden rounded-2xl bg-[#2a2735]">
        <div className="absolute inset-x-6 top-7 bottom-10 rotate-[-2deg] rounded-md bg-[#f7f5f0] p-3 shadow-2xl">
          <div className="h-2 w-16 rounded bg-ink/70" />
          <div className="mt-1.5 h-1.5 w-24 rounded bg-ink/20" />
          {[70, 55, 80, 62, 74, 50, 66].map((w, i) => (
            <div key={i} className="mt-2.5 flex items-center justify-between">
              <div className="h-1.5 rounded bg-ink/25" style={{ width: `${w * 0.6}%` }} />
              <div className={`h-1.5 w-6 rounded ${i === 2 ? "bg-[#e34255]/70" : "bg-ink/25"}`} />
            </div>
          ))}
        </div>
        {["top-3 left-3 border-t-2 border-l-2", "top-3 right-3 border-t-2 border-r-2", "bottom-3 left-3 border-b-2 border-l-2", "right-3 bottom-3 border-r-2 border-b-2"].map((c) => (
          <span key={c} className={`absolute h-6 w-6 rounded-[0.35rem] border-chartreuse ${c}`} />
        ))}
        <span className="scan-line absolute inset-x-4 h-0.5 rounded-full bg-chartreuse shadow-[0_0_18px_4px_rgba(212,255,63,0.6)]" />
      </div>
      <div className="mt-4 rounded-2xl bg-white/[0.06] p-3">
        <div className="flex justify-between text-[0.7rem]">
          <span className="font-semibold">Reading Lipid Profile</span>
          <span className="text-white/50">8 of 11 values</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <span className="block h-full w-[72%] rounded-full bg-chartreuse" />
        </div>
      </div>
    </div>
  );
}

function UnderstandScreen() {
  const values = [
    { name: "Total cholesterol", value: "182", status: "Normal" },
    { name: "LDL", value: "142", status: "High", flag: true },
    { name: "HDL", value: "48", status: "Normal" },
    { name: "Triglycerides", value: "130", status: "Normal" },
  ];
  return (
    <div className="flex h-full flex-col bg-[#fbfaff] p-4">
      <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-violet uppercase">Lipid Profile · 28 Sep</p>
      <p className="mt-1 text-base font-bold tracking-tight text-ink">3 of 4 values look good</p>
      <ul className="mt-3 space-y-1.5">
        {values.map((v) => (
          <li
            key={v.name}
            className={`flex items-center justify-between rounded-xl px-3 py-2 text-[0.72rem] ${
              v.flag ? "bg-[#fdeef0] ring-1 ring-[#e34255]/30" : "bg-white ring-1 ring-black/[0.04]"
            }`}
          >
            <span className="font-medium text-ink">{v.name}</span>
            <span className="flex items-center gap-2">
              <span className="font-semibold text-ink">{v.value}</span>
              <span className={`rounded-full px-1.5 py-0.5 text-[0.6rem] font-semibold ${v.flag ? "bg-[#e34255] text-white" : "bg-emerald-50 text-emerald-700"}`}>
                {v.status}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3 rounded-xl bg-white px-3 py-2.5 ring-1 ring-black/[0.04]">
        <div className="flex items-center justify-between text-[0.65rem]">
          <span className="font-semibold text-ink">LDL over time</span>
          <span className="font-semibold text-[#c22f43]">+12 since March</span>
        </div>
        <svg viewBox="0 0 200 44" className="mt-1.5 h-11 w-full" aria-hidden>
          <path d="M4 34 C40 32 60 30 90 26 S150 14 196 8" fill="none" stroke="#e34255" strokeWidth={2.5} strokeLinecap="round" />
          <circle cx="196" cy="8" r="4" fill="#e34255" />
          <circle cx="4" cy="34" r="3" fill="#e34255" fillOpacity="0.35" />
        </svg>
      </div>
      <div className="mt-auto rounded-2xl bg-violet p-3.5 text-white shadow-[0_14px_30px_-14px_rgba(117,69,237,0.8)]">
        <p className="text-[0.6rem] font-semibold tracking-[0.18em] text-white/70 uppercase">In plain words</p>
        <p className="mt-1.5 text-[0.78rem] leading-snug">
          Your LDL, the &ldquo;bad&rdquo; cholesterol, is a little high. Small changes to food and activity can bring it down.
        </p>
      </div>
    </div>
  );
}

function ActScreen() {
  const plan = [
    { task: "Walk 30 minutes a day", note: "Daily · 7:00 AM", done: true },
    { task: "Swap fried snacks for nuts", note: "Nutrition tip", done: true },
    { task: "Recheck lipid profile", note: "Reminder · 28 Dec", done: false },
  ];
  return (
    <div className="flex h-full flex-col bg-[#fbfaff] p-4">
      <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-violet uppercase">Your plan</p>
      <p className="mt-1 text-base font-bold tracking-tight text-ink">Bring LDL under 130</p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-violet/10">
        <span className="block h-full w-2/3 rounded-full bg-violet" />
      </div>
      <ul className="mt-3 space-y-1.5">
        {plan.map((p) => (
          <li key={p.task} className="flex items-center gap-2.5 rounded-xl bg-white px-3 py-2.5 ring-1 ring-black/[0.04]">
            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${p.done ? "bg-violet text-white" : "border-2 border-dashed border-violet/40"}`}>
              {p.done && (
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3" aria-hidden>
                  <path d="m5 10 3.5 3.5L15 7" />
                </svg>
              )}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[0.74rem] font-semibold text-ink">{p.task}</span>
              <span className="block text-[0.62rem] text-ink/50">{p.note}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center gap-3 rounded-xl bg-violet/[0.07] px-3 py-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-center text-[0.55rem] leading-tight font-bold text-violet ring-1 ring-violet/15">
          DEC
          <br />
          <span className="text-[0.8rem]">28</span>
        </span>
        <span>
          <span className="block text-[0.72rem] font-semibold text-ink">Follow-up with Dr. Mehra</span>
          <span className="block text-[0.62rem] text-ink/50">After your recheck</span>
        </span>
      </div>
      <div className="mt-auto space-y-2">
        <div className="flex items-center gap-2 rounded-xl bg-[#f4ffd6] px-3 py-2 text-[0.68rem] font-medium text-[#3d5500]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7aa800]" />
          Shared securely with Dr. Mehra
        </div>
        <div className="rounded-xl bg-ink py-2.5 text-center text-[0.75rem] font-semibold text-white">Share with my doctor</div>
      </div>
    </div>
  );
}

const SCREENS = [UploadScreen, UnderstandScreen, ActScreen];

/** A phone frame; `active` picks the screen, and switching crossfades with a slight lift. */
function Phone({ active, className = "" }: { active: number; className?: string }) {
  return (
    <div className={`relative aspect-[9/19] w-full rounded-[2.6rem] bg-ink p-2.5 shadow-[0_50px_100px_-40px_rgba(40,20,90,0.55),inset_0_0_0_1px_rgba(255,255,255,0.08)] ${className}`}>
      <div className="relative h-full overflow-hidden rounded-[2.1rem]">
        {SCREENS.map((Screen, i) => (
          <div
            key={i}
            aria-hidden={i !== active}
            className={`absolute inset-0 pt-7 transition-[opacity,translate,scale] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] ${
              i === active ? "translate-y-0 scale-100 opacity-100" : i < active ? "-translate-y-6 scale-[0.97] opacity-0" : "translate-y-6 scale-[0.97] opacity-0"
            } ${i === 0 ? "bg-[#14121c]" : "bg-[#fbfaff]"}`}
          >
            <Screen />
          </div>
        ))}
        <span className="absolute top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rounded-full bg-ink" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ Section */

export function HowItWorks() {
  const [blocks, active] = useActiveStep(STEPS.length);

  return (
    <section id="how-it-works" className="relative bg-white py-24 sm:py-32">
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-10 lg:px-20">
        <div className="max-w-3xl">
          <p className="flex items-center gap-3 text-[0.7rem] font-semibold tracking-[0.26em] text-ink/85 uppercase sm:text-[0.8rem]">
            <span aria-hidden className="h-[2px] w-8 rounded-full bg-violet" />
            How it works
          </p>
          <h2 className="mt-5 text-[clamp(2.4rem,5vw,4.5rem)] leading-[0.98] font-extrabold tracking-[-0.045em]">
            From paper to plan
            <br />
            <span className="text-violet">in three steps.</span>
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/60">
            Follow one lab report through Reovita, from a photo on your phone to a plan your doctor can see.
          </p>
        </div>

        <div className="mt-16 grid gap-10 lg:mt-8 lg:grid-cols-[1fr_20rem] lg:gap-24 xl:grid-cols-[1fr_21rem]">
          {/* Steps, with a rail whose violet fill follows the active step. */}
          <div className="relative">
            <div aria-hidden className="absolute top-0 bottom-0 left-[1.4rem] hidden w-px bg-ink/10 lg:block">
              <span
                className="block w-full origin-top bg-violet transition-[height] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)]"
                style={{ height: `${((active + 1) / STEPS.length) * 100}%` }}
              />
            </div>

            <ol>
              {STEPS.map((step, i) => (
                <li
                  key={step.verb}
                  ref={(el) => void (blocks.current[i] = el)}
                  data-step={i}
                  className="relative flex flex-col justify-center py-10 lg:min-h-[78vh] lg:py-0 lg:pl-20"
                >
                  <span
                    className={`mb-6 grid h-11 w-11 place-items-center rounded-full text-sm font-bold transition-colors duration-500 lg:absolute lg:top-1/2 lg:left-0 lg:mb-0 lg:-translate-y-[calc(50%+3.4rem)] ${
                      i <= active ? "bg-violet text-white shadow-[0_0_0_6px_rgba(117,69,237,0.12)]" : "bg-violet text-white lg:bg-white lg:text-ink/40 lg:shadow-none lg:ring-1 lg:ring-ink/10"
                    }`}
                  >
                    0{i + 1}
                  </span>
                  <div className={`transition-opacity duration-500 ${i === active ? "lg:opacity-100" : "lg:opacity-35"}`}>
                    <p className="text-[clamp(3rem,6vw,5.5rem)] leading-none font-extrabold tracking-[-0.05em] text-violet/15">{step.verb}</p>
                    <h3 className="mt-2 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">{step.title}</h3>
                    <p className="mt-4 max-w-md text-lg leading-relaxed text-ink/60">{step.body}</p>
                  </div>
                  {/* On narrow screens each step carries its own phone. */}
                  <Phone active={i} className="mx-auto mt-10 max-w-[17rem] lg:hidden" />
                </li>
              ))}
            </ol>
          </div>

          <div className="hidden lg:block">
            <div className="sticky top-[calc(50vh-23rem)]">
              {/* A soft violet and chartreuse halo behind the phone, like the disc behind the helix. */}
              <div aria-hidden className="absolute -inset-16 -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(117,69,237,0.16),rgba(212,255,63,0.08)_60%,transparent)]" />
              <Phone active={active} />
              <p aria-live="polite" className="mt-6 text-center text-sm font-medium text-ink/50">
                Step {active + 1} of 3 · {STEPS[active].verb}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
