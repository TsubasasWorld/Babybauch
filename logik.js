/* Babybauch – Rechenlogik ohne Oberfläche (auch in Node testbar). Datumsangaben als 'JJJJ-MM-TT', gerechnet in UTC-Tagen. */
(function (root) {
  'use strict';
  const DAY = 86400000;
  const toNum = (s) => Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / DAY);
  const toStr = (n) => new Date(n * DAY).toISOString().slice(0, 10);
  const addDays = (s, d) => toStr(toNum(s) + d);
  const diff = (a, b) => toNum(b) - toNum(a); // Tage von a nach b
  function todayStr(now) {
    const d = now || new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  /* Geburtstermin (ET). Naegele-Regel mit Zykluskorrektur. */
  const etFromLmp = (lmp, cycleLen) => addDays(lmp, 280 + ((cycleLen || 28) - 28));
  const etFromConception = (conc) => addDays(conc, 266);
  // IVF: Transfer eines Tag-3- oder Tag-5-Embryos
  const etFromTransfer = (transfer, embryoDay) => addDays(transfer, 266 - (embryoDay || 5));
  const lmpFromEt = (et) => addDays(et, -280);

  /* Gynäkologen-Zählung: "12+3" = 12 volle Wochen + 3 Tage, das ist die 13. SSW. */
  function status(et, today) {
    const t = today || todayStr();
    const day = diff(lmpFromEt(et), t);
    const w = Math.floor(day / 7), d = ((day % 7) + 7) % 7;
    const tri = day < 14 * 7 ? 1 : day < 28 * 7 ? 2 : 3; // 1: bis 13+6, 2: 14+0 bis 27+6, 3: ab 28+0
    return {
      day, weeks: w, days: d, label: `${w}+${d}`, ssw: w + 1,
      left: diff(t, et), tri, pct: Math.max(0, Math.min(1, day / 280)),
      monat: Math.max(1, Math.min(10, Math.floor(day / 28) + 1)),
      valid: day >= 0 && day <= 300,
    };
  }
  const dateAt = (et, weeks, days) => addDays(lmpFromEt(et), weeks * 7 + (days || 0));
  // Fenster "13. bis 16. SSW" = 12+0 bis 15+6
  const sswFenster = (et, von, bis) => ({ from: dateAt(et, von - 1, 0), to: dateAt(et, bis - 1, 6) });

  /* Österreich (MSchG): Beschäftigungsverbot 8 Wochen vor ET bis 8 Wochen nach Geburt, 12 bei Früh-, Mehrlings-, Kaiserschnittgeburt. */
  function mutterschutz(et, birth, lang) {
    const b = birth || et;
    return { start: addDays(et, -56), ende: addDays(b, (lang ? 84 : 56) - 1) };
  }

  /* Gewichtszunahme nach IOM 2009 (BMI vor der Schwangerschaft). */
  const bmi = (kg, cm) => (kg && cm ? kg / Math.pow(cm / 100, 2) : null);
  function gewichtsRahmen(b, zwillinge) {
    if (b == null) return null;
    if (zwillinge) {
      if (b < 25) return { min: 17, max: 25, kat: 'Normalgewicht, Zwillinge' };
      if (b < 30) return { min: 14, max: 23, kat: 'Übergewicht, Zwillinge' };
      return { min: 11, max: 19, kat: 'Adipositas, Zwillinge' };
    }
    if (b < 18.5) return { min: 12.5, max: 18, kat: 'Untergewicht' };
    if (b < 25) return { min: 11.5, max: 16, kat: 'Normalgewicht' };
    if (b < 30) return { min: 7, max: 11.5, kat: 'Übergewicht' };
    return { min: 5, max: 9, kat: 'Adipositas' };
  }
  // Bereich der Zunahme an Tag x: bis 13+0 0,5–2 kg, danach linear bis 40+0
  function gewichtsBand(r, day) {
    if (!r) return null;
    const t1 = 13 * 7;
    if (day <= t1) return { lo: 0.5 * Math.max(0, day) / t1, hi: 2 * Math.max(0, day) / t1 };
    const f = Math.min(1, (day - t1) / (280 - t1));
    return { lo: 0.5 + (r.min - 0.5) * f, hi: 2 + (r.max - 2) * f };
  }

  /* Wehen: [{s: ms Start, e: ms Ende}] → Auswertung der letzten Stunde */
  function wehenAuswertung(list, nowMs) {
    const done = list.filter((x) => x.e).sort((a, b) => a.s - b.s);
    const out = done.map((x, i) => ({ s: x.s, dauer: (x.e - x.s) / 1000, abstand: i ? (x.s - done[i - 1].s) / 1000 : null }));
    const now = nowMs || Date.now();
    const h = out.filter((x) => now - x.s <= 3600000);
    const avg = (a) => (a.length ? a.reduce((p, c) => p + c, 0) / a.length : null);
    const ad = avg(h.map((x) => x.abstand).filter((x) => x != null)), dd = avg(h.map((x) => x.dauer));
    // 5-1-1: seit etwa 1 Stunde alle ≤ 5 Min, je ≈ 1 Min
    const regel511 = h.length >= 6 && ad != null && ad <= 330 && dd >= 45 && now - h[0].s >= 50 * 60000;
    return { liste: out, stunde: h.length, abstandAvg: ad, dauerAvg: dd, regel511 };
  }

  function fmtDauer(sec) {
    if (sec == null) return '–';
    sec = Math.round(sec);
    const m = Math.floor(sec / 60), s = sec % 60;
    return m ? `${m}:${String(s).padStart(2, '0')} min` : `${s} s`;
  }

  const api = { toNum, toStr, addDays, diff, todayStr, etFromLmp, etFromConception, etFromTransfer, lmpFromEt, status, dateAt, sswFenster, mutterschutz, bmi, gewichtsRahmen, gewichtsBand, wehenAuswertung, fmtDauer };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Logik = api;
})(this);
