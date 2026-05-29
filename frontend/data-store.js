/* ════════════════════════════════════════════════════════════════
   VIStore — persistent, trainable dataset.
   Seeds from vi-data.js on first run, then lives in localStorage so
   new league-table data uploaded over the coming months accumulates.
   Years are fully dynamic (add FY2027, FY2028 …).
   ════════════════════════════════════════════════════════════════ */
window.VIStore = (function () {
  const KEY = "vi_dataset_v1";
  const clone = (o) => JSON.parse(JSON.stringify(o));

  function seed() {
    return {
      version: 1,
      seededAt: new Date().toISOString(),
      years: [...window.VI_FYS],
      sectors: [...window.VI_SECTORS],
      overview: clone(window.VI_OVERVIEW), // { year: [ {advisor,deals,amount} ] }
      sector: clone(window.VI_SECTOR),     // { sectorName: { year: [...] } }
    };
  }

  let data = null;

  function load() {
    if (data) return data;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) data = JSON.parse(raw);
    } catch (e) { /* ignore */ }
    if (!data) { data = seed(); persist(); }
    normalize();
    return data;
  }

  function normalize() {
    data.years = Array.from(new Set((data.years || []).map(Number))).sort((a, b) => a - b);
    if (!data.sectors) data.sectors = [...window.VI_SECTORS];
    if (!data.overview) data.overview = {};
    if (!data.sector) data.sector = {};
  }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* quota */ }
  }

  // ── reads ──
  const getYears   = () => { load(); return data.years.slice(); };
  const getSectors = () => { load(); return data.sectors.slice(); };
  const getOverview = (year) => { load(); return (data.overview[String(year)] || []).slice(); };
  const getSector   = (sector, year) => { load(); return ((data.sector[sector] && data.sector[sector][String(year)]) || []).slice(); };
  const overviewMap = () => { load(); return data.overview; };
  const sectorMap   = () => { load(); return data.sector; };

  function counts() {
    load();
    let ov = 0, sec = 0;
    Object.values(data.overview).forEach(rows => ov += rows.length);
    Object.values(data.sector).forEach(byYear => Object.values(byYear).forEach(rows => sec += rows.length));
    return { years: data.years.length, overviewRecords: ov, sectorRecords: sec, total: ov + sec };
  }

  function yearCoverage() {
    // per-year record counts for overview + sector
    load();
    const out = {};
    data.years.forEach(y => {
      const ov = (data.overview[String(y)] || []).length;
      let sec = 0;
      Object.values(data.sector).forEach(byYear => { sec += (byYear[String(y)] || []).length; });
      out[y] = { overview: ov, sector: sec };
    });
    return out;
  }

  // ── writes ──
  function ensureYear(year) {
    load();
    year = Number(year);
    if (!data.years.includes(year)) { data.years.push(year); data.years.sort((a, b) => a - b); }
  }

  function ensureSector(name) {
    load();
    if (!data.sectors.includes(name)) data.sectors.push(name);
    if (!data.sector[name]) data.sector[name] = {};
  }

  // tableType: "overview" | "sector"
  function setData(tableType, sector, year, rows) {
    load();
    ensureYear(year);
    const yk = String(Number(year));
    const clean = rows
      .filter(r => r.advisor && r.advisor.trim() && r.deals > 0)
      .map(r => ({ advisor: r.advisor.trim(), deals: Math.round(r.deals), amount: Math.round(r.amount) }));
    if (tableType === "overview") {
      data.overview[yk] = clean;
    } else {
      ensureSector(sector);
      data.sector[sector][yk] = clean;
    }
    persist();
    return clean.length;
  }

  function deleteData(tableType, sector, year) {
    load();
    const yk = String(Number(year));
    if (tableType === "overview") delete data.overview[yk];
    else if (data.sector[sector]) delete data.sector[sector][yk];
    persist();
  }

  function addSector(name) {
    name = (name || "").trim();
    if (!name) return false;
    ensureSector(name);
    persist();
    return true;
  }

  function reset() { data = seed(); persist(); return data; }

  function exportJSON() { load(); return JSON.stringify(data, null, 2); }

  function importJSON(text) {
    const parsed = JSON.parse(text);
    if (!parsed.overview || !parsed.sector) throw new Error("Not a valid dataset file");
    data = parsed; normalize(); persist(); return data;
  }

  /* ── parse pasted / CSV table: Rank | Company Name | # of Deals | Amount $M ── */
  function num(s) {
    s = String(s); let mult = 1;
    if (/b\b/i.test(s) || /bn/i.test(s)) mult = 1000;
    const n = parseFloat(s.replace(/[^0-9.]/g, ""));
    return isNaN(n) ? 0 : n * mult;
  }

  function parseTable(text) {
    const lines = String(text || "").split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const rows = [], skipped = [];
    for (const line of lines) {
      let cols = line.split("\t");
      if (cols.length < 3) cols = line.split(/\s{2,}/);   // 2+ spaces
      if (cols.length < 3) cols = line.split(",");
      cols = cols.map(c => c.trim()).filter(c => c !== "");

      // skip header rows (keywords, no numeric data)
      const low = line.toLowerCase();
      const hasDigit = /\d/.test(line);
      if (!hasDigit && /(company|deals|amount|rank|advisor)/.test(low)) continue;

      // drop a leading rank integer when there are 4+ fields
      if (cols.length >= 4 && /^\d+$/.test(cols[0])) cols = cols.slice(1);
      if (cols.length < 3) { skipped.push(line); continue; }

      const amount = num(cols[cols.length - 1]);
      const deals = Math.round(num(cols[cols.length - 2]));
      const advisor = cols.slice(0, cols.length - 2).join(" ").trim();

      if (!advisor || deals <= 0) { skipped.push(line); continue; }
      rows.push({ advisor, deals, amount });
    }
    return { rows, skipped };
  }

  load();
  return {
    load, persist, reset,
    getYears, getSectors, getOverview, getSector, overviewMap, sectorMap,
    counts, yearCoverage,
    setData, deleteData, addSector, ensureYear,
    parseTable, exportJSON, importJSON,
  };
})();
