import { useEffect, useRef, useState } from "react";
import { CONTACT_EMAIL, FORM_ENDPOINT } from "../config";

type Status = "idle" | "sending" | "sent" | "error";

export default function DemoFormModal() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const cardRef = useRef<HTMLDivElement | null>(null);
  const firstFieldRef = useRef<HTMLInputElement | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  // Open via any [data-open-demo] trigger (nav, drawer, hero, final CTA, footer).
  useEffect(() => {
    const onClick = (e: Event) => {
      const t = e.target as HTMLElement | null;
      if (!t || !t.closest) return;
      const trigger = t.closest("[data-open-demo]") as HTMLElement | null;
      if (!trigger) return;
      e.preventDefault();
      lastFocusRef.current = trigger;
      setStatus("idle");
      setError("");
      setOpen(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // ESC to close, lock scroll, move focus in, trap Tab, restore focus on close.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key === "Tab" && cardRef.current) {
        const focusables = cardRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => firstFieldRef.current?.focus(), 40);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = () => {
    setOpen(false);
    setStatus("idle");
    setError("");
    lastFocusRef.current?.focus?.();
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const studio = String(data.get("studio") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name || !email) {
      setError("Compila nome ed email.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Inserisci un indirizzo email valido.");
      return;
    }
    setError("");
    setStatus("sending");

    const payload = { name, email, studio, message };
    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("request failed");
      } else {
        const subject = encodeURIComponent("Richiesta demo — Antesi");
        const body = encodeURIComponent(
          `Nome: ${name}\nEmail: ${email}\nStudio/Ditta: ${studio || "—"}\n\n${message || "(nessun messaggio)"}`
        );
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      }
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
      setError(`Invio non riuscito. Scriveteci a ${CONTACT_EMAIL}.`);
    }
  };

  if (!open) return null;

  return (
    <div
      className="demo-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-modal-title"
        className="demo-card"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Chiudi"
          className="demo-close"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>

        {status === "sent" ? (
          <div className="demo-sent" role="status">
            <span className="demo-sent-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7"><path d="M4.5 12.5 10 18 19.5 6.5" /></svg>
            </span>
            <h2 id="demo-modal-title" className="font-display mt-4 text-2xl">Richiesta inviata!</h2>
            <p className="muted mt-2 text-sm leading-relaxed">
              Grazie. Vi ricontattiamo a breve per fissare la demo.
            </p>
            <button type="button" onClick={close} className="btn btn-primary mt-6">
              Chiudi
            </button>
          </div>
        ) : (
          <>
            <p className="section-kicker">Demo</p>
            <h2 id="demo-modal-title" className="font-display mt-2 text-3xl">Richiedi la demo</h2>
            <p className="muted mt-3 text-sm leading-relaxed">
              Lasciate i vostri contatti: vi mostriamo l’agente al lavoro. Demo a fine gennaio 2027,
              pilota con 3 studi da febbraio.
            </p>

            <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-sm font-medium">
                  Nome e cognome *
                  <input
                    ref={firstFieldRef}
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    className="demo-input"
                    placeholder="Es. Marco Rossi"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-medium">
                  Email *
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="demo-input"
                    placeholder="nome@studio.it"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Studio / Ditta
                <input
                  name="studio"
                  type="text"
                  autoComplete="organization"
                  className="demo-input"
                  placeholder="Es. Studio Bianchi — Milano"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Messaggio (facoltativo)
                <textarea
                  name="message"
                  rows={3}
                  className="demo-input resize-none"
                  placeholder="Raccontateci come lavorate oggi…"
                />
              </label>

              {error && (
                <p role="alert" className="text-sm font-medium text-petal">{error}</p>
              )}

              <button type="submit" disabled={status === "sending"} className="btn btn-primary mt-1 justify-center">
                {status === "sending" ? "Invio…" : "Invia richiesta"}
              </button>
              <p className="text-center text-xs text-muted">
                Nessuno spam: usiamo i dati solo per la demo.
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}