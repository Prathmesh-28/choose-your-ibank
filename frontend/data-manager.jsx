/* ════════════════════════════════════════════════════════════════
   DataManager — trainable data library modal.
   Tabs: Import  ·  Browse & manage  ·  Dataset summary
   ════════════════════════════════════════════════════════════════ */

function DM_Segmented({ value, onChange, options }) {
  return (
    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
      {options.map(o => (
        <button key={o.value} type="button" onClick={() => onChange(o.value)}
          className={"rounded-md px-3.5 py-1.5 text-[13px] font-semibold transition-all " +
            (value === o.value
              ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-indigo-300"
              : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ── compact table for preview / browse ── */
function DM_Table({ rows, showRank = true }) {
  if (!rows || !rows.length)
    return <div className="py-8 text-center text-sm text-slate-400">No data for this selection yet.</div>;
  return (
    <table className="w-full text-[13px]">
      <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800/90">
        <tr className="text-[10px] uppercase tracking-wide text-slate-400">
          {showRank && <th className="px-3 py-2 text-left font-semibold">#</th>}
          <th className="px-2 py-2 text-left font-semibold">Advisor / Company</th>
          <th className="px-2 py-2 text-right font-semibold">Deals</th>
          <th className="px-3 py-2 text-right font-semibold">Amount (USD M)</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-t border-slate-50 transition-colors hover:bg-slate-50/60 dark:border-slate-800 dark:hover:bg-slate-800/40">
            {showRank && <td className="px-3 py-1.5 text-slate-400">{i + 1}</td>}
            <td className="px-2 py-1.5 font-medium text-slate-700 dark:text-slate-200">{r.advisor}</td>
            <td className="px-2 py-1.5 text-right tabular-nums text-slate-500">{r.deals}</td>
            <td className="px-3 py-1.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
              {r.amount >= 1000
                ? "$" + (r.amount / 1000).toFixed(2).replace(/\.00$/, "") + "B"
                : "$" + r.amount.toLocaleString() + "M"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ── section heading chip ── */
function DM_SectionHead({ icon, title, sub, accent = "#6366f1" }) {
  return (
    <div className="mb-2 flex items-center gap-2.5">
      <div className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-lg" style={{ background: accent + "20" }}>
        <span style={{ color: accent }}>{icon}</span>
      </div>
      <div>
        <div className="text-sm font-bold text-slate-800 dark:text-slate-100">{title}</div>
        {sub && <div className="text-[11px] text-slate-400">{sub}</div>}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
function DataManager({ open, onClose, onChange }) {
  const [tab, setTab] = useState("import");
  const [tableType, setTableType] = useState("sector");
  const [sector, setSector] = useState(() => window.VIStore.getSectors()[11] || "");
  const [year, setYear] = useState(() => Math.max(...window.VIStore.getYears()) + 1);
  const [text, setText] = useState("");
  const [newSector, setNewSector] = useState("");
  const [addingSector, setAddingSector] = useState(false);
  const [saved, setSaved] = useState(null);
  const [tick, setTick] = useState(0);

  // browse state
  const [browseType, setBrowseType] = useState("overview");
  const [browseSector, setBrowseSector] = useState(() => window.VIStore.getSectors()[11] || "");
  const [browseYear, setBrowseYear] = useState(() => Math.max(...window.VIStore.getYears()));
  const [summaryExpanded, setSummaryExpanded] = useState({});

  const fileRef = useRef(null);
  const jsonRef = useRef(null);

  useEffect(() => {
    function esc(e) { if (e.key === "Escape") onClose(); }
    if (open) document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open, onClose]);

  if (!open) return null;

  const sectors   = window.VIStore.getSectors();
  const years     = window.VIStore.getYears();
  const counts    = window.VIStore.counts();
  const coverage  = window.VIStore.yearCoverage();
  const parsed    = window.VIStore.parseTable(text);

  const bump = () => { setTick(t => t + 1); onChange && onChange(); };

  function handleSave() {
    if (!parsed.rows.length) return;
    const n = window.VIStore.setData(tableType, tableType === "sector" ? sector : null, year, parsed.rows);
    const total = parsed.rows.reduce((a, r) => a + r.amount, 0);
    setSaved({
      table: tableType === "sector" ? sector : "Overview",
      year, n,
      deals: parsed.rows.reduce((a, r) => a + r.deals, 0),
      total,
    });
    setText("");
    bump();
  }

  function handleAddSector() {
    if (window.VIStore.addSector(newSector.trim())) {
      setSector(newSector.trim());
      setNewSector(""); setAddingSector(false);
      bump();
    }
  }

  function onCSV(e) {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => setText(String(r.result || ""));
    r.readAsText(f);
    e.target.value = "";
  }

  function onJSONImport(e) {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try { window.VIStore.importJSON(String(r.result || "")); bump(); setSaved({ imported: true }); }
      catch (err) { alert("Import failed: " + err.message); }
    };
    r.readAsText(f);
    e.target.value = "";
  }

  function exportJSON() {
    const blob = new Blob([window.VIStore.exportJSON()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "venture-intelligence-dataset.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function doReset() {
    if (confirm("Reset all data back to the original seed? Any uploaded data will be removed.")) {
      window.VIStore.reset(); bump(); setSaved(null);
    }
  }

  function deleteBrowse() {
    const label = browseType === "sector" ? browseSector : "Overview";
    if (confirm(`Delete ${label} data for FY${browseYear}?`)) {
      window.VIStore.deleteData(browseType, browseType === "sector" ? browseSector : null, browseYear);
      bump();
    }
  }

  const browseRows = browseType === "sector"
    ? window.VIStore.getSector(browseSector, browseYear)
    : window.VIStore.getOverview(browseYear);

  const inputCls = "h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100";

  // ── summary tab: all overview rows + all sector rows grouped by sector ──
  const overviewMap = window.VIStore.overviewMap();
  const sectorMap   = window.VIStore.sectorMap();

  const TABS = [
    ["import", "Import data"],
    ["browse", "Browse & manage"],
    ["summary", "Full dataset"],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose}></div>

      <div className="vi-rise relative flex max-h-[92vh] w-full max-w-[820px] flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl dark:bg-slate-900">

        {/* ── header ── */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Data library &amp; training</h2>
            <p className="text-xs text-slate-400">
              {counts.years} year{counts.years !== 1 ? "s" : ""} · {counts.overviewRecords} overview rows · {counts.sectorRecords} sector rows · saved locally in this browser
            </p>
          </div>
          <button type="button" onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
          </button>
        </div>

        {/* ── tabs ── */}
        <div className="flex gap-1 border-b border-slate-100 px-6 pt-3 dark:border-slate-800">
          {TABS.map(([k, label]) => (
            <button key={k} type="button" onClick={() => setTab(k)}
              className={"relative px-3 pb-3 text-sm font-semibold transition-colors " +
                (tab === k ? "text-indigo-600 dark:text-indigo-300" : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200")}>
              {label}
              {tab === k && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-indigo-600 dark:bg-indigo-400"></span>}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">

          {/* ══════════════════════════════ IMPORT ══════════════════════════════ */}
          {tab === "import" && (
            <div className="flex flex-col gap-5">

              {/* controls row */}
              <div className="flex flex-wrap items-end gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Table type</label>
                  <DM_Segmented value={tableType} onChange={setTableType}
                    options={[{ value: "overview", label: "Overview" }, { value: "sector", label: "Sector" }]} />
                </div>

                {tableType === "sector" && (
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Sector</label>
                    {addingSector ? (
                      <div className="flex gap-1.5">
                        <input className={inputCls} placeholder="New sector name" value={newSector}
                          onChange={e => setNewSector(e.target.value)} autoFocus
                          onKeyDown={e => { if (e.key === "Enter") handleAddSector(); }} />
                        <button type="button" onClick={handleAddSector}
                          className="rounded-lg bg-indigo-600 px-3 text-sm font-semibold text-white hover:bg-indigo-700">Add</button>
                        <button type="button" onClick={() => setAddingSector(false)}
                          className="rounded-lg px-2 text-sm text-slate-400 hover:text-slate-600">✕</button>
                      </div>
                    ) : (
                      <div className="flex gap-1.5">
                        <select className={inputCls + " min-w-[200px]"} value={sector} onChange={e => setSector(e.target.value)}>
                          {sectors.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <button type="button" onClick={() => setAddingSector(true)} title="Add new sector"
                          className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-600">
                          <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M7.5 3v9M3 7.5h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Fiscal year</label>
                  <input type="number" className={inputCls + " w-28"} value={year}
                    onChange={e => setYear(parseInt(e.target.value || "0", 10))} />
                </div>
              </div>

              {/* existing year chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-slate-400">Existing years:</span>
                {years.map(y => (
                  <button key={y} type="button" onClick={() => setYear(y)}
                    className={"rounded-md px-2 py-0.5 text-xs font-medium transition-colors " +
                      (year === y ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                                  : "bg-slate-100 text-slate-500 hover:text-slate-700 dark:bg-slate-800 dark:text-slate-400")}>
                    FY{y}
                  </button>
                ))}
                <span className="text-xs text-slate-300 dark:text-slate-600">·</span>
                <span className="text-[11px] text-slate-400">Or type a new year above to add FY2027, FY2028…</span>
              </div>

              {/* what is being imported */}
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800/40">
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none" className="flex-shrink-0 text-slate-400"><circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2"/><path d="M7 5v3M7 9.5v.01" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
                <span className="text-slate-600 dark:text-slate-300">
                  Importing into: <strong>
                    {tableType === "overview"
                      ? `Overview table · FY${year}`
                      : `Sector: ${sector} · FY${year}`}
                  </strong>
                  <span className="ml-1 text-slate-400">(this will overwrite existing data for that slot)</span>
                </span>
              </div>

              {/* paste area */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Paste table — Rank · Company Name · # Deals · Amount ($M)
                  </label>
                  <button type="button" onClick={() => fileRef.current && fileRef.current.click()}
                    className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                    or upload CSV / TSV
                  </button>
                  <input ref={fileRef} type="file" accept=".csv,.tsv,.txt" className="hidden" onChange={onCSV} />
                </div>
                <textarea value={text} onChange={e => { setText(e.target.value); setSaved(null); }} rows={7}
                  placeholder={"Paste straight from Excel / Google Sheets, e.g.\n1\tAvendus\t16\t2872\n2\tJP Morgan\t1\t500\n3\tIndigoEdge\t7\t200\n\nAmount can be $M or $B — parser handles both."}
                  className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[13px] leading-relaxed outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:bg-slate-900" />
              </div>

              {/* parsed preview */}
              {text.trim() && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 dark:border-slate-700/60">
                    <div>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {tableType === "overview" ? "Overview" : sector} · FY{year}
                      </span>
                      <span className="ml-2 text-xs text-slate-400">
                        {parsed.rows.length} row{parsed.rows.length === 1 ? "" : "s"} parsed
                        {parsed.skipped.length > 0 && <span className="text-orange-500"> · {parsed.skipped.length} skipped</span>}
                      </span>
                    </div>
                    {parsed.rows.length > 0 && (
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                        {parsed.rows.reduce((a, r) => a + r.deals, 0)} deals ·
                        ${parsed.rows.reduce((a, r) => a + r.amount, 0).toLocaleString()}M total
                      </span>
                    )}
                  </div>
                  <div className="max-h-52 overflow-y-auto">
                    <DM_Table rows={parsed.rows} />
                  </div>
                </div>
              )}

              {/* success banner */}
              {saved && !saved.imported && (
                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M3 8l3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  Saved {saved.n} advisors to <strong className="mx-1">{saved.table}</strong> · FY{saved.year} · {saved.deals} deals · ${saved.total.toLocaleString()}M
                </div>
              )}

              <div className="flex items-center gap-3">
                <button type="button" onClick={handleSave} disabled={!parsed.rows.length}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-40">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7l3.5 3.5 6.5-7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  Save to dataset
                </button>
                <span className="text-xs text-slate-400">Rank column is ignored — row order doesn't matter.</span>
              </div>
            </div>
          )}

          {/* ══════════════════════════════ BROWSE ══════════════════════════════ */}
          {tab === "browse" && (
            <div className="flex flex-col gap-5">

              {/* coverage grid */}
              <div>
                <DM_SectionHead icon={
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><rect x="1.5" y="2.5" width="11" height="9" rx="1.2" stroke="currentColor" strokeWidth="1.2"/><path d="M5 2.5v9M1.5 6h11" stroke="currentColor" strokeWidth="1.1"/></svg>
                } title="Coverage by year" sub="Records loaded per fiscal year" accent="#6366f1" />
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {years.map(y => (
                    <div key={y} className={"cursor-pointer rounded-xl border px-3 py-2.5 transition-all " +
                      (browseYear === y ? "border-indigo-400 bg-indigo-50 dark:border-indigo-500/50 dark:bg-indigo-500/10" : "border-slate-200 hover:border-indigo-200 dark:border-slate-700")}
                      onClick={() => setBrowseYear(y)}>
                      <div className="text-sm font-bold text-slate-800 dark:text-slate-100">FY{y}</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        <span className="text-blue-500 font-medium">{coverage[y].overview}</span> overview ·
                        <span className="ml-1 text-emerald-500 font-medium">{coverage[y].sector}</span> sector rows
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* viewer controls */}
              <div>
                <DM_SectionHead icon={
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><circle cx="6" cy="6" r="4" stroke="currentColor" strokeWidth="1.2"/><path d="M9.5 9.5l2.5 2.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
                } title="Browse records" sub="Inspect any table / year combination" accent="#10b981" />

                <div className="flex flex-wrap items-end gap-3">
                  <DM_Segmented value={browseType} onChange={setBrowseType}
                    options={[{ value: "overview", label: "Overview" }, { value: "sector", label: "Sector" }]} />
                  {browseType === "sector" && (
                    <select className={inputCls + " min-w-[180px]"} value={browseSector} onChange={e => setBrowseSector(e.target.value)}>
                      {sectors.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  )}
                  <select className={inputCls} value={browseYear} onChange={e => setBrowseYear(parseInt(e.target.value, 10))}>
                    {years.map(y => <option key={y} value={y}>FY{y}</option>)}
                  </select>
                  {browseRows.length > 0 && (
                    <button type="button" onClick={deleteBrowse}
                      className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-lg border border-red-200 px-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10">
                      <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2.5 3.5h9M5.5 3.5V2.5h3v1M3.5 3.5l.5 8h6l.5-8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      Delete this year
                    </button>
                  )}
                </div>
              </div>

              {/* table heading label */}
              {browseRows.length > 0 && (
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-gradient-to-r from-slate-50 to-white px-3 py-2 dark:border-slate-700 dark:from-slate-800/60 dark:to-slate-800/30">
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    {browseType === "overview" ? "Overview league table" : `Sector: ${browseSector}`}
                  </span>
                  <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">FY{browseYear}</span>
                  <span className="ml-auto text-[11px] text-slate-400">{browseRows.length} advisors · ${browseRows.reduce((a,r)=>a+r.amount,0).toLocaleString()}M</span>
                </div>
              )}

              <div className="rounded-lg border border-slate-200 dark:border-slate-700">
                <div className="max-h-72 overflow-y-auto">
                  <DM_Table rows={browseRows} />
                </div>
              </div>

              {/* dataset ops */}
              <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button type="button" onClick={exportJSON}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M7 1v8M4 6l3 3 3-3M2.5 10.5v1.5a.5.5 0 00.5.5h8a.5.5 0 00.5-.5v-1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  Export dataset (.json)
                </button>
                <button type="button" onClick={() => jsonRef.current && jsonRef.current.click()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M7 13V5M4 8l3-3 3 3M2.5 3.5V2a.5.5 0 01.5-.5h8a.5.5 0 01.5.5v1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  Import dataset (.json)
                </button>
                <input ref={jsonRef} type="file" accept=".json" className="hidden" onChange={onJSONImport} />
                {saved && saved.imported && (
                  <span className="text-xs text-emerald-600 dark:text-emerald-400">Dataset imported successfully.</span>
                )}
                <button type="button" onClick={doReset}
                  className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-slate-400 hover:text-red-600 dark:hover:text-red-400">
                  Reset to original seed
                </button>
              </div>
            </div>
          )}

          {/* ══════════════════════════════ FULL DATASET ══════════════════════════════ */}
          {tab === "summary" && (
            <div className="flex flex-col gap-6">

              {/* ── Overview tables ── */}
              <div>
                <DM_SectionHead icon={
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><rect x="1.5" y="2.5" width="11" height="9" rx="1.2" stroke="currentColor" strokeWidth="1.2"/><path d="M1.5 6h11" stroke="currentColor" strokeWidth="1.1"/></svg>
                } title="Overview (Cross-sector) League Tables" sub="All-sector aggregate — used as the overview signal in scoring" accent="#6366f1" />
                <div className="flex flex-col gap-3">
                  {years.map(y => {
                    const rows = window.VIStore.getOverview(y);
                    const key = "ov_" + y;
                    const exp = summaryExpanded[key];
                    return (
                      <div key={y} className="rounded-xl border border-slate-200 dark:border-slate-700">
                        <button type="button"
                          onClick={() => setSummaryExpanded(s => ({ ...s, [key]: !s[key] }))}
                          className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex h-6 w-12 items-center justify-center rounded-md text-[11px] font-bold text-white" style={{ background: "#6366f1" }}>FY{y}</span>
                            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">Overview · FY{y}</span>
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              {rows.length} advisors
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            {rows.length > 0 && <span className="text-[11px] text-slate-400">${rows.reduce((a,r)=>a+r.amount,0).toLocaleString()}M</span>}
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
                              className={"text-slate-400 transition-transform duration-200 " + (exp ? "rotate-180" : "")}>
                              <path d="M3 4.5L6 7.5l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </div>
                        </button>
                        {exp && (
                          <div className="border-t border-slate-100 dark:border-slate-700/60">
                            <div className="max-h-64 overflow-y-auto">
                              <DM_Table rows={rows} />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ── Sector tables ── */}
              <div>
                <DM_SectionHead icon={
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M7 1.5L12.5 4.5v5L7 12.5 1.5 9.5v-5L7 1.5z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/></svg>
                } title="Sector League Tables" sub="Per-sector tables across all loaded fiscal years" accent="#10b981" />
                <div className="flex flex-col gap-3">
                  {sectors.map(sec => {
                    const secData = sectorMap[sec] || {};
                    const secYears = years.filter(y => secData[String(y)] && secData[String(y)].length > 0);
                    if (secYears.length === 0) return null;
                    const key = "sec_" + sec;
                    const exp = summaryExpanded[key];
                    const totalRows = secYears.reduce((a, y) => a + (secData[String(y)] || []).length, 0);
                    return (
                      <div key={sec} className="rounded-xl border border-slate-200 dark:border-slate-700">
                        <button type="button"
                          onClick={() => setSummaryExpanded(s => ({ ...s, [key]: !s[key] }))}
                          className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <div className="flex items-center gap-2.5">
                            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{sec}</span>
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                              {totalRows} rows
                            </span>
                            <div className="flex gap-1">
                              {secYears.map(y => (
                                <span key={y} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">FY{y}</span>
                              ))}
                            </div>
                          </div>
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
                            className={"text-slate-400 transition-transform duration-200 " + (exp ? "rotate-180" : "")}>
                            <path d="M3 4.5L6 7.5l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </button>
                        {exp && (
                          <div className="border-t border-slate-100 dark:border-slate-700/60">
                            {secYears.map(y => {
                              const rows = secData[String(y)] || [];
                              return (
                                <div key={y} className="border-b border-slate-50 last:border-0 dark:border-slate-800">
                                  <div className="flex items-center gap-2 bg-slate-50/80 px-4 py-1.5 dark:bg-slate-800/40">
                                    <span className="inline-flex h-5 w-10 items-center justify-center rounded text-[10px] font-bold text-white" style={{ background: "#10b981" }}>FY{y}</span>
                                    <span className="text-[11px] text-slate-500">{rows.length} advisors · ${rows.reduce((a,r)=>a+r.amount,0).toLocaleString()}M</span>
                                  </div>
                                  <div className="max-h-52 overflow-y-auto">
                                    <DM_Table rows={rows} />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}

Object.assign(window, { DataManager });
