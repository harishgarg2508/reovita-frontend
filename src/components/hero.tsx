const tracks = [
  { name: "Web", detail: "Next.js", state: "Live", active: true },
  { name: "Mobile", detail: "React Native", state: "Live", active: true },
  { name: "Backend", detail: "To be decided", state: "Planning", active: false },
];

export function Hero() {
  return (
    <section className="relative isolate flex min-h-svh flex-1 flex-col overflow-hidden">
      {/* Glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-1/4 left-1/2 h-[70vmax] w-[70vmax] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(52,211,153,0.22),transparent_60%)] blur-3xl animate-drift" />
        <div className="absolute -bottom-1/3 -right-1/4 h-[60vmax] w-[60vmax] rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.12),transparent_60%)] blur-3xl animate-drift-slow" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      </div>

      {/* Top bar */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8">
        <span className="flex items-center gap-2 text-sm font-medium tracking-wide">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          vita
        </span>
        <span className="font-mono text-xs text-white/40">v0.1 · 2026</span>
      </header>

      {/* Content */}
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-6 py-20 text-center sm:px-10">
        <div className="animate-rise inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-xs text-white/70 backdrop-blur">
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 rounded-full bg-emerald-400 animate-beat" />
            <span className="relative h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Project started
        </div>

        <h1
          className="animate-rise mt-8 font-serif text-[clamp(4.5rem,16vw,12rem)] leading-[0.85] tracking-tight"
          style={{ animationDelay: "120ms" }}
        >
          <span className="bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent">
            Vita
          </span>
        </h1>

        <p
          className="animate-rise mt-6 max-w-xl font-serif text-2xl italic text-white/70 sm:text-3xl"
          style={{ animationDelay: "240ms" }}
        >
          Something new is coming to life.
        </p>

        <p
          className="animate-rise mt-4 max-w-md text-sm leading-relaxed text-white/45 sm:text-base"
          style={{ animationDelay: "320ms" }}
        >
          We&apos;ve laid the first stones. The web and mobile apps are set
          up, and the rest is on its way.
        </p>

        {/* Tracks */}
        <ul
          className="animate-rise mt-14 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3"
          style={{ animationDelay: "440ms" }}
        >
          {tracks.map((track) => (
            <li
              key={track.name}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-left backdrop-blur transition-colors hover:border-white/20 hover:bg-white/[0.05]"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{track.name}</span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                    track.active
                      ? "bg-emerald-400/10 text-emerald-300"
                      : "bg-amber-300/10 text-amber-200"
                  }`}
                >
                  {track.state}
                </span>
              </div>
              <p className="mt-6 font-mono text-xs text-white/40">
                {track.detail}
              </p>
              <div className="mt-3 h-px w-full overflow-hidden bg-white/10">
                <div
                  className={`h-full ${
                    track.active ? "w-1/4 bg-emerald-400" : "w-[6%] bg-amber-300"
                  }`}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <footer className="mx-auto w-full max-w-6xl px-6 pb-6 text-center font-mono text-[11px] text-white/30 sm:px-10 sm:pb-8">
        Day one.
      </footer>
    </section>
  );
}
