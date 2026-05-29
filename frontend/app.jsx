/* ════════════════════════════════════════════════════════════════
   Deal Advisor Intelligence — main application (trainable, year-dynamic)
   ════════════════════════════════════════════════════════════════ */

// ── formatting helpers ──
const fmtM = (m) => {
  if (m == null || isNaN(m)) return "–";
  if (m >= 1000) return "$" + (m / 1000).toFixed(2).replace(/\.00$/, "") + "B";
  return "$" + Math.round(m).toLocaleString() + "M";
};
const fmtScore = (s) => (s * 100).toFixed(1);

const COLORS = {
  deals: "#3b82f6", amount: "#10b981", avg: "#f59e0b", brand: "#4f46e5",
};
// dynamic per-year palette
const YEAR_PALETTE = ["#fbbf24", "#60a5fa", "#34d399", "#f472b6", "#a78bfa", "#fb923c", "#22d3ee", "#a3e635", "#f87171", "#818cf8"];
const yearColor = (year, years) => {
  const i = years.indexOf(Number(year));
  return YEAR_PALETTE[(i < 0 ? 0 : i) % YEAR_PALETTE.length];
};

const SEED_FY_DEFAULTS = { 2024: 20, 2025: 35, 2026: 45 };
const defaultWeightFor = (y) => SEED_FY_DEFAULTS[y] != null ? SEED_FY_DEFAULTS[y] : 40;
const DEFAULTS = { lower: 0.5, upper: 2, table: { overview: 40, sector: 60 }, col: { deals: 25, amount: 40, avg: 35 } };

/* ── animated horizontal score bar ── */
function AnimatedBar({ pct, color }) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const t = requestAnimationFrame(() => requestAnimationFrame(() => setW(pct)));
    return () => cancelAnimationFrame(t);
  }, [pct]);
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700/60">
      <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${w}%`, background: color }} />
    </div>
  );
}

function RankBadge({ rank }) {
  const styles = {
    1: "bg-gradient-to-br from-amber-300 to-amber-500 text-amber-950 ring-amber-200",
    2: "bg-gradient-to-br from-slate-200 to-slate-400 text-slate-700 ring-slate-200",
    3: "bg-gradient-to-br from-orange-300 to-orange-600 text-orange-950 ring-orange-200",
  };
  const cls = styles[rank] || "bg-slate-100 text-slate-500 ring-slate-100 dark:bg-slate-700 dark:text-slate-300 dark:ring-slate-700";
  return <div className={"grid h-9 w-9 flex-shrink-0 place-items-center rounded-xl text-sm font-bold ring-4 ring-opacity-40 " + cls}>{rank}</div>;
}

/* ── detailed breakdown table (dynamic years) ── */
function BreakdownTable({ res, years }) {
  return (
    <div className="mt-3 overflow-x-auto rounded-lg border border-slate-100 dark:border-slate-700/60">
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/60 dark:border-slate-700/60 dark:bg-slate-800/40">
            <th className="px-2 py-1.5 text-left text-[10px] font-semibold uppercase tracking-wide text-slate-400">FY</th>
            <th colSpan="4" className="border-l border-slate-100 px-2 py-1.5 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:border-slate-700/60">Overview table</th>
            <th colSpan="4" className="border-l border-slate-100 px-2 py-1.5 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:border-slate-700/60">Sector table</th>
            <th className="border-l border-slate-100 px-2 py-1.5 text-right text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:border-slate-700/60">FY contrib.</th>
          </tr>
          <tr className="border-b border-slate-100 text-[10px] text-slate-400 dark:border-slate-700/60">
            <th className="px-2 py-1"></th>
            <th className="border-l border-slate-100 px-2 py-1 text-left font-medium dark:border-slate-700/60" style={{ color: COLORS.deals }}>Deals</th>
            <th className="px-2 py-1 text-left font-medium" style={{ color: COLORS.amount }}>Amt</th>
            <th className="px-2 py-1 text-left font-medium" style={{ color: COLORS.avg }}>Avg</th>
            <th className="px-2 py-1 text-right font-medium text-slate-500">Score</th>
            <th className="border-l border-slate-100 px-2 py-1 text-left font-medium dark:border-slate-700/60" style={{ color: COLORS.deals }}>Deals</th>
            <th className="px-2 py-1 text-left font-medium" style={{ color: COLORS.amount }}>Amt</th>
            <th className="px-2 py-1 text-left font-medium" style={{ color: COLORS.avg }}>Avg</th>
            <th className="px-2 py-1 text-right font-medium text-slate-500">Score</th>
            <th className="border-l border-slate-100 px-2 py-1 dark:border-slate-700/60"></th>
          </tr>
        </thead>
        <tbody>
          {years.map(year => {
            const f = res.fy[year];
            if (!f) return null;
            return (
              <tr key={year} className="border-b border-slate-50 last:border-0 dark:border-slate-700/40">
                <td className="px-2 py-2">
                  <span className="inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white" style={{ background: yearColor(year, years) }}>FY{String(year).slice(2)}</span>
                </td>
                <td className="border-l border-slate-100 px-2 py-2 dark:border-slate-700/60"><MiniBar value={f.ovDealsNorm} color={COLORS.deals} /></td>
                <td className="px-2 py-2"><MiniBar value={f.ovAmountNorm} color={COLORS.amount} /></td>
                <td className="px-2 py-2"><MiniBar value={f.ovAvgNorm} color={COLORS.avg} /></td>
                <td className="px-2 py-2 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">{f.ovScore == null ? "–" : fmtScore(f.ovScore)}</td>
                <td className="border-l border-slate-100 px-2 py-2 dark:border-slate-700/60"><MiniBar value={f.secDealsNorm} color={COLORS.deals} /></td>
                <td className="px-2 py-2"><MiniBar value={f.secAmountNorm} color={COLORS.amount} /></td>
                <td className="px-2 py-2"><MiniBar value={f.secAvgNorm} color={COLORS.avg} /></td>
                <td className="px-2 py-2 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">{f.secScore == null ? "–" : fmtScore(f.secScore)}</td>
                <td className="border-l border-slate-100 px-2 py-2 text-right font-mono font-semibold tabular-nums text-slate-700 dark:border-slate-700/60 dark:text-slate-200">{fmtScore(f.fyContribution)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function AdvisorCard({ res, rank, hasSize, idx, years }) {
  const [open, setOpen] = useState(false);
  const inner = useRef(null);
  const [h, setH] = useState(0);
  useEffect(() => {
    if (!inner.current) return;
    if (open) { setH(inner.current.scrollHeight); const t = setTimeout(() => setH("auto"), 300); return () => clearTimeout(t); }
    else { setH(inner.current.scrollHeight); requestAnimationFrame(() => requestAnimationFrame(() => setH(0))); }
  }, [open]);
  const pass = res.inRange;
  return (
    <div className="vi-rise rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-slate-700 dark:bg-slate-800/60" style={{ animationDelay: `${idx * 40}ms` }}>
      <div className="flex items-start gap-4 p-5">
        <RankBadge rank={rank} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-[17px] font-bold text-slate-900 dark:text-white">{res.advisor}</h3>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span>Avg deal <span className="font-semibold text-slate-700 dark:text-slate-200">{fmtM(res.weightedAvgDeal)}</span></span>
                <span className="text-slate-300 dark:text-slate-600">·</span>
                <span>{res.totalSectorDeals} sector {res.totalSectorDeals === 1 ? "deal" : "deals"}</span>
                <span className="text-slate-300 dark:text-slate-600">·</span>
                <span>{fmtM(res.totalSectorAmount)} total</span>
              </div>
            </div>
            <div className="flex-shrink-0 text-right">
              <div className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">{Math.round(res.scorePct)}%</div>
              <div className="text-[10px] font-medium uppercase tracking-wide text-slate-400">score</div>
            </div>
          </div>
          <div className="mt-3"><AnimatedBar pct={res.scorePct} color={COLORS.amount} /></div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <div>
              {hasSize && (pass
                ? <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>In range</span>
                : <span className="inline-flex items-center gap-1 rounded-md bg-orange-50 px-2 py-1 text-[11px] font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300"><span className="h-1.5 w-1.5 rounded-full bg-orange-500"></span>Outside range</span>)}
              {res.avgDealUsedFallback && <span className="ml-1.5 text-[10px] text-slate-400">avg from overview</span>}
            </div>
            <button type="button" onClick={() => setOpen(o => !o)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/10">
              {open ? "Hide" : "Score"} breakdown
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className={"transition-transform duration-300 " + (open ? "rotate-180" : "")}><path d="M3 4.5L6 7.5l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
          <div style={{ height: h === "auto" ? "auto" : h + "px" }} className="overflow-hidden transition-[height] duration-300 ease-out">
            <div ref={inner}><BreakdownTable res={res} years={years} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── dynamic FY weight row (include toggle + slider) ── */
function YearWeightRow({ year, included, weight, normPct, color, onToggle, onWeight }) {
  const pct = (weight / 100) * 100;
  return (
    <div className={"flex items-center gap-3 " + (included ? "" : "opacity-50")}>
      <button type="button" onClick={onToggle} aria-label={"Include FY" + year}
        className={"grid h-5 w-5 flex-shrink-0 place-items-center rounded-md border transition-all " +
          (included ? "border-transparent text-white" : "border-slate-300 bg-white text-transparent dark:border-slate-600 dark:bg-slate-800")}
        style={included ? { background: color } : {}}>
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2.5 6.2l2.3 2.3 4.7-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <span className="w-16 flex-shrink-0 text-[13px] font-semibold" style={{ color: included ? color : undefined }}>FY{year}</span>
      <input type="range" min="0" max="100" step="1" value={weight} disabled={!included}
        onChange={e => onWeight(parseFloat(e.target.value))}
        className="vi-range h-1.5 flex-1 cursor-pointer appearance-none rounded-full disabled:cursor-not-allowed"
        style={{ background: `linear-gradient(90deg, ${color} ${pct}%, var(--track) ${pct}%)`, ["--thumb"]: color }} />
      <span className="w-10 flex-shrink-0 text-right font-mono text-[13px] font-semibold tabular-nums text-slate-700 dark:text-slate-200">
        {included ? Math.round(normPct * 100) + "%" : "—"}
      </span>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
function App() {
  const [dark, setDark] = useState(false);
  const [dataVersion, setDataVersion] = useState(0);
  const [showData, setShowData] = useState(false);

  const [company, setCompany] = useState("");
  const [dealSize, setDealSize] = useState("");
  const [selected, setSelected] = useState(["IT & ITES"]);
  const [lower, setLower] = useState(DEFAULTS.lower);
  const [upper, setUpper] = useState(DEFAULTS.upper);
  const [tableW, setTableW] = useState({ ...DEFAULTS.table });
  const [colW, setColW] = useState({ ...DEFAULTS.col });
  const [searched, setSearched] = useState(false);

  // dynamic years
  const [fyWeights, setFyWeights] = useState({});
  const [includedYears, setIncludedYears] = useState([]);

  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);

  const availYears = useMemo(() => window.VIStore.getYears(), [dataVersion]);
  const availSectors = useMemo(() => window.VIStore.getSectors(), [dataVersion]);

  // sync weights/included set when the available years change
  useEffect(() => {
    setFyWeights(prev => {
      const next = { ...prev };
      availYears.forEach(y => { if (next[y] == null) next[y] = defaultWeightFor(y); });
      return next;
    });
    setIncludedYears(prev => {
      const known = new Set(prev.length ? prev : availYears);
      // include any brand-new years automatically
      availYears.forEach(y => { if (!prev.length || !prev.includes(y)) known.add(y); });
      return availYears.filter(y => known.has(y));
    });
  }, [availYears]);

  // keep selected sectors valid
  useEffect(() => {
    setSelected(prev => prev.filter(s => availSectors.includes(s)));
  }, [availSectors]);

  const sizeNum = dealSize === "" ? null : Math.max(0, parseFloat(dealSize));
  const incYearsSorted = useMemo(() => includedYears.slice().sort((a, b) => a - b), [includedYears]);

  // weights restricted to included years
  const fyWeightsRaw = useMemo(() => {
    const o = {};
    incYearsSorted.forEach(y => { o[y] = fyWeights[y] != null ? fyWeights[y] : defaultWeightFor(y); });
    return o;
  }, [incYearsSorted, fyWeights]);

  const poolSize = useMemo(() => {
    const pool = new Set();
    incYearsSorted.forEach(fy => window.VIScoring.buildCombinedSectorTable(window.VIStore.sectorMap(), selected, fy).forEach(r => pool.add(r.advisor)));
    return pool.size;
  }, [selected, incYearsSorted, dataVersion]);

  const result = useMemo(() => window.VIScoring.computeScores({
    OVERVIEW: window.VIStore.overviewMap(),
    SECTOR: window.VIStore.sectorMap(),
    selectedSectors: selected,
    userDealSize: sizeNum,
    lowerBound: lower, upperBound: upper,
    years: incYearsSorted,
    fyWeightsRaw, tableWeightsRaw: tableW, colWeightsRaw: colW,
  }), [selected, sizeNum, lower, upper, incYearsSorted, fyWeightsRaw, tableW, colW, dataVersion]);

  const toggleSector = (s) => setSelected(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  const toggleYear = (y) => setIncludedYears(prev => prev.includes(y) ? prev.filter(x => x !== y) : [...prev, y]);
  const fyNorm = result.normalized.fy, twNorm = result.normalized.table, cwNorm = result.normalized.col;
  const showResults = searched && selected.length > 0 && incYearsSorted.length > 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto w-full max-w-[900px] px-5 py-8 sm:py-12">

        {/* Header */}
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-extrabold leading-tight tracking-tight sm:text-[34px]">Deal Advisor Intelligence</h1>
            <p className="mt-1.5 text-[13px] text-slate-500 dark:text-slate-400">Venture Intelligence · India PE &amp; M&amp;A · live, trainable league-table model</p>
          </div>
          <div className="flex flex-shrink-0 items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 sm:inline-flex dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-500"></span>{poolSize} advisor{poolSize === 1 ? "" : "s"} in pool
            </span>
            <button type="button" onClick={() => setShowData(true)} data-dm-trigger="1"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><ellipse cx="8" cy="4" rx="5.5" ry="2.3" stroke="currentColor" strokeWidth="1.3"/><path d="M2.5 4v8c0 1.27 2.46 2.3 5.5 2.3s5.5-1.03 5.5-2.3V4M2.5 8c0 1.27 2.46 2.3 5.5 2.3s5.5-1.03 5.5-2.3" stroke="currentColor" strokeWidth="1.3"/></svg>
              Manage data
            </button>
            <button type="button" onClick={() => setDark(d => !d)} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:text-slate-100">
              {dark
                ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.4"/><path d="M8 1v1.6M8 13.4V15M15 8h-1.6M2.6 8H1M12.95 3.05l-1.13 1.13M4.18 11.82l-1.13 1.13M12.95 12.95l-1.13-1.13M4.18 4.18L3.05 3.05" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
                : <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13.5 9.5A5.5 5.5 0 016.5 2.5a5.5 5.5 0 107 7z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>}
            </button>
          </div>
        </header>

        {/* Inputs */}
        <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800/60">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Company name</label>
              <input type="text" value={company} onChange={e => setCompany(e.target.value)} placeholder="e.g. Acme Technologies"
                className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-600 dark:bg-slate-900/50 dark:focus:bg-slate-900" />
            </div>
            <div className="sm:w-40">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Deal size (USD M)</label>
              <input type="number" min="0" step="any" value={dealSize} onChange={e => setDealSize(e.target.value)} placeholder="e.g. 250"
                className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-600 dark:bg-slate-900/50 dark:focus:bg-slate-900" />
            </div>
            <button type="button" onClick={() => setSearched(true)} disabled={selected.length === 0}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition-all hover:bg-indigo-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40">
              Find advisors
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M3 7.5h9M8.5 3.5l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
        </div>

        {/* Sector selector */}
        <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800/60">
          <div className="mb-3.5 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
              Select sectors
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-100 px-1.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">{selected.length}</span>
            </h3>
            <div className="flex items-center gap-3 text-xs font-medium">
              <button type="button" onClick={() => setSelected([...availSectors])} className="text-indigo-600 hover:underline dark:text-indigo-400">Select all</button>
              <span className="text-slate-200 dark:text-slate-700">|</span>
              <button type="button" onClick={() => setSelected([])} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">Clear all</button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {availSectors.map(s => <SectorChip key={s} label={s} selected={selected.includes(s)} onToggle={() => toggleSector(s)} />)}
          </div>
          {selected.length > 0 && (
            <div className="mt-4 flex gap-2 overflow-x-auto border-t border-slate-100 pt-3.5 dark:border-slate-700/60" style={{ scrollbarWidth: "thin" }}>
              {selected.map(s => <RemovablePill key={s} label={s} onRemove={() => toggleSector(s)} />)}
            </div>
          )}
        </div>

        {/* Configuration */}
        <div className="mb-6">
          <Collapsible title="Scoring configuration" subtitle="Year selection &amp; weights · size filter · scoring weights" defaultOpen={true}>
            <div className="flex flex-col gap-7">

              {/* Section B — dynamic year selection + weights */}
              <ConfigSection title="Years &amp; FY weights"
                hint="Tick to include a year in scoring, then drag to set how much it counts. New years appear here after you train the model."
                onReset={() => {
                  setIncludedYears(availYears.slice());
                  setFyWeights(() => { const o = {}; availYears.forEach(y => o[y] = defaultWeightFor(y)); return o; });
                }}>
                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3 dark:border-slate-700/60 dark:bg-slate-800/30">
                  <div className="flex flex-col gap-3">
                    {availYears.map(y => (
                      <YearWeightRow key={y} year={y} color={yearColor(y, availYears)}
                        included={includedYears.includes(y)} weight={fyWeights[y] != null ? fyWeights[y] : defaultWeightFor(y)}
                        normPct={fyNorm[y] || 0}
                        onToggle={() => toggleYear(y)}
                        onWeight={v => setFyWeights(w => ({ ...w, [y]: v }))} />
                    ))}
                  </div>
                  <div className="mt-3">
                    {incYearsSorted.length > 0 ? (
                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-400">
                          <span>Normalised weight distribution</span>
                          <span>{incYearsSorted.map(y => `FY${y}: ${Math.round((fyNorm[y]||0)*100)}%`).join(" · ")}</span>
                        </div>
                        <StackedBar segments={incYearsSorted.map(y => ({ label: "FY" + y, value: fyNorm[y] || 0, color: yearColor(y, availYears) }))} />
                      </div>
                    ) : (
                      <p className="rounded-lg bg-orange-50 px-3 py-2 text-xs text-orange-600 dark:bg-orange-500/10 dark:text-orange-300">Select at least one year to score advisors.</p>
                    )}
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  Add more years by uploading FY2027, FY2028… data in <button type="button" className="text-indigo-500 hover:underline" onClick={() => document.querySelector('[data-dm-trigger]')&&document.querySelector('[data-dm-trigger]').click()}>Manage data</button>.
                  They'll appear here automatically.
                </p>
              </ConfigSection>

              {/* Section A — size filter */}
              <ConfigSection title="Size filter" hint="Advisor's sector avg deal vs your target"
                onReset={() => { setLower(DEFAULTS.lower); setUpper(DEFAULTS.upper); }}>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <LabeledSlider label="Lower bound" value={lower} min={0.1} max={4} step={0.1} onChange={setLower} format={v => v.toFixed(1) + "×"} accent={COLORS.brand} />
                  <LabeledSlider label="Upper bound" value={upper} min={1} max={8} step={0.25} onChange={setUpper} format={v => (Math.round(v * 100) / 100) + "×"} accent={COLORS.brand} />
                </div>
                <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
                  {sizeNum
                    ? <>Advisors must average between <strong className="text-slate-700 dark:text-slate-200">{fmtM(lower * sizeNum)}</strong> and <strong className="text-slate-700 dark:text-slate-200">{fmtM(upper * sizeNum)}</strong> per deal</>
                    : <>Enter a deal size above to preview the filter range</>}
                </p>
              </ConfigSection>

              {/* Section C — scoring weights */}
              <ConfigSection title="Scoring weights" onReset={() => { setTableW({ ...DEFAULTS.table }); setColW({ ...DEFAULTS.col }); }}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <LabeledSlider label="Overview table" value={tableW.overview} min={0} max={100} step={1} onChange={v => setTableW(w => ({ ...w, overview: v }))} format={() => Math.round(twNorm.overview * 100) + "%"} accent={COLORS.brand} />
                  <LabeledSlider label="Sector table" value={tableW.sector} min={0} max={100} step={1} onChange={v => setTableW(w => ({ ...w, sector: v }))} format={() => Math.round(twNorm.sector * 100) + "%"} accent={COLORS.brand} />
                </div>
                <div className="mt-1">
                  <p className="mb-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">Column weights — applied within each table</p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <LabeledSlider label="Deals" value={colW.deals} min={0} max={100} step={1} onChange={v => setColW(w => ({ ...w, deals: v }))} format={() => Math.round(cwNorm.deals * 100) + "%"} accent={COLORS.deals} />
                    <LabeledSlider label="Total amount" value={colW.amount} min={0} max={100} step={1} onChange={v => setColW(w => ({ ...w, amount: v }))} format={() => Math.round(cwNorm.amount * 100) + "%"} accent={COLORS.amount} />
                    <LabeledSlider label="Avg deal size" value={colW.avg} min={0} max={100} step={1} onChange={v => setColW(w => ({ ...w, avg: v }))} format={() => Math.round(cwNorm.avg * 100) + "%"} accent={COLORS.avg} />
                  </div>
                  <div className="mt-3"><StackedBar segments={[
                    { label: "Deals", value: cwNorm.deals, color: COLORS.deals },
                    { label: "Amount", value: cwNorm.amount, color: COLORS.amount },
                    { label: "Avg deal", value: cwNorm.avg, color: COLORS.avg },
                  ]} /></div>
                </div>
              </ConfigSection>

            </div>
          </Collapsible>
        </div>

        {/* Results */}
        {!showResults ? (
          <EmptyState selected={selected} sizeNum={sizeNum} noYears={incYearsSorted.length === 0} />
        ) : (
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400">
              <span><span className="font-semibold text-slate-700 dark:text-slate-200">{selected.length}</span> sector{selected.length === 1 ? "" : "s"}</span>
              <Dot />
              <span>Years <span className="font-semibold text-slate-700 dark:text-slate-200">{incYearsSorted.map(y => "FY" + String(y).slice(2)).join(" · ")}</span></span>
              <Dot />
              <span>Deal size <span className="font-semibold text-slate-700 dark:text-slate-200">{sizeNum ? fmtM(sizeNum) : "—"}</span></span>
              <Dot />
              <span>Filter <span className="font-semibold text-slate-700 dark:text-slate-200">{result.filterRange ? `${fmtM(result.filterRange.lo)}–${fmtM(result.filterRange.hi)}` : "off"}</span></span>
              <Dot />
              <span>Tables <span className="font-semibold text-slate-700 dark:text-slate-200">{Math.round(twNorm.overview*100)}/{Math.round(twNorm.sector*100)}</span></span>
              <Dot />
              <span>Cols <span className="font-semibold text-slate-700 dark:text-slate-200">{Math.round(cwNorm.deals*100)}/{Math.round(cwNorm.amount*100)}/{Math.round(cwNorm.avg*100)}</span></span>
            </div>

            {result.fallbackNoFilter && (
              <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-300">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mt-0.5 flex-shrink-0"><path d="M8 1.5L15 14H1L8 1.5z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/><path d="M8 6.5v3M8 11.5v.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
                <span>Fewer than 3 advisors match the size filter — showing the top {result.results.length} by score without the filter applied. Cards outside your range are tagged.</span>
              </div>
            )}

            {result.results.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-slate-700 dark:bg-slate-800/40">
                <p className="text-sm text-slate-500 dark:text-slate-400">No advisors found for this sector pool and year selection.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {result.results.map((res, i) => <AdvisorCard key={res.advisor} res={res} rank={i + 1} hasSize={result.hasSize} idx={i} years={result.years} />)}
              </div>
            )}

            <p className="mt-6 text-center text-[11px] leading-relaxed text-slate-400">
              Scores are min-max normalised within each league table and combined using your configured weights.<br/>
              Rankings reflect Venture Intelligence disclosed-deal data only and are decision support, not investment advice.
            </p>
          </div>
        )}
      </div>

      <DataManager open={showData} onClose={() => setShowData(false)} onChange={() => setDataVersion(v => v + 1)} />
    </div>
  );
}

function Dot() { return <span className="text-slate-300 dark:text-slate-600">·</span>; }

function EmptyState({ selected, sizeNum, noYears }) {
  const noSectors = selected.length === 0;
  let msg = "Choose your inputs, then hit Find advisors";
  let sub = !sizeNum ? "Tip: enter your deal size to apply the size filter." : "Ready when you are.";
  if (noSectors) { msg = "Select at least one sector to get started"; sub = "Pick the sectors your deal touches above."; }
  if (noYears) { msg = "Select at least one year to score"; sub = "Open Scoring configuration and tick the years to include."; }
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-slate-700 dark:bg-slate-800/40">
      <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-700/50">
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none"><path d="M4 19V9.5L13 4l9 5.5V19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><rect x="9.5" y="13.5" width="7" height="5.5" rx="0.8" stroke="currentColor" strokeWidth="1.3"/></svg>
      </div>
      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{msg}</p>
      <p className="mt-1 text-xs text-slate-400">{sub}</p>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
