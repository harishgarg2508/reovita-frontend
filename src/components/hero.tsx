"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import logo from "../../public/reovita-logo.png";

const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false });

// Destinations are placeholders until those pages exist.
const LINKS = {
  getStarted: "#get-started",
  getApp: "#get-app",
  appStore: "#app-store",
  playStore: "#google-play",
};

const STORES = [
  { href: LINKS.appStore, kicker: "Download on the", name: "App Store", Icon: AppleIcon },
  { href: LINKS.playStore, kicker: "Get it on", name: "Google Play", Icon: GooglePlayIcon },
];
const STORY_VIDEO_SRC: string | null = null;

// Each link scrolls to a section of this page.
const nav = [
  { label: "Home", href: "/", active: true },
  { label: "Features", href: "#features" },
  { label: "How it Works", href: "#how-it-works" },
  { label: "Contact", href: "#contact" },
];

const headline = ["Don't", "Just", "Track."];

const values = [
  { word: "Understand", line: "Make sense of your medical history and reports." },
  { word: "Prevent", line: "Identify potential health risks and take proactive steps." },
  { word: "Improve", line: "Make more informed decisions about your health and nutrition." },
  { word: "Thrive", line: "Build healthier habits for a healthier future." },
];
const VALUE_INTERVAL = 3200;
/** The first switch waits until the headline entrance has finished. */
const VALUE_START = 1800;

/** Index of the value currently shown; holds on the first one when the visitor prefers reduced motion. */
function useRotatingValue() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let interval: number | undefined;
    const start = window.setTimeout(() => {
      setIndex(1);
      interval = window.setInterval(() => setIndex((i) => (i + 1) % values.length), VALUE_INTERVAL);
    }, VALUE_START + VALUE_INTERVAL - 1000);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(interval);
    };
  }, []);
  return index;
}

/**
 * Every option is stacked in the same grid cell so the slot always takes the size of the
 * largest one: swapping never shifts the layout. The outgoing option fades out before the
 * incoming one fades in, so the two never overlap.
 */
function Crossfade({ active, items, itemClassName }: { active: number; items: React.ReactNode[]; itemClassName?: string }) {
  return (
    <span aria-hidden className="grid">
      {items.map((item, i) => (
        <span
          key={i}
          className={`[grid-area:1/1] transition-[opacity,translate] ease-out ${itemClassName ?? ""} ${
            i === active ? "translate-y-0 opacity-100 delay-300 duration-500" : "-translate-y-[0.08em] opacity-0 duration-300"
          }`}
        >
          {item}
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  const valueIndex = useRotatingValue();
  const sectionRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLDialogElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-background text-ink"
    >
      {/* 3D scene */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <HeroScene eventSource={sectionRef} />
        {/* Fades the bottom of the scene into the Features background, so the two sections flow into each other. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-[linear-gradient(180deg,rgba(251,250,255,0)_0%,rgba(251,250,255,0.55)_45%,rgba(251,250,255,0.9)_75%,#fbfaff_100%)]" />
        {/* Shallow depth of field: the foreground plant in the bottom-left corner melts into a soft white haze.
            The blur re-filters the live scene every frame, so the scene's lightest levels keep only the haze. */}
        <div className="pointer-events-none absolute bottom-0 left-0 hidden h-[60%] w-[34%] bg-[radial-gradient(ellipse_at_bottom_left,rgba(255,255,255,0.28)_0%,rgba(255,255,255,0.08)_45%,transparent_70%)] backdrop-blur-[4px] [mask-image:radial-gradient(ellipse_at_bottom_left,black_30%,transparent_72%)] md:block [[data-hero-lite]~&]:backdrop-blur-none" />
        {/* On narrow screens the copy sits over the scene, so fade the scene out behind it in the background colour. */}
        <div className="pointer-events-none absolute inset-0 lg:hidden bg-[linear-gradient(180deg,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.8)_50%,rgba(255,255,255,0)_80%)]" />
      </div>

      {/* Nav */}
      <header className="animate-fade-down relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 pt-5 sm:px-10 sm:pt-7 lg:px-20">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Reovita home">
          <Image src={logo} alt="" preload sizes="48px" className="h-9 w-auto sm:h-12" />
          {/* Deep green wordmark with a metallic gold "o", echoing the logo's leaf and figure. */}
          <span className="bg-[linear-gradient(160deg,#2a7a50_0%,#174a31_55%,#0e3322_100%)] bg-clip-text text-[1.75rem] leading-none font-extrabold tracking-[-0.035em] text-transparent [filter:drop-shadow(0_1px_0_rgba(255,255,255,0.9))_drop-shadow(0_2px_3px_rgba(23,74,49,0.22))] sm:text-[2.2rem]">
            Re
            <span className="bg-[linear-gradient(170deg,#f6dc94_0%,#d4a64f_45%,#9a6b25_100%)] bg-clip-text text-transparent">o</span>
            vita
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-11 text-[0.95rem] text-ink/75">
            {nav.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className="relative py-2 transition-colors hover:text-ink aria-[current=page]:font-medium aria-[current=page]:text-ink"
                >
                  {item.label}
                  {item.active && (
                    <span className="absolute -bottom-1 left-1/2 h-1 w-3.5 -translate-x-1/2 rounded-full bg-ink" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            aria-label="Search"
            className="grid h-12 w-12 place-items-center rounded-full bg-white/70 shadow-[0_8px_24px_-12px_rgba(76,46,160,0.5)] backdrop-blur transition hover:scale-105 hover:bg-white sm:h-14 sm:w-14"
          >
            <SearchIcon className="h-5 w-5" />
          </button>
          <Link
            href={LINKS.getApp}
            className="group hidden items-center gap-2.5 rounded-full bg-ink px-7 py-4 text-[0.95rem] font-medium text-white transition hover:bg-[#1f1b33] sm:flex"
          >
            Get the App
            <ArrowIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="grid h-12 w-12 place-items-center rounded-full bg-ink text-white lg:hidden"
          >
            <MenuIcon open={menuOpen} />
          </button>
        </div>

        {menuOpen && (
          <div className="animate-fade-down absolute inset-x-5 top-20 rounded-3xl bg-white/85 p-3 shadow-xl backdrop-blur-xl sm:inset-x-10 lg:hidden">
            {nav.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="block rounded-2xl px-4 py-3 text-ink/80 hover:bg-lavender/40 hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
            <Link href={LINKS.getApp} className="mt-1 block rounded-2xl bg-ink px-4 py-3 text-center text-white sm:hidden">
              Get the App
            </Link>
          </div>
        )}
      </header>

      {/* Copy */}
      <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-start px-5 pt-12 sm:px-10 sm:pt-16 lg:justify-center lg:px-20 lg:pt-0 lg:pb-10">
        {/* A short violet rule leads into the line; the soft white halo keeps it crisp over the doorway behind. */}
        <p className="animate-fade-up flex items-center gap-2.5 text-[0.68rem] font-semibold tracking-[0.18em] whitespace-nowrap text-ink/85 sm:gap-3 sm:tracking-[0.26em] uppercase [text-shadow:0_0_12px_rgba(255,255,255,0.95),0_0_2px_rgba(255,255,255,0.9)] sm:text-[0.8rem]">
          <span aria-hidden className="h-[2px] w-6 shrink-0 rounded-full bg-violet sm:w-8" />
          Your family&apos;s health, in one place
        </p>

        <h1 className="mt-5 text-[clamp(2.7rem,5.8vw,6.25rem)] leading-[0.95] font-extrabold tracking-[-0.05em]">
          <span className="sr-only">
            Don&apos;t just track. {values.map((v) => v.word).join(", ")}.
          </span>
          <span aria-hidden className="block">
            {headline.map((word, wi) => (
              <span
                key={word}
                className={`-mb-[0.12em] inline-block overflow-hidden pr-[0.04em] pb-[0.12em] align-bottom ${
                  wi < headline.length - 1 ? "mr-[0.2em]" : ""
                }`}
              >
                <span className="animate-word inline-block" style={{ animationDelay: `${180 + wi * 110}ms` }}>
                  {word}
                </span>
              </span>
            ))}
          </span>
          <span aria-hidden className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
            <span className="animate-word block" style={{ animationDelay: "510ms" }}>
              <Crossfade active={valueIndex} itemClassName="accent-word uppercase" items={values.map((v) => `${v.word}.`)} />
            </span>
          </span>
        </h1>

        <p
          className="animate-fade-up mt-6 max-w-[30rem] text-base leading-relaxed text-ink/75 sm:text-xl"
          style={{ animationDelay: "650ms" }}
        >
          <span className="sr-only">{values.map((v) => `${v.word}: ${v.line}`).join(" ")}</span>
          <Crossfade active={valueIndex} items={values.map((v) => v.line)} />
        </p>

        <div
          className="animate-fade-up pointer-events-auto mt-9 flex flex-wrap items-center gap-6 sm:gap-8"
          style={{ animationDelay: "780ms" }}
        >
          <Link
            href={LINKS.getStarted}
            className="group inline-flex items-center gap-3 rounded-full bg-ink px-9 py-[1.15rem] text-lg font-medium text-white shadow-[0_18px_40px_-18px_rgba(20,10,60,0.8)] transition duration-300 hover:scale-[1.03] hover:bg-[#1f1b33] active:scale-[0.98]"
          >
            Get Started
            <ArrowIcon className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1.5" />
          </Link>
          <button
            type="button"
            onClick={() => storyRef.current?.showModal()}
            className="group inline-flex items-center gap-4 text-lg font-semibold"
          >
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white/70 shadow-[0_10px_30px_-14px_rgba(76,46,160,0.6)] backdrop-blur transition duration-300 group-hover:scale-110 group-hover:-rotate-12 group-hover:bg-white">
              <PlayIcon className="ml-0.5 h-5 w-5" />
            </span>
            Watch Our Story
          </button>
        </div>

        {/* Store badges: tells visitors at a glance there is an iPhone and an Android app. */}
        <div
          className="animate-fade-up pointer-events-auto mt-8 flex flex-wrap items-center gap-3"
          style={{ animationDelay: "900ms" }}
        >
          {STORES.map(({ href, kicker, name, Icon }) => (
            <Link
              key={name}
              href={href}
              aria-label={`${kicker} ${name}`}
              className="inline-flex items-center gap-2.5 rounded-xl bg-[#111111] py-2 pr-4 pl-3 text-white shadow-[0_10px_24px_-14px_rgba(20,10,60,0.7)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#2a2a2a]"
            >
              <Icon className="h-6 w-6" />
              <span className="leading-none">
                <span className="block text-[0.62rem] text-white/70">{kicker}</span>
                <span className="mt-0.5 block text-[1.05rem] font-semibold tracking-tight">{name}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>

      <StoryDialog ref={storyRef} />
    </section>
  );
}

function StoryDialog({ ref }: { ref: React.RefObject<HTMLDialogElement | null> }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  return (
    <dialog
      ref={ref}
      aria-label="Our story"
      onClose={() => videoRef.current?.pause()}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="story-dialog m-auto w-[min(92vw,960px)] overflow-hidden rounded-3xl bg-ink p-0 text-white backdrop:bg-[#140c2e]/60 backdrop:backdrop-blur-md"
    >
      <div className="relative aspect-video">
        {STORY_VIDEO_SRC ? (
          <video ref={videoRef} src={STORY_VIDEO_SRC} controls autoPlay playsInline className="h-full w-full" />
        ) : (
          <div className="grid h-full place-items-center bg-[radial-gradient(circle_at_center,#3a2780,#140c2e)] p-8 text-center">
            <div>
              <Image
                src={logo}
                alt=""
                sizes="80px"
                className="mx-auto h-20 w-auto drop-shadow-[0_8px_28px_rgba(212,166,79,0.35)]"
              />
              <p className="mt-4 text-2xl font-bold tracking-tight">Our story is coming soon.</p>
              <p className="mt-2 text-white/60">We&apos;re putting the finishing touches on it.</p>
            </div>
          </div>
        )}
        <form method="dialog">
          <button
            aria-label="Close"
            className="absolute top-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-white/15 backdrop-blur transition hover:bg-white/30"
          >
            <MenuIcon open />
          </button>
        </form>
      </div>
    </dialog>
  );
}

/* Icons */

type IconProps = { className?: string };

function ArrowIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M3.5 10h13M11.5 5l5 5-5 5" />
    </svg>
  );
}

function SearchIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className={className} aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

function AppleIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.9 1.15 9.15.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.4-.92-2.39-3.67ZM14.1 5.85c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.09 1.75-.96 2.79 1.02.08 2.05-.51 2.68-1.27Z" />
    </svg>
  );
}

function GooglePlayIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M3.6 2.3 13.4 12l-9.8 9.7c-.35-.2-.6-.6-.6-1.1V3.4c0-.5.25-.9.6-1.1Z" fill="#00d7fe" />
      <path d="m16.6 8.8-3.2 3.2-9.8-9.7c.3-.2.75-.2 1.15 0l11.85 6.5Z" fill="#00f076" />
      <path d="m16.6 15.2-11.85 6.5c-.4.2-.85.2-1.15 0l9.8-9.7 3.2 3.2Z" fill="#ff3a44" />
      <path d="m20.4 10.7-3.8-1.9-3.2 3.2 3.2 3.2 3.8-1.9c.95-.5.95-2.1 0-2.6Z" fill="#ffd400" />
    </svg>
  );
}

function PlayIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" className={className} aria-hidden>
      <path d="M5 3.5v13l11-6.5-11-6.5Z" />
    </svg>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" className="h-5 w-5" aria-hidden>
      {open ? <path d="M5 5l10 10M15 5 5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
    </svg>
  );
}
