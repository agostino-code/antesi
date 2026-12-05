import { useEffect, useMemo, useRef, useState } from "react";

type Phase = { id: string; label: string; short: string };

const PHASES: Phase[] = [
  { id: "receive", label: "Rilev.", short: "R" },
  { id: "classify", label: "Classif.", short: "C" },
  { id: "reconcile", label: "Riconc.", short: "R" },
  { id: "forecast", label: "Forecast", short: "F" },
  { id: "report", label: "Report", short: "R" },
];

type Tone = "ok" | "ai" | "dim";
type LogLine = { t: string; text: string; tone: Tone };

const LOG_POOL: Record<string, { text: string; tone: Tone }[][]> = {
  receive: [
    [{ text: "→ fattura #1043 ricevuta (SdI / cassetto)", tone: "dim" }],
    [{ text: "→ 18 movimenti estratto Banca 24 · import", tone: "dim" }],
  ],
  classify: [
    [{ text: "AI → «Utenze / energia» · 98,2%", tone: "ai" }],
    [{ text: "AI → «Forniture SaaS» · 99,1%", tone: "ai" }],
  ],
  reconcile: [
    [{ text: "→ riconciliata col cassetto fiscale · ✓", tone: "ok" }],
    [{ text: "→ saldo Banca 24 · € 12.480,00", tone: "dim" }],
  ],
  forecast: [
    [{ text: "→ forecast Q1 · scostamento +1,8%", tone: "ai" }],
    [{ text: "→ margini proiettati al 31/03 · 92%", tone: "dim" }],
  ],
  report: [
    [{ text: "→ report sintetico inviato al consulente", tone: "ok" }],
    [{ text: "ciclo completato · nuovo ciclo in arrivo…", tone: "dim" }],
  ],
};

const BASE_SECONDS = 14 * 3600 + 2 * 60 + 11;

function fmtClock(totalSeconds: number) {
  const s = base(totalSeconds);
  const h = Math.floor(s / 3600) % 24;
  const m = Math.floor((s % 3600) / 60);
  const x = Math.floor(s % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}`;
}
function base(s: number) { return (BASE_SECONDS + s) % 86400; }

function pick(pool: { text: string; tone: Tone }[][], seed: number) {
  return pool[seed % pool.length];
}

function Icon({ type, className }: { type: string; className?: string }) {
  const common = "h-full w-full";
  const svg = (inner: React.ReactNode) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className ?? common}>{inner}</svg>
  );
  switch (type) {
    case "receipt":
      return svg(<><path d="M5 3h14v18l-2.4-1.6L14.2 21l-2.2-1.6L9.8 21l-2.4-1.6L5 21Z" /><path d="M9 8h6M9 12h6" /></>);
    case "tag":
      return svg(<><path d="M3.5 8.2v7.3a1.8 1.8 0 0 0 1.8 1.8h7.4a1.9 1.9 0 0 0 1.3-.55l4.5-4.4a2 2 0 0 0 0-2.8l-4.8-4.8a1.9 1.9 0 0 0-1.3-.55H6.1a1.9 1.9 0 0 0-1.8 1.7Z" /><circle cx="8.4" cy="9" r="1.3" /></>);
    case "check-shield":
      return svg(<><path d="M12 3 5.5 5.5v4.6c0 4.6 2.7 7.8 6.5 9.4 3.8-1.6 6.5-4.8 6.5-9.4V5.5Z" /><path d="m9 11.5 2.2 2.2L15.4 9.4" /></>);
    case "trend":
      return svg(<><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></>);
    case "send":
      return svg(<><path d="M21.5 2.5 10 14" /><path d="M21.5 2.5 14.2 21.5l-4.2-7.5-7.5-4.2Z" /></>);
    default:
      return svg(<><circle cx="12" cy="12" r="9" /></>);
  }
}

const ICONS = ["receipt", "tag", "check-shield", "trend", "send"];

export default function AgentConsole() {
  const reduced = useMemo(() => (typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false), []);
  const [tick, setTick] = useState(0);
  const [log, setLog] = useState<LogLine[]>(() => {
    const t = BASE_SECONDS;
    return [
      { t: fmtClock(t + 1), text: "→ fattura #1042 ricevuta (SdI / cassetto)", tone: "dim" },
      { t: fmtClock(t + 3), text: "AI → «Utenze / energia» · 98,2%", tone: "ai" },
    ];
  });
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);

  // Pause the simulation when the console scrolls out of view (saves CPU/battery).
  useEffect(() => {
    const el = shellRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) setInView(e.isIntersecting);
      },
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !inView) return;
    const id = setInterval(() => setTick((v) => v + 1), 2000);
    return () => clearInterval(id);
  }, [reduced, inView]);

  const phase = tick % 5;
  const isDone = tick > 0 && (tick % 6 === 5);

  useEffect(() => {
    if (tick === 0) return;
    const step = tick % 5;
    const clock = (BASE_SECONDS + tick * 3) as number;
    const lines: LogLine[] = pick(LOG_POOL[PHASES[step].id], Math.floor(tick / 1)).map((l, i) => ({
      t: fmtClock(clock + i),
      text: l.text,
      tone: l.tone,
    }));
    if (tick % 6 === 5) lines.push({ t: fmtClock(clock + 2), text: "ciclo completato · nuovo ciclo in arrivo…", tone: "dim" });
    setLog((prev) => [...prev, ...lines].slice(-7));
  }, [tick]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log]);

  const activePhase = reduced ? 2 : phase;

  return (
    <div
      ref={shellRef}
      className={`agent-shell w-full text-left ${inView ? "" : "is-paused"}`}
      role="img"
      aria-label="Simulazione dell'agente AI di Antesi che lavora in continuo"
    >
      <div className="agent-head">
        <span className="agent-dot live" aria-hidden="true" />
        <span className="font-mono text-[0.72rem] font-semibold tracking-widest text-[#b8cdc0] uppercase">antesi · agente</span>
        <span className="ml-auto inline-flex items-center gap-2 rounded-full border border-[#2e4635] px-2.5 py-0.5 font-mono text-[0.62rem] tracking-widest text-[#5ed598] uppercase">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#5ed598] live-pulse" />
          Live
        </span>
      </div>

      <div className="px-5 pt-5 pb-2">
        <div className="flex items-start justify-between gap-2" role="list" aria-label="Pipeline dell'agente">
          {PHASES.map((p, i) => {
            const state = i < activePhase ? "done" : i === activePhase ? "active" : "pending";
            const prevState = i === 0 ? null : i < activePhase || i === activePhase ? "done" : "pending";
            return (
              <div key={p.id} className="flex min-w-0 flex-1 flex-col items-center gap-1.5" role="listitem">
                <div className="flex w-full items-center justify-center gap-1 sm:gap-1.5">
                  {i > 0 && <span className={`pipe-link hidden h-0.5 flex-1 sm:block ${prevState === "done" ? "pipe-link-on" : ""}`} aria-hidden="true" />}
                  <div className={`pipe-node relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border sm:h-11 sm:w-11 ${state === "active" ? "pipe-active" : state === "done" ? "pipe-done" : "pipe-pending"}`}>
                    <span className="h-5 w-5" aria-hidden="true"><Icon type={ICONS[i]} /></span>
                    {state === "done" && (
                      <span className="pipe-check absolute -right-1 -top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#5ed598] text-[#0d1c12]">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="h-2.5 w-2.5"><path d="M4.5 12.5 10 18 19.5 6.5" /></svg>
                      </span>
                    )}
                  </div>
                  {i < PHASES.length - 1 && <span className={`pipe-link hidden h-0.5 flex-1 sm:block ${prevState === "done" ? "pipe-link-on" : ""}`} aria-hidden="true" />}
                </div>
                <span className={`max-w-16 text-center text-center font-mono text-[0.6rem] leading-tight tracking-wide uppercase ${state === "active" ? "text-[#e8ece4]" : "text-[#6f8675]"}`}>{p.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div ref={scrollRef} className="agent-log mt-1 max-h-40 overflow-y-auto px-5 py-3" aria-hidden="true">
        {log.map((l, i) => (
          <div key={`${l.t}-${i}`} className="agent-log-line flex gap-2.5">
            <span className="t">{l.t}</span>
            <span className={l.tone === "ai" ? "ai" : l.tone === "ok" ? "ok" : ""}>{l.text}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[#223526] px-5 py-3">
        <span className="font-mono text-[0.62rem] tracking-widest text-[#6f8675] uppercase">ciclo in corso</span>
        <div className="flex items-end gap-1.5" aria-hidden="true">
          {[0.45, 0.7, 0.55, 0.85, 0.62, 0.95, 0.78].map((h, i) => (
            <span key={i} className="chart-bar" style={{ height: `${h * 26}px`, animationDelay: `${i * 120}ms` }} />
          ))}
        </div>
        <span className="font-mono text-[0.62rem] tracking-widest text-[#5ed598] uppercase">+12,4 k€</span>
      </div>
    </div>
  );
}
