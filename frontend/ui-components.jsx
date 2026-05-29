/* ════════════════════════════════════════════════════════════════
   Reusable UI primitives (shadcn-flavoured, Tailwind).
   Exported to window for use by app.jsx.
   ════════════════════════════════════════════════════════════════ */
const { useState, useRef, useEffect, useMemo } = React;

/* ── Sector toggle chip ── */
function SectorChip({ label, selected, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={
        "group inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-medium " +
        "transition-all duration-200 active:scale-95 " +
        (selected
          ? "border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 dark:border-indigo-500 dark:bg-indigo-500"
          : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:border-indigo-500")
      }
    >
      <span
        className={
          "grid place-items-center overflow-hidden transition-all duration-200 " +
          (selected ? "w-3.5 opacity-100" : "w-0 opacity-0")
        }
      >
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
          <path d="M2.5 6.2l2.3 2.3 4.7-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      {label}
    </button>
  );
}

/* ── Removable pill (selected list) ── */
function RemovablePill({ label, onRemove }) {
  return (
    <span className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
      {label}
      <button type="button" onClick={onRemove} className="grid place-items-center rounded-sm text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-200">
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
    </span>
  );
}

/* ── Labelled slider with live value ── */
function LabeledSlider({ label, value, min, max, step, onChange, format, accent }) {
  const pct = ((value - min) / (max - min)) * 100;
  const accentColor = accent || "#4f46e5";
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] font-medium text-slate-600 dark:text-slate-300">{label}</span>
        <span className="font-mono text-[13px] font-semibold tabular-nums text-slate-900 dark:text-slate-100">
          {format ? format(value) : value}
        </span>
      </div>
      <input
        type="range"
        min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="vi-range h-1.5 w-full cursor-pointer appearance-none rounded-full"
        style={{
          background: `linear-gradient(90deg, ${accentColor} ${pct}%, var(--track) ${pct}%)`,
          ["--thumb"]: accentColor,
        }}
      />
    </div>
  );
}

/* ── Stacked weight bar (segments) ── */
function StackedBar({ segments }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  return (
    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700/50">
      {segments.map((s, i) => (
        <div
          key={i}
          className="h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full"
          style={{ width: `${(s.value / total) * 100}%`, background: s.color }}
          title={`${s.label}: ${Math.round((s.value / total) * 100)}%`}
        />
      ))}
    </div>
  );
}

/* ── Collapsible / Accordion ── */
function Collapsible({ title, subtitle, defaultOpen, children, right }) {
  const [open, setOpen] = useState(!!defaultOpen);
  const inner = useRef(null);
  const [h, setH] = useState(defaultOpen ? "auto" : 0);

  useEffect(() => {
    if (!inner.current) return;
    if (open) {
      setH(inner.current.scrollHeight);
      const t = setTimeout(() => setH("auto"), 300);
      return () => clearTimeout(t);
    } else {
      setH(inner.current.scrollHeight);
      requestAnimationFrame(() => requestAnimationFrame(() => setH(0)));
    }
  }, [open, children]);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/60">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/30"
      >
        <span className="flex items-center gap-2.5">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
               className={"text-slate-400 transition-transform duration-300 " + (open ? "rotate-90" : "")}>
            <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>
            <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</span>
            {subtitle && <span className="block text-xs text-slate-400">{subtitle}</span>}
          </span>
        </span>
        {right}
      </button>
      <div style={{ height: h === "auto" ? "auto" : h + "px" }} className="transition-[height] duration-300 ease-out">
        <div ref={inner} className="border-t border-slate-100 px-5 py-5 dark:border-slate-700/60">
          {children}
        </div>
      </div>
    </div>
  );
}

/* ── Tiny normalised-value bar for breakdown table ── */
function MiniBar({ value, color }) {
  if (value == null) return <span className="text-slate-300 dark:text-slate-600">–</span>;
  return (
    <div className="flex items-center gap-1.5">
      <div className="h-1 w-7 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
        <div className="h-full rounded-full" style={{ width: `${Math.max(2, value * 100)}%`, background: color }} />
      </div>
      <span className="font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400">{(value * 100).toFixed(0)}</span>
    </div>
  );
}

/* ── Section heading inside config ── */
function ConfigSection({ title, hint, onReset, children }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-[13px] font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200">{title}</h4>
          {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
        </div>
        {onReset && (
          <button type="button" onClick={onReset}
                  className="rounded-md px-2 py-1 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-200">
            Reset
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

Object.assign(window, {
  SectorChip, RemovablePill, LabeledSlider, StackedBar,
  Collapsible, MiniBar, ConfigSection,
});
