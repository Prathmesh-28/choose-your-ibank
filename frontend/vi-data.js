/* ════════════════════════════════════════════════════════════════
   Venture Intelligence — India PE & M&A League Tables 2024–2026
   Amounts in USD millions. Hardcoded exactly from source.
   ════════════════════════════════════════════════════════════════ */
(function () {
  const R = (advisor, deals, amount) => ({ advisor, deals, amount });

  // ── Cross-sector OVERVIEW league table ──
  window.VI_OVERVIEW = {
    2024: [
      R("Avendus",31,5012), R("Ernst & Young",28,4757), R("Allegro Advisors",12,3852),
      R("Ambit",15,3063), R("Citi",1,2521), R("ICICI Securities",17,1837),
      R("Kotak Investment Banking",3,1568), R("JP Morgan",3,1348), R("o3 Capital",13,1273),
      R("KPMG",3,1168), R("Jefferies & Co.",1,1104), R("PwC",11,949),
      R("DAM Capital Advisors",4,701), R("Arpwood Capital",2,621), R("Transaction Square",5,618),
      R("Goldman Sachs",1,615), R("Veda Corporate Advisors",16,536), R("InCredMAPE",2,427),
      R("Steer Advisors",4,344), R("IndigoEdge",10,311), R("Morgan Stanley",1,250),
      R("DC Advisory",3,245), R("Investec",6,230), R("Standard Chartered Bank",2,213),
      R("JM Financial",3,186), R("Singhi Advisors",8,182), R("Unitus Capital",11,177),
      R("Rothschild",2,165), R("TH Global Capital",2,121), R("The RainMaker Group",5,113),
      R("RBSA Advisors",4,89), R("Grant Thornton India",1,78), R("Spark Capital Advisors",3,72),
      R("Advay Capital",2,70), R("Metta Capital",3,57), R("Masterkey Holdings",3,56),
      R("Iliant Capital Advisors",4,52), R("Deloitte",3,36), R("Dexter Capital",5,27),
      R("Upwisery",5,25), R("Pantomath Capital",2,14),
    ],
    2025: [
      R("Ernst & Young",48,7465), R("PwC",21,5569), R("Avendus",31,4932),
      R("Moelis & Company",2,3888), R("JM Financial",13,3562), R("KPMG",18,2614),
      R("JP Morgan",4,2589), R("Advay Capital",5,2309), R("Goldman Sachs",4,2145),
      R("RBSA Advisors",6,2107), R("Jefferies & Co.",1,1628), R("o3 Capital",14,1600),
      R("Ambit",10,1443), R("Aeka Advisors",14,1183), R("DC Advisory",9,1050),
      R("Singhi Advisors",10,939), R("Standard Chartered Bank",3,869), R("Barclays",2,779),
      R("ICICI Securities",10,746), R("Allegro Advisors",4,729), R("Veda Corporate Advisors",17,721),
      R("Transaction Square",11,489), R("Investec",3,480), R("Unitus Capital",19,478),
      R("Morgan Stanley",2,410), R("Motilal Oswal",3,402), R("InCredMAPE",4,373),
      R("Pantomath Capital",21,362), R("IndigoEdge",11,340), R("Equirus Capital",6,316),
      R("Grant Thornton India",8,256), R("Deloitte",5,214), R("Kotak Investment Banking",1,147),
      R("Sprout Capital",7,123), R("Upwisery",7,107), R("Spark Capital Advisors",4,93),
      R("Steer Advisors",3,51), R("Dexter Capital",9,42),
    ],
    2026: [
      R("Ernst & Young",39,15991), R("Deloitte",7,7738), R("Goldman Sachs",3,6848),
      R("KPMG",9,6295), R("Morgan Stanley",3,5657), R("Moelis & Company",3,4233),
      R("Avendus",30,3225), R("Citi",3,3218), R("Jefferies & Co.",4,2830),
      R("Rothschild",2,2428), R("Ambit",13,2418), R("Kotak Investment Banking",2,2314),
      R("NovaaOne Capital",1,2278), R("JP Morgan",2,1930), R("Avener Capital",3,1583),
      R("Veda Corporate Advisors",11,1442), R("Allegro Advisors",4,1204), R("Standard Chartered Bank",5,1098),
      R("DC Advisory",5,1067), R("Deutsche Bank",2,759), R("IndigoEdge",17,743),
      R("Singhi Advisors",18,706), R("Arpwood Capital",3,663), R("PwC",12,615),
      R("Aeka Advisors",12,508), R("Investec",6,413), R("Unitus Capital",10,323),
      R("o3 Capital",5,287), R("Equirus Capital",2,241), R("Motilal Oswal",4,202),
      R("TH Global Capital",4,179), R("JM Financial",3,166), R("Lodha Capital Markets",4,143),
      R("Pantomath Capital",3,114), R("RBSA Advisors",3,106), R("Grant Thornton India",4,104),
      R("Dexter Capital",8,98), R("Upwisery",6,90), R("Advay Capital",3,78),
      R("Steer Advisors",3,71),
    ],
  };

  // ── Sector-specific league tables ──
  window.VI_SECTOR = {
    "IT & ITES": {
      2024: [ R("Avendus",16,2872), R("JP Morgan",1,500), R("IndigoEdge",7,200), R("o3 Capital",4,141), R("TH Global Capital",2,121), R("The RainMaker Group",4,104), R("Transaction Square",2,85), R("DC Advisory",2,85), R("Allegro Advisors",2,79), R("Lincoln International",1,75), R("Ernst & Young",3,54), R("ICICI Securities",1,53), R("Iliant Capital Advisors",3,47), R("Veda Corporate Advisors",2,40), R("Investec",1,35), R("Ambit",2,31), R("Masterkey Holdings",3,56) ],
      2025: [ R("Ernst & Young",4,1561), R("Avendus",15,1346), R("o3 Capital",5,893), R("PwC",5,680), R("Motilal Oswal",1,350), R("DC Advisory",3,295), R("ICICI Securities",5,255), R("IndigoEdge",5,236), R("Aeka Advisors",7,181), R("Grant Thornton India",3,116), R("Allegro Advisors",1,100), R("TH Global Capital",1,73), R("Ambit",2,53), R("Iliant Capital Advisors",2,31), R("Pantomath Capital",3,39) ],
      2026: [ R("Avendus",12,1537), R("KPMG",1,1100), R("Deutsche Bank",1,375), R("Standard Chartered Bank",1,283), R("Equirus Capital",2,241), R("TH Global Capital",4,179), R("Ernst & Young",7,164), R("IndigoEdge",8,156), R("Rothschild",1,150), R("Jefferies & Co.",1,150), R("o3 Capital",1,120), R("Pantomath Capital",3,114), R("Aeka Advisors",3,100), R("JM Financial",2,66), R("Deloitte",2,60), R("Dexter Capital",3,55), R("PwC",3,39) ],
    },
    "Manufacturing": {
      2024: [ R("Ernst & Young",6,816), R("Transaction Square",1,456), R("Steer Advisors",1,248), R("PwC",2,234), R("Nuvama",1,150), R("Singhi Advisors",5,145), R("Ambit",3,115), R("KPMG",2,79), R("JM Financial",1,41) ],
      2025: [ R("Ernst & Young",12,2480), R("Avendus",3,1750), R("Goldman Sachs",2,1220), R("Singhi Advisors",8,895), R("JM Financial",3,466), R("Morgan Stanley",2,410), R("Transaction Square",3,220), R("Investec",1,170), R("Standard Chartered Bank",2,151), R("DC Advisory",1,140), R("KPMG",5,138), R("PwC",3,76), R("Steer Advisors",3,51) ],
      2026: [ R("Ernst & Young",8,7269), R("Deloitte",2,6414), R("Morgan Stanley",2,5551), R("Goldman Sachs",2,4570), R("Citi",2,1290), R("Singhi Advisors",13,496), R("Avener Capital",1,310), R("Arpwood Capital",1,244), R("DC Advisory",1,184), R("Motilal Oswal",1,136), R("JM Financial",1,100), R("RBSA Advisors",2,98), R("Avendus",2,69), R("PwC",2,53) ],
    },
    "Healthcare & Life Sciences": {
      2024: [ R("Allegro Advisors",9,3473), R("o3 Capital",9,1132), R("Kotak Investment Banking",1,680), R("Veda Corporate Advisors",8,385), R("Avendus",2,385), R("ICICI Securities",1,340), R("PwC",3,275), R("Advay Capital",2,70), R("Ernst & Young",2,61) ],
      2025: [ R("Moelis & Company",2,3888), R("JP Morgan",3,2587), R("Advay Capital",4,2284), R("Jefferies & Co.",1,1628), R("PwC",2,1256), R("JM Financial",1,956), R("o3 Capital",7,691), R("Allegro Advisors",3,629), R("Veda Corporate Advisors",10,579), R("Ambit",2,420), R("Goldman Sachs",1,400), R("Ernst & Young",4,163), R("Avendus",2,148), R("KPMG",4,109) ],
      2026: [ R("Goldman Sachs",1,2278), R("Moelis & Company",1,2278), R("Rothschild",1,2278), R("Veda Corporate Advisors",8,1388), R("Allegro Advisors",4,1204), R("Ernst & Young",3,824), R("Jefferies & Co.",2,752), R("Ambit",1,278), R("Investec",1,226), R("Deloitte",1,222), R("PwC",1,135), R("Avendus",2,92), R("Advay Capital",3,78) ],
    },
    "BFSI": {
      2024: [ R("Jefferies & Co.",1,1104), R("ICICI Securities",9,674), R("Ambit",2,580), R("Arpwood Capital",1,530), R("Avendus",6,506), R("DC Advisory",1,160), R("Investec",3,150), R("Unitus Capital",7,147), R("Ernst & Young",1,100) ],
      2025: [ R("JM Financial",3,1029), R("Avendus",4,894), R("Ambit",2,716), R("DC Advisory",4,571), R("Barclays",1,554), R("ICICI Securities",4,440), R("Unitus Capital",12,413), R("Ernst & Young",4,324), R("PwC",3,86) ],
      2026: [ R("Ernst & Young",3,5047), R("KPMG",2,4402), R("Citi",1,1928), R("Jefferies & Co.",1,1928), R("JP Morgan",1,1928), R("Avendus",6,749), R("Ambit",1,304), R("Unitus Capital",7,301), R("DC Advisory",2,254), R("PwC",1,227), R("Aeka Advisors",1,200), R("Moelis & Company",1,175), R("Arpwood Capital",1,138) ],
    },
    "Energy": {
      2024: [ R("Avendus",1,500), R("JP Morgan",1,487), R("Ernst & Young",1,250) ],
      2025: [],
      2026: [ R("Ernst & Young",6,1799), R("Standard Chartered Bank",4,815), R("Deloitte",1,761), R("Avener Capital",1,700), R("HSBC",1,451), R("Singhi Advisors",3,175), R("KPMG",1,104) ],
    },
    "Real Estate": {
      2024: [ R("Ernst & Young",1,460), R("Upwisery",5,25) ],
      2025: [ R("JM Financial",2,369), R("KPMG",2,310), R("Ernst & Young",2,206), R("Aeka Advisors",3,159), R("Kotak Investment Banking",1,147), R("Upwisery",7,107), R("Avendus",1,100) ],
      2026: [ R("Upwisery",6,90), R("Jones Lang LaSalle",1,88), R("Aeka Advisors",1,59), R("Ernst & Young",1,57), R("Avendus",1,45) ],
    },
    "Food & Beverages": {
      2024: [ R("Kotak Investment Banking",1,615), R("Goldman Sachs",1,615), R("PwC",1,230), R("Ernst & Young",1,50), R("Avendus",1,45) ],
      2025: [ R("Avendus",1,47), R("Ernst & Young",1,46), R("Metta Capital",1,40) ],
      2026: [ R("Avendus",2,454), R("Deutsche Bank",1,384), R("Arpwood Capital",1,281), R("Deloitte",1,281), R("o3 Capital",2,103), R("Investec",1,56) ],
    },
    "Education": {
      2024: [ R("Allegro Advisors",1,300), R("Anand Rathi",2,225), R("Transaction Square",1,61) ],
      2025: [ R("Avendus",1,150), R("Ernst & Young",1,27), R("Sprout Capital",2,26) ],
      2026: [ R("Avendus",3,164), R("JP Morgan",1,2) ],
    },
    "Agri-business": {
      2024: [ R("Ernst & Young",3,185), R("Rothschild",1,45), R("Transaction Square",1,15) ],
      2025: [ R("JM Financial",2,444), R("Ambit",1,46), R("o3 Capital",1,12) ],
      2026: [ R("Avendus",1,80), R("InCredMAPE",1,32), R("Singhi Advisors",1,10) ],
    },
    "Shipping & Logistics": {
      2024: [ R("Value Prolific Consulting",1,162), R("Avendus",2,120), R("IndigoEdge",1,100), R("PwC",1,49), R("Ambit",1,48) ],
      2025: [ R("JM Financial",1,197), R("Ernst & Young",1,85), R("KPMG",2,42), R("IndigoEdge",2,41) ],
      2026: [ R("IndigoEdge",2,367), R("Ernst & Young",1,12) ],
    },
    "Telecom": {
      2024: [ R("Citi",1,2521), R("Ambit",1,341), R("Ernst & Young",1,341), R("Avendus",1,200) ],
      2025: [ R("Pantomath Capital",3,146) ],
      2026: [ R("KPMG",1,600), R("DC Advisory",1,600), R("Aeka Advisors",1,40), R("Ernst & Young",1,2) ],
    },
    "Retail": {
      2024: [ R("InCredMAPE",1,345), R("Morgan Stanley",1,250), R("Veda Corporate Advisors",1,13) ],
      2025: [ R("Ernst & Young",1,25), R("PwC",2,22) ],
      2026: [ R("Ernst & Young",2,97), R("Ambit",2,72), R("Aeka Advisors",1,55), R("Metta Capital",1,31) ],
    },
    "FMCG": {
      2024: [ R("Arpwood Capital",1,91), R("Ernst & Young",3,59) ],
      2025: [ R("PwC",2,1660), R("Aeka Advisors",2,337), R("JM Financial",1,101), R("KPMG",2,85), R("Ernst & Young",2,41) ],
      2026: [ R("Ernst & Young",2,546), R("PwC",2,99), R("KPMG",2,61), R("o3 Capital",1,46) ],
    },
    "Travel & Transport": {
      2024: [ R("PwC",1,100), R("Investec",1,3) ],
      2025: [ R("PwC",1,255), R("Equirus Capital",1,125) ],
      2026: [ R("Ernst & Young",1,87), R("Ambit",1,50), R("Veda Corporate Advisors",1,30) ],
    },
    "Engg. & Construction": {
      2024: [],
      2025: [ R("Ernst & Young",5,1126), R("Aeka Advisors",1,477), R("Equirus Capital",2,91), R("Avendus",1,41) ],
      2026: [ R("Ambit",2,1614), R("Avener Capital",1,573), R("Avendus",1,34), R("Steer Advisors",1,30), R("Ernst & Young",1,3) ],
    },
    "Textiles & Garments": {
      2024: [ R("Avendus",1,111), R("JM Financial",1,55), R("Ambit",1,23) ],
      2025: [ R("Avendus",1,106), R("Ernst & Young",2,66), R("Ambit",1,31) ],
      2026: [ R("PwC",1,40), R("Ambit",1,20) ],
    },
    "Media & Entertainment": {
      2024: [ R("Nova Capital",1,3) ],
      2025: [ R("IMAP",2,150) ],
      2026: [ R("Kotak Investment Banking",1,36), R("Ernst & Young",1,30), R("Ambit",1,9) ],
    },
    "Hotels & Resorts": {
      2024: [ R("Ernst & Young",1,35) ],
      2025: [ R("PJT Partners",1,525), R("Goldman Sachs",1,525), R("InCredMAPE",1,175), R("Deloitte",1,82) ],
      2026: [ R("Morgan Stanley",1,106), R("Ernst & Young",1,25) ],
    },
    "Sports & Fitness": {
      2024: [], 2025: [], 2026: [ R("Moelis & Company",1,1780) ],
    },
    "Gems & Jewelry": {
      2024: [ R("ICICI Securities",2,245) ], 2025: [], 2026: [ R("IndigoEdge",1,6) ],
    },
    "Advertising & Marketing": {
      2024: [ R("Ambit",1,7) ], 2025: [ R("Value Prolific Consulting",1,10) ], 2026: [ R("Cretum Advisory",1,6) ],
    },
    "Other Services": {
      2024: [ R("ICICI Securities",1,36), R("Ernst & Young",1,10) ],
      2025: [ R("Investec",1,35), R("Singhi Advisors",1,9) ],
      2026: [ R("IndigoEdge",1,130), R("Ernst & Young",1,30) ],
    },
  };

  window.VI_SECTORS = [
    "Advertising & Marketing", "Agri-business", "BFSI", "Education", "Energy",
    "Engg. & Construction", "FMCG", "Food & Beverages", "Gems & Jewelry",
    "Healthcare & Life Sciences", "Hotels & Resorts", "IT & ITES", "Manufacturing",
    "Media & Entertainment", "Other Services", "Real Estate", "Retail",
    "Shipping & Logistics", "Sports & Fitness", "Telecom", "Textiles & Garments",
    "Travel & Transport",
  ];

  window.VI_FYS = [2024, 2025, 2026];
})();
