/* ════════════════════════════════════════════════════════════════
   Pure scoring engine — no side effects, fully testable.
   Exposes window.VIScoring.computeScores(params)
   ════════════════════════════════════════════════════════════════ */
(function () {
  const FYS = [2024, 2025, 2026];

  // ── normalise a weight object so its values sum to 1 ──
  function normWeights(obj) {
    const keys = Object.keys(obj);
    const sum = keys.reduce((a, k) => a + (obj[k] || 0), 0);
    const out = {};
    keys.forEach(k => { out[k] = sum === 0 ? 1 / keys.length : (obj[k] || 0) / sum; });
    return out;
  }

  // ── Step 0 — combine selected sectors per FY ──
  function buildCombinedSectorTable(SECTOR, selectedSectors, fy) {
    const map = {};
    selectedSectors.forEach(sec => {
      ((SECTOR[sec] && SECTOR[sec][fy]) || []).forEach(row => {
        if (!map[row.advisor]) map[row.advisor] = { deals: 0, amount: 0 };
        map[row.advisor].deals += row.deals;
        map[row.advisor].amount += row.amount;
      });
    });
    return Object.entries(map).map(([advisor, v]) => ({ advisor, deals: v.deals, amount: v.amount }));
  }

  // ── Step 2 — min-max normalise each column within a table ──
  function minMaxNorm(rows) {
    const result = {};
    if (!rows.length) return result;
    const deals = rows.map(r => r.deals);
    const amounts = rows.map(r => r.amount);
    const avgs = rows.map(r => r.amount / r.deals);
    const mnD = Math.min(...deals), mxD = Math.max(...deals);
    const mnA = Math.min(...amounts), mxA = Math.max(...amounts);
    const mnV = Math.min(...avgs), mxV = Math.max(...avgs);
    const norm = (v, mn, mx) => (mx === mn ? 0 : (v - mn) / (mx - mn));
    rows.forEach(r => {
      const avg = r.amount / r.deals;
      result[r.advisor] = {
        dealsNorm: norm(r.deals, mnD, mxD),
        amountNorm: norm(r.amount, mnA, mxA),
        avgNorm: norm(avg, mnV, mxV),
        deals: r.deals, amount: r.amount, avgDeal: avg,
      };
    });
    return result;
  }

  // ── Step 3 — table score from a normed entry ──
  function tableScore(entry, cw) {
    return cw.deals * entry.dealsNorm + cw.amount * entry.amountNorm + cw.avg * entry.avgNorm;
  }

  /* ──────────────────────────────────────────────────────────────
     computeScores
     params = {
       OVERVIEW, SECTOR,            // datasets
       selectedSectors: string[],
       userDealSize: number|null,   // USD M
       lowerBound, upperBound,      // size filter multipliers
       fyWeightsRaw:    {2024,2025,2026},
       tableWeightsRaw: {overview, sector},
       colWeightsRaw:   {deals, amount, avg},
     }
     ────────────────────────────────────────────────────────────── */
  function computeScores(params) {
    const {
      OVERVIEW, SECTOR, selectedSectors,
      userDealSize, lowerBound, upperBound,
      years, fyWeightsRaw, tableWeightsRaw, colWeightsRaw,
    } = params;

    // Dynamic year set — only the years the user selected to include
    const YRS = (years && years.length)
      ? years.map(Number).slice().sort((a, b) => a - b)
      : Object.keys(fyWeightsRaw || {}).map(Number).sort((a, b) => a - b);

    const fyW = normWeights(fyWeightsRaw);
    const twW = normWeights(tableWeightsRaw);
    const cwW = normWeights(colWeightsRaw);

    // Build & normalise overview tables per year
    const ovNorm = {}, secNorm = {}, combinedRaw = {};
    YRS.forEach(fy => {
      ovNorm[fy] = minMaxNorm(OVERVIEW[fy] || []);
      const combined = buildCombinedSectorTable(SECTOR, selectedSectors, fy);
      combinedRaw[fy] = combined;
      secNorm[fy] = minMaxNorm(combined);
    });

    // Candidate pool = union of advisors across combined sector tables
    const pool = new Set();
    YRS.forEach(fy => combinedRaw[fy].forEach(r => pool.add(r.advisor)));

    const results = [];
    pool.forEach(advisor => {
      const fy = {};
      let finalScore = 0;
      let totalSectorDeals = 0, totalSectorAmount = 0;
      let wAvgNum = 0, wAvgDen = 0;          // sector-based weighted avg
      let ovAvgNum = 0, ovAvgDen = 0;        // overview fallback weighted avg

      YRS.forEach(year => {
        const ov = ovNorm[year][advisor];
        const sec = secNorm[year][advisor];
        const ovScore = ov ? tableScore(ov, cwW) : null;
        const secScore = sec ? tableScore(sec, cwW) : null;

        // Step 4 — combine present tables (renormalise across present)
        let fyScore = 0;
        if (ov && sec) fyScore = twW.overview * ovScore + twW.sector * secScore;
        else if (sec) fyScore = secScore;
        else if (ov) fyScore = ovScore;

        const fyContribution = fyW[year] * fyScore;
        finalScore += fyContribution;

        if (sec) {
          totalSectorDeals += sec.deals;
          totalSectorAmount += sec.amount;
          wAvgNum += fyW[year] * sec.avgDeal;
          wAvgDen += fyW[year];
        }
        if (ov) {
          ovAvgNum += fyW[year] * ov.avgDeal;
          ovAvgDen += fyW[year];
        }

        fy[year] = {
          ovPresent: !!ov, secPresent: !!sec,
          ovDealsNorm: ov ? ov.dealsNorm : null,
          ovAmountNorm: ov ? ov.amountNorm : null,
          ovAvgNorm: ov ? ov.avgNorm : null,
          ovScore: ovScore,
          secDealsNorm: sec ? sec.dealsNorm : null,
          secAmountNorm: sec ? sec.amountNorm : null,
          secAvgNorm: sec ? sec.avgNorm : null,
          secScore: secScore,
          fyScore, fyContribution,
          secDeals: sec ? sec.deals : 0,
          secAmount: sec ? sec.amount : 0,
          secAvgDeal: sec ? sec.avgDeal : null,
        };
      });

      // Step 6 — weighted avg deal (sector, fallback overview)
      let weightedAvgDeal = null;
      if (wAvgDen > 0) weightedAvgDeal = wAvgNum / wAvgDen;
      else if (ovAvgDen > 0) weightedAvgDeal = ovAvgNum / ovAvgDen;

      results.push({
        advisor, finalScore, fy,
        weightedAvgDeal,
        totalSectorDeals, totalSectorAmount,
        avgDealUsedFallback: wAvgDen === 0 && ovAvgDen > 0,
      });
    });

    results.sort((a, b) => b.finalScore - a.finalScore);

    // ── Step 6 — size filter ──
    const hasSize = userDealSize != null && userDealSize > 0;
    let filterApplied = false;
    let display = results;

    results.forEach(r => {
      r.inRange = hasSize && r.weightedAvgDeal != null &&
        r.weightedAvgDeal >= lowerBound * userDealSize &&
        r.weightedAvgDeal <= upperBound * userDealSize;
    });

    if (hasSize) {
      const passed = results.filter(r => r.inRange);
      if (passed.length >= 3) { display = passed; filterApplied = true; }
      else { display = results; filterApplied = false; }
    }

    const top = display.slice(0, 10);
    const topScore = top.length ? top[0].finalScore : 1;
    top.forEach(r => { r.scorePct = topScore > 0 ? (r.finalScore / topScore) * 100 : 0; });

    return {
      results: top,
      years: YRS,
      poolSize: pool.size,
      filterApplied,
      fallbackNoFilter: hasSize && !filterApplied,
      hasSize,
      normalized: { fy: fyW, table: twW, col: cwW },
      filterRange: hasSize ? { lo: lowerBound * userDealSize, hi: upperBound * userDealSize } : null,
    };
  }

  window.VIScoring = { computeScores, buildCombinedSectorTable, minMaxNorm, normWeights, tableScore };
})();
