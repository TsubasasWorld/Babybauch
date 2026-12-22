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
  // Aktuelle SSW bekannt (z. B. 4+4 laut Ärztin): ET = heute + 280 - Tage seit Periode
  const etFromSsw = (weeks, days, today) => addDays(today || todayStr(), 280 - (weeks * 7 + (days || 0)));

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

  /* ---------- Abgleich zwischen zwei Handys ----------
     Geteilte Daten werden als flache Liste "Schlüssel → Wert" betrachtet; state.zeit merkt je Schlüssel die letzte Änderung.
     Fehlt ein Wert, hat aber einen Zeitstempel, wurde er gelöscht bzw. abgehakt zurückgenommen.
     Geteilt sind auch: wichtige Nummern, Geburtsplan, Baby-Protokoll (Stillen, Fläschchen, Windeln, Schlaf),
     Reiter „Wir“: gemeinsame Aufgaben (a/ad), Momente (mo), „Vor dem Baby noch gemeinsam“ (Liste zweisam).
     Privat (nie dabei): Tagebuch, Gewicht, Größe, Fotos, Tritte, Wehen, Rolle, PIN, laufender Baby-Timer. */
  const ECK = ['et', 'baby', 'geboren', 'zwillinge', 'lang'];
  function flach(state) {
    const w = {}, set = (k, v) => { if (v) w[k] = v; };
    ECK.forEach((k) => set('s|' + k, state.settings[k]));
    state.termine.forEach((x) => set('t|' + x.id, { t: x.t, datum: x.datum, zeit: x.zeit || '', notiz: x.notiz || '' }));
    Object.entries(state.ekp).forEach(([id, e]) => { set('ed|' + id, e.datum); set('ex|' + id, !!e.done); });
    Object.entries(state.fristen).forEach(([id, v]) => set('f|' + id, !!v));
    state.namen.forEach((x) => { set('n|' + x.id, { n: x.n, g: x.g }); set('na|' + x.id, x.a); set('nb|' + x.id, x.b); });
    Object.entries(state.haken).forEach(([l, h]) => Object.entries(h).forEach(([item, v]) => set(`h|${l}|${item}`, !!v)));
    Object.entries(state.eigeneItems).forEach(([l, xs]) => xs.forEach((item) => set(`i|${l}|${item}`, true)));
    state.fragen.forEach((x) => { set('q|' + x.id, x.t); set('qd|' + x.id, !!x.done); set('qa|' + x.id, x.a || ''); });
    (state.kontakte || []).forEach((x) => set('k|' + x.id, Object.assign({ art: x.art, name: x.name, tel: x.tel }, x.adr ? { adr: x.adr } : {}, x.zeiten ? { zeiten: x.zeiten } : {})));
    Object.entries(state.plan || {}).forEach(([id, v]) => set('gp|' + id, !!v));
    Object.entries(state.planNotiz || {}).forEach(([id, v]) => set('gn|' + id, v));
    (state.babylog || []).forEach((x) => set('b|' + x.id, { typ: x.typ, s: x.s, e: x.e || 0, seite: x.seite || '', ml: x.ml || 0, w: x.w || '' }));
    (state.aufgaben || []).forEach((x) => { set('a|' + x.id, { t: x.t, wer: x.wer || 'beide', bis: x.bis || '' }); set('ad|' + x.id, !!x.done); });
    (state.momente || []).forEach((x) => set('mo|' + x.id, { t: x.t, d: x.d }));
    return w;
  }
  const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* Geänderte Schlüssel stempeln. Immer neuer als der alte Stempel, auch wenn die Uhr des anderen Handys vorgeht. */
  function stempeln(zeit, vorher, nachher, jetzt) {
    new Set(Object.keys(vorher).concat(Object.keys(nachher))).forEach((k) => {
      if (!gleich(vorher[k], nachher[k])) zeit[k] = Math.max(jetzt, (zeit[k] || 0) + 1);
    });
    return zeit;
  }

  /* Eine fremde Datei darf nur bekannte Formen enthalten. */
  const ID = /^[a-z0-9]{1,20}$/i, DATUM = /^\d{4}-\d{2}-\d{2}$/, ZEIT = /^(\d{2}:\d{2})?$/;
  const text = (v) => typeof v === 'string' && v.length > 0 && v.length <= 1000;
  const TEL = /^[+0-9 ()/.-]{3,30}$/, KART = ['kreisssaal', 'hebamme', 'gyn', 'kinderarzt', 'sonst'], BTYP = ['stillen', 'flasche', 'windel', 'schlaf'];
  const zeitpunkt = (n) => Number.isFinite(n) && n > 1e12 && n < 4e12;
  function gueltig(k, v) {
    const [p, a, ...rest] = k.split('|');
    if (p === 's') return a === 'et' || a === 'geboren' ? DATUM.test(v) : a === 'baby' ? text(v) : (a === 'zwillinge' || a === 'lang') && v === true;
    if (p === 'h' || p === 'i') return ['tasche', 'erst', 'losgeht', 'paufg', 'wbett', 'zweisam'].includes(a) && text(rest.join('|')) && v === true;
    if (!ID.test(a || '') || rest.length) return false;
    if (p === 't') return !!v && text(v.t) && DATUM.test(v.datum) && typeof v.zeit === 'string' && ZEIT.test(v.zeit) && typeof v.notiz === 'string';
    if (p === 'n') return !!v && text(v.n) && ['w', 'm', '?'].includes(v.g);
    if (p === 'na' || p === 'nb') return v === 1 || v === 2 || v === 3;
    if (p === 'q') return text(v);
    if (p === 'k') return !!v && KART.includes(v.art) && text(v.name) && v.name.length <= 60 && typeof v.tel === 'string' && TEL.test(v.tel) && [v.adr, v.zeiten].every((x) => x === undefined || (text(x) && x.length <= 300));
    if (p === 'qa') return text(v);
    if (p === 'gn') return text(v) && v.length <= 1000;
    if (p === 'b') return !!v && BTYP.includes(v.typ) && zeitpunkt(v.s) && (v.e === 0 || (zeitpunkt(v.e) && v.e >= v.s && v.e - v.s < 864e5)) && ['', 'l', 'r', 'b'].includes(v.seite) && Number.isInteger(v.ml) && v.ml >= 0 && v.ml <= 500 && ['', 'nass', 'voll', 'beides'].includes(v.w);
    if (p === 'a') return !!v && text(v.t) && ['mama', 'papa', 'beide'].includes(v.wer) && typeof v.bis === 'string' && (v.bis === '' || DATUM.test(v.bis));
    if (p === 'mo') return !!v && text(v.t) && DATUM.test(v.d);
    if (p === 'ed') return DATUM.test(v);
    return (p === 'ex' || p === 'qd' || p === 'f' || p === 'gp' || p === 'ad') && v === true;
  }
  function paket(state, jetzt) {
    // Was das andere Handy verwerfen würde, gar nicht erst senden (auch keinen Stempel, der sähe dort wie gelöscht aus)
    const werte = flach(state), zeit = Object.assign({}, state.zeit);
    Object.keys(werte).forEach((k) => { if (!gueltig(k, werte[k])) { delete werte[k]; delete zeit[k]; } });
    return { app: 'babybauch', art: 'abgleich', v: 1, von: state.settings.rolle || 'mama', erstellt: jetzt, werte, zeit };
  }
  function paketLesen(o) {
    if (!o || o.app !== 'babybauch' || o.art !== 'abgleich' || o.v !== 1 || !o.werte || typeof o.werte !== 'object') throw new Error('Keine Abgleich-Datei von Babybauch');
    const werte = {}, zeit = {};
    Object.keys(o.werte).forEach((k) => { if (gueltig(k, o.werte[k])) werte[k] = o.werte[k]; });
    Object.entries(o.zeit || {}).forEach(([k, v]) => { if (k !== '__proto__' && Number.isFinite(v) && v > 0) zeit[k] = v; });
    return { von: o.von === 'papa' ? 'papa' : 'mama', erstellt: o.erstellt || null, werte, zeit };
  }

  /* Auf beiden Handys getrennt angelegt (gleicher Name, Termin oder Frage): zu einem Eintrag machen, die kleinere ID bleibt. */
  const DOPPELT = [
    ['n', ['n', 'na', 'nb'], (v) => v.n.trim().toLowerCase()],
    ['t', ['t'], (v) => `${v.t.trim().toLowerCase()}|${v.datum}|${v.zeit}`],
    ['q', ['q', 'qd', 'qa'], (v) => v.trim().toLowerCase()],
    ['k', ['k'], (v) => `${v.art}|${v.tel.replace(/\D/g, '')}`],
    ['a', ['a', 'ad'], (v) => v.t.trim().toLowerCase()],
    ['mo', ['mo'], (v) => `${v.t.trim().toLowerCase()}|${v.d}`],
  ];
  function doppelte(a, b) {
    const x = { von: a.von, werte: Object.assign({}, a.werte), zeit: Object.assign({}, a.zeit) };
    const y = { von: b.von, werte: Object.assign({}, b.werte), zeit: Object.assign({}, b.zeit) };
    const um = (s, felder, alt, neu) => felder.forEach((p) => [s.werte, s.zeit].forEach((m) => {
      if (`${p}|${alt}` in m) { m[`${p}|${neu}`] = m[`${p}|${alt}`]; delete m[`${p}|${alt}`]; }
    }));
    DOPPELT.forEach(([p, felder, inhalt]) => {
      const ids = (s) => Object.keys(s.werte).filter((k) => k.startsWith(p + '|')).map((k) => k.slice(p.length + 1));
      const kennt = (s, id) => `${p}|${id}` in s.werte || `${p}|${id}` in s.zeit;
      ids(y).forEach((idB) => {
        if (kennt(x, idB)) return;
        const c = inhalt(y.werte[`${p}|${idB}`]);
        const idA = ids(x).find((id) => !kennt(y, id) && inhalt(x.werte[`${p}|${id}`]) === c);
        if (!idA) return;
        if (idA < idB) um(y, felder, idB, idA); else um(x, felder, idA, idB);
      });
    });
    return [x, y];
  }
  /* Neuerer Stempel gewinnt. Gleichstand (alte Daten ohne Stempel): vorhanden vor leer, sonst Mama, bei Papa-Herzen Papa. */
  function zusammen(a, b) {
    const [x, y] = doppelte(a, b);
    const werte = {}, zeit = {};
    new Set([].concat(...[x.werte, y.werte, x.zeit, y.zeit].map(Object.keys))).forEach((k) => {
      const va = x.werte[k], vb = y.werte[k], ta = x.zeit[k] || 0, tb = y.zeit[k] || 0;
      let v;
      if (ta !== tb) v = ta > tb ? va : vb;
      else if (va === undefined || vb === undefined) v = va === undefined ? vb : va;
      else if (x.von !== y.von) v = x.von === (k.startsWith('nb|') ? 'papa' : 'mama') ? va : vb;
      else v = JSON.stringify(va) > JSON.stringify(vb) ? va : vb;
      if (v !== undefined) werte[k] = v;
      if (ta || tb) zeit[k] = Math.max(ta, tb);
    });
    return { werte, zeit };
  }
  /* Zusammengeführte Werte in den State zurückschreiben. Private Felder bleiben unberührt, die Reihenfolge der Listen auch. */
  function anwenden(state, m) {
    const w = m.werte;
    const ids = (p, liste) => {
      const alle = Object.keys(w).filter((k) => k.startsWith(p + '|')).map((k) => k.slice(p.length + 1));
      const alt = liste.map((x) => x.id).filter((id) => alle.includes(id));
      return alt.concat(alle.filter((id) => !alt.includes(id)));
    };
    const settings = Object.assign({}, state.settings, {
      et: w['s|et'] || state.settings.et, baby: w['s|baby'] || '', geboren: w['s|geboren'] || null,
      zwillinge: !!w['s|zwillinge'], lang: !!w['s|lang'],
    });
    const ekp = {}, fristen = {}, haken = {}, eigeneItems = {}, plan = {}, planNotiz = {};
    Object.keys(w).forEach((k) => {
      const [p, a, ...rest] = k.split('|'), item = rest.join('|');
      if (p === 'ed' || p === 'ex') { ekp[a] = ekp[a] || {}; ekp[a][p === 'ed' ? 'datum' : 'done'] = w[k]; }
      if (p === 'f') fristen[a] = true;
      if (p === 'gp') plan[a] = true;
      if (p === 'gn') planNotiz[a] = w[k];
      if (p === 'h') { haken[a] = haken[a] || {}; haken[a][item] = true; }
    });
    Object.entries(state.eigeneItems).forEach(([l, xs]) => { eigeneItems[l] = xs.filter((i) => w[`i|${l}|${i}`]); });
    Object.keys(w).filter((k) => k.startsWith('i|')).forEach((k) => {
      const [, l, ...rest] = k.split('|'), item = rest.join('|');
      eigeneItems[l] = eigeneItems[l] || []; if (!eigeneItems[l].includes(item)) eigeneItems[l].push(item);
    });
    return Object.assign({}, state, {
      settings, ekp, fristen, haken, eigeneItems, plan, planNotiz, zeit: m.zeit,
      kontakte: ids('k', state.kontakte || []).map((id) => Object.assign({ id }, w['k|' + id])),
      babylog: ids('b', state.babylog || []).map((id) => Object.assign({ id }, w['b|' + id])).sort((x, y) => y.s - x.s),
      termine: ids('t', state.termine).map((id) => Object.assign({ id }, w['t|' + id])),
      namen: ids('n', state.namen).map((id) => Object.assign({ id }, w['n|' + id], { a: w['na|' + id] || 0, b: w['nb|' + id] || 0 })),
      fragen: ids('q', state.fragen).map((id) => ({ id, t: w['q|' + id], done: !!w['qd|' + id], a: w['qa|' + id] || '' })),
      aufgaben: ids('a', state.aufgaben || []).map((id) => Object.assign({ id }, w['a|' + id], { done: !!w['ad|' + id] })),
      momente: ids('mo', state.momente || []).map((id) => Object.assign({ id }, w['mo|' + id])),
    });
  }
  /* Import: Datei (schon geprüft) mit den eigenen Daten verschmelzen. neu = Anzahl geänderter Angaben auf diesem Handy. */
  function abgleichen(state, fremd) {
    const vorher = flach(state);
    const out = anwenden(state, zusammen({ von: state.settings.rolle || 'mama', werte: vorher, zeit: state.zeit || {} }, fremd));
    const nachher = flach(out);
    const neu = Array.from(new Set(Object.keys(vorher).concat(Object.keys(nachher)))).filter((k) => !gleich(vorher[k], nachher[k])).length;
    return { state: out, neu };
  }

  const api = { toNum, toStr, addDays, diff, todayStr, etFromLmp, etFromConception, etFromTransfer, etFromSsw, lmpFromEt, status, dateAt, sswFenster, mutterschutz, bmi, gewichtsRahmen, gewichtsBand, wehenAuswertung, fmtDauer, flach, stempeln, paket, paketLesen, zusammen, abgleichen };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Logik = api;
})(this);
