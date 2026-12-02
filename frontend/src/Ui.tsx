import { useEffect, useState } from "react";
import type { ReactNode, SelectHTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { errorText } from "./api";
import logo from "./assets/reindeers-logo.webp";

// ---------------------------------------------------------------------------
// Shared building blocks used across the app
// (change a colour or an icon here and it updates everywhere)
// ---------------------------------------------------------------------------
export type Notice = { type: "success" | "error"; text: string } | null;
export type IconProps = { className?: string };

// ---------------------------------------------------------------------------
// Shared styles
// ---------------------------------------------------------------------------
export const panel = "relative overflow-hidden rounded-md border border-line border-t-2 border-t-ink bg-white";
export const inputCls =
  "h-12 w-full rounded-md border border-line bg-white px-4 text-[15px] outline-none transition-colors hover:border-slate-400 focus:border-cobalt focus:ring-2 focus:ring-mist";
export const selectCls = `${inputCls} appearance-none pr-10`;
export const primaryBtn =
  "inline-flex h-12 items-center justify-center gap-2 rounded-md bg-cobalt px-6 text-sm font-bold text-white transition-colors hover:bg-cobalt-dark disabled:cursor-not-allowed disabled:opacity-60";
export const secondaryBtn =
  "inline-flex h-11 items-center justify-center gap-2 rounded-md border-[1.5px] border-ink bg-white px-4 text-sm font-bold text-ink transition-colors hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-50";
export const smallBtn =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded border border-line bg-white px-3 text-xs font-bold text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-50";

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------
export function CalculatorIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="5" y="3" width="14" height="18" rx="3" />
      <path d="M8 7h8M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15h.01" strokeLinecap="round" />
    </svg>
  );
}

export function UploadIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <path d="m5 12 4.5 4.5L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SearchIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" strokeLinecap="round" />
    </svg>
  );
}

function Icon({ className = "h-5 w-5", d }: IconProps & { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
export const ChartIcon = (p: IconProps) => <Icon {...p} d="M4 20V4m0 16h16M8 16v-5m4 5V8m4 8v-3" />;
export const HistoryIcon = (p: IconProps) => <Icon {...p} d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4m4-1v5l3 2" />;
export const TableIcon = (p: IconProps) => <Icon {...p} d="M4 5h16v14H4zM4 10h16M4 15h16M10 5v14" />;
export const UsersIcon = (p: IconProps) => (
  <Icon {...p} d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1m6.5-9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM21 19v-1a4 4 0 0 0-3-3.9M15.5 3.1a3.5 3.5 0 0 1 0 6.8" />
);
export const SettingsIcon = (p: IconProps) => (
  <Icon {...p} d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.3l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2.2-1.3L14.3 3h-4l-.4 2.4a7.6 7.6 0 0 0-2.2 1.3l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.6l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2.2 1.3l.4 2.4h4l.4-2.4a7.6 7.6 0 0 0 2.2-1.3l2.4 1 2-3.4-2-1.6c.1-.4.1-.9.1-1.3Z" />
);
export const ActivityIcon = (p: IconProps) => <Icon {...p} d="M3 12h4l3-8 4 16 3-8h4" />;
export const DownloadIcon = (p: IconProps) => <Icon {...p} d="M12 4v12m0 0-4.5-4.5M12 16l4.5-4.5M5 20h14" />;
export const PrinterIcon = (p: IconProps) => (
  <Icon {...p} d="M7 9V4h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v6H7z" />
);
export const PlusIcon = (p: IconProps) => <Icon {...p} d="M12 5v14M5 12h14" />;
export const TrashIcon = (p: IconProps) => <Icon {...p} d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" />;
export const CloseIcon = (p: IconProps) => <Icon {...p} d="m6 6 12 12M18 6 6 18" />;
export const KeyIcon = (p: IconProps) => <Icon {...p} d="M15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm-3 3v9m0-4h3m-3 2h2" />;
export const AlertIcon = (p: IconProps) => (
  <Icon {...p} d="M12 9v4m0 4h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
);

// ---------------------------------------------------------------------------
// Small pieces
// ---------------------------------------------------------------------------
export function Spinner({ className = "border-white/40 border-t-white" }: { className?: string }) {
  return <span className={`h-4 w-4 animate-spin rounded-full border-2 ${className}`} />;
}

/** "Try the demo": signs in to the shared demo account, with its own busy and error states. */
export function DemoButton({ onDemo, variant = "primary", className = "" }: { onDemo: () => Promise<void>; variant?: "primary" | "secondary"; className?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const start = async () => {
    setBusy(true);
    setError("");
    try {
      await onDemo();
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };
  const primary = variant === "primary";
  return (
    <div className={className}>
      <button type="button" onClick={start} disabled={busy} className={`${primary ? primaryBtn : `${secondaryBtn} h-12`} w-full`}>
        {busy && <Spinner className={primary ? undefined : "border-ink/25 border-t-ink"} />}
        {busy ? "Opening the demo..." : "Try the demo"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return <label className="mb-2 block text-sm font-semibold text-slate-700">{children}</label>;
}

/** Label + input wrapper used in forms. */
export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-slate-400">{hint}</span>}
    </label>
  );
}

/** Native select with the brand chevron. */
export function Select({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select {...props} className={`${selectCls} ${className}`} />
      <svg viewBox="0 0 20 20" className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M5.3 7.7a1 1 0 0 1 1.4 0l3.3 3.3 3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" clipRule="evenodd" />
      </svg>
    </div>
  );
}

export function Banner({ notice }: { notice: Notice }) {
  if (!notice) return null;
  const style =
    notice.type === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : "border-red-200 bg-red-50 text-red-800";
  return (
    <div role="alert" className={`mb-5 rounded-md border px-4 py-3 text-sm font-medium ${style}`}>
      {notice.text}
    </div>
  );
}

export function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "ink" | "blue" | "green" | "amber" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-700",
    ink: "bg-ink text-white",
    blue: "bg-mist text-cobalt-dark",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-800",
  };
  return <span className={`inline-flex items-center whitespace-nowrap rounded px-2 py-0.5 text-xs font-bold ${tones[tone]}`}>{children}</span>;
}

// Courier mark colours, chosen by name or carrier code (falls back to slate for new couriers)
const accents: Record<string, [string, string]> = {
  dhl: ["#000000", "#ffffff"],
  fedex: ["#0a3dff", "#ffffff"],
  fdx: ["#0a3dff", "#ffffff"],
  ups: ["#c9d4ff", "#000000"],
};
function coloursFor(name: string): [string, string] {
  const key = Object.keys(accents).find((k) => name.toLowerCase().includes(k));
  return key ? accents[key] : ["#475569", "#ffffff"];
}

export function CourierMark({ name, size = "h-10 w-10" }: { name: string; size?: string }) {
  const [bg, fg] = coloursFor(name);
  return (
    <span className={`font-wide grid ${size} shrink-0 place-items-center rounded text-sm font-black`} style={{ backgroundColor: bg, color: fg }}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export function EmptyState({ title, text }: { title: string; text?: string }) {
  return (
    <div className="rounded-md border border-dashed border-line bg-canvas/60 px-6 py-12 text-center">
      <p className="font-bold text-slate-700">{title}</p>
      {text && <p className="mt-1 text-sm text-slate-500">{text}</p>}
    </div>
  );
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-end gap-2 pt-4 text-sm text-slate-500">
      <button type="button" className={smallBtn} disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Previous
      </button>
      <span className="px-2">
        Page <strong className="text-slate-800">{page}</strong> of {pages}
      </span>
      <button type="button" className={smallBtn} disabled={page >= pages} onClick={() => onPage(page + 1)}>
        Next
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------
// Logo + name, used in the app header, the landing page and the login page
export function Brand({ size = "md" }: { size?: "md" | "lg" }) {
  const big = size === "lg";
  return (
    <div className="flex items-center gap-3">
      <img src={logo} alt="" draggable={false} className={`${big ? "h-12 w-12" : "h-10 w-10"} shrink-0 select-none object-contain`} />
      <div className="leading-none">
        <p className={`font-wide font-extrabold tracking-[-0.01em] text-ink ${big ? "text-2xl" : "text-lg sm:text-xl"}`}>Reindeers</p>
        <p className="mt-1 text-xs font-medium text-slate-500">Shipping rate portal</p>
      </div>
    </div>
  );
}

/** White panel with a black top rule and a title area. */
export function Card({
  title,
  description,
  actions,
  children,
  className = "",
  bodyClassName = "p-5 sm:p-7",
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={`${panel} ${className}`}>
      <div className="flex flex-col gap-3 border-b border-line-soft px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-7">
        <div>
          <h2 className="font-wide text-xl font-bold tracking-[-0.01em] text-ink">{title}</h2>
          {description && <p className="mt-1 max-w-[70ch] text-sm text-slate-600">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
      {children !== undefined && <div className={bodyClassName}>{children}</div>}
    </section>
  );
}

/** Pop-up dialog. Rendered at the end of <body> so it can be printed on its own. */
export function Modal({
  title,
  onClose,
  children,
  wide = false,
  actions,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  actions?: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return createPortal(
    <div
      className="modal-root fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/45 px-4 py-8"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`modal-panel relative w-full ${wide ? "max-w-4xl" : "max-w-lg"} overflow-hidden rounded-md border-t-2 border-ink bg-white shadow-[0_24px_60px_rgba(0,0,0,0.3)]`}
      >
        <div className="no-print flex items-center justify-between gap-3 border-b border-line-soft px-5 py-4 sm:px-6">
          <h2 className="font-wide text-lg font-bold text-ink">{title}</h2>
          <div className="flex items-center gap-2">
            {actions}
            <button type="button" onClick={onClose} aria-label="Close" className="rounded p-2 text-slate-500 hover:bg-canvas hover:text-ink">
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="modal-body p-5 sm:p-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
