/* Babybauch – Oberfläche. Alle Daten bleiben auf diesem Gerät (localStorage, Fotos in IndexedDB). */
(function () {
  'use strict';
  const L = window.Logik, D = window.Daten, B = window.Bot, W = window.Wissen || [], E = window.Essen, P = window.Plan, PR = window.Praep, PA = window.Papa;
  let botIdx = null, chat = []; // Verlauf nur im Speicher, wird nicht gesichert
  const PLAIN = 'babybauch_v1', ENC = 'babybauch_enc_v1';
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const MONATE = ['Jänner', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const WT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

  /* Linien-Icons (24er Raster, Strich 1.6) statt Emoji */
  const IC = {
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    feet: '<path d="M8.5 4c1.9 0 3 1.8 3 4.2 0 2-1 3.6-1.2 5.3H6.2C6 11.8 5 10 5 8c0-2.3 1.6-4 3.5-4z"/><path d="M6.4 16.5h3.8M15.5 7c1.9 0 3.5 1.7 3.5 4 0 2-1 3.8-1.2 5.5h-4.1c-.2-1.7-1.2-3.3-1.2-5.3 0-2.4 1.1-4.2 3-4.2z"/><path d="M14 19.5h3.8"/>',
    timer: '<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V10M10 2.5h4M18 6.5l1.2-1.2"/>',
    scale: '<rect x="3.5" y="4" width="17" height="16" rx="4"/><path d="M8.5 10a5 5 0 0 1 7 0M12 10.5l1.2-2"/>',
    book: '<path d="M5 4.5h11.5a2 2 0 0 1 2 2v13H7a2 2 0 0 1-2-2z"/><path d="M5 17.5a2 2 0 0 1 2-2h11.5M9 8.5h6"/>',
    camera: '<path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>',
    tag: '<path d="M4 12.5V4.5h8l8 8-8 8z"/><circle cx="8.3" cy="8.8" r="1.3"/>',
    bag: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2M3.5 12.5h17"/>',
    shirt: '<path d="M8.5 4 4 6.5 5.5 10l2-1V20h9V9l2 1L20 6.5 15.5 4a3.5 3.5 0 0 1-7 0z"/>',
    ask: '<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4 3.5v-3.5h-.5a2 2 0 0 1-2-2z"/><path d="M10 9a2 2 0 1 1 2.6 1.9c-.4.1-.6.5-.6.9v.2M12 14h.01"/>',
    phone: '<path d="M6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.7 6.7l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4 5.7 2 2 0 0 1 6 3.5z"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    pen: '<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z"/><path d="M13.5 7l3 3"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    alert: '<path d="M12 4 21 19.5H3z"/><path d="M12 10v4.5M12 17h.01"/>',
    heart: '<path d="M12 19.5S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 19.5 12 19.5z"/>',
    today: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/>',
    weeks: '<path d="M4 6.5h16M4 12h16M4 17.5h10"/>',
    tools: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',
    more: '<circle cx="5.5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18.5" cy="12" r="1.2"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
    close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    import: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 14.5v4a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-4"/>',
    chat: '<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-4 3.5v-3.5h0a2 2 0 0 1-1.5-2z"/><path d="M8.5 9.5h7M8.5 12.5h4.5"/>',
    leaf: '<path d="M5 19c0-8 5-13.5 14-14-.5 9-6 14-14 14z"/><path d="M5 19 13 11"/>',
    car: '<path d="M5 16.5V12l2-5h10l2 5v4.5"/><path d="M4 12h16v4.5H4z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/>',
    list: '<path d="M9 6.5h10M9 12h10M9 17.5h10"/><path d="M4.5 6.5l1 1 2-2M4.5 12l1 1 2-2M4.5 17.5l1 1 2-2"/>',
    home: '<path d="M4.5 11 12 4.5l7.5 6.5"/><path d="M6.5 9.5v9.5h11V9.5"/><path d="M10 19v-5h4v5"/>',
    export: '<path d="M12 4v11M7.5 8.5 12 4l4.5 4.5M5 14.5v4a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-4"/>',
  };
  const ic = (k, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
  /* Größenvergleich als wachsender Kreis: Durchmesser folgt der Länge (Wurzel, damit frühe Wochen sichtbar bleiben). */
  const groesse = (cm, max = 64) => { const d = Math.round(8 + (max - 8) * Math.sqrt(Math.min(cm, 52) / 52)); return `<span class="dot" style="width:${d}px;height:${d}px"></span>`; };
  const bild = (w, px) => window.Bilder.svg(w.vgl, px) || groesse(w.cm, px);
  const STIMMUNG = { '😄': 'super', '🙂': 'gut', '😐': 'geht so', '😔': 'mies', '😣': 'schlecht' };

  const fresh = () => ({
    version: 1,
    settings: { rolle: 'mama', et: null, baby: '', startKg: null, cm: null, zwillinge: false, geboren: null, lang: false },
    termine: [], ekp: {}, fristen: {}, haken: {}, eigeneItems: {}, gewicht: [], tagebuch: {},
    tritte: [], trittAktiv: null, wehen: [], namen: [], fragen: [], zeit: {}, abgleich: null,
    kontakte: [], plan: {}, planNotiz: {}, babylog: [], babyAktiv: null, aufgaben: [], momente: [],
  });
  let state = fresh();
  let cryptoKey = null, cryptoSalt = null;
  let tab = 'heute', tool = null, wocheSel = null, tick = null;
  let SY = null, spaeter = false, ansicht = '';   // Live-Abgleich (sync.js), spaeter = Neuzeichnen wartet, bis nicht mehr getippt wird

  /* ---------- Wege: Werkzeug öffnen und zurück ---------- */
  let weg = [], schweigen = 0;   // weg: woher jedes offene Werkzeug kam (je ein Eintrag im Browser-Verlauf); schweigen: selbst ausgelöste Sprünge
  // Stelle auf der Seite: Scrollhöhe und aufgeklappte Teile, damit „Zurück“ dort landet, wo man war
  const stelle = () => ({ y: window.scrollY, auf: [...document.querySelectorAll('#view details')].map((d, i) => [d.dataset.k || String(i), d.open]) });
  function zurStelle(s) { if (!s || !s.auf) return; const m = new Map(s.auf); document.querySelectorAll('#view details').forEach((d, i) => { const k = d.dataset.k || String(i); if (m.has(k)) d.open = m.get(k); }); window.scrollTo(0, s.y || 0); }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  function oeffne(t) { weg.push(Object.assign({ tab, tool }, stelle())); tab = t === 'warn' || t === 'mutterschutz' ? tab : t.startsWith('m-') ? 'mehr' : t.startsWith('u-') ? 'ueben' : 'tools'; tool = t; history.pushState({ tool: t }, ''); render(); }
  function zuReiter(t) { if (weg.length) { schweigen++; history.go(-weg.length); weg = []; } tab = t; tool = null; render(); }

  /* ---------- Speichern / Verschlüsseln (wie Zyklus-App) ---------- */
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const hasCrypto = !!(window.crypto && crypto.subtle);
  async function deriveKey(pin, salt) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function encrypt(obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cryptoKey, new TextEncoder().encode(JSON.stringify(obj)));
    return JSON.stringify({ salt: b64(cryptoSalt), iv: b64(iv), ct: b64(new Uint8Array(ct)) });
  }
  async function decrypt(raw, pin) {
    const o = JSON.parse(raw), salt = unb64(o.salt), key = await deriveKey(pin, salt);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, key, unb64(o.ct));
    cryptoKey = key; cryptoSalt = salt;
    return JSON.parse(new TextDecoder().decode(pt));
  }
  let saveChain = Promise.resolve();
  /* Merkt den Stand der geteilten Daten, damit save() nur wirklich Geändertes stempelt. */
  let stand = {};
  const merken = () => { stand = L.flach(state); };
  const papa = () => state.settings.rolle === 'papa';
  // Mit dem anderen Handy verbunden (Datei-Abgleich schon mal geladen oder Live-Abgleich aktiv)
  const geteilt = () => !!(state.abgleich || (SY && SY.code()));
  function save(still) {
    const jetzt = L.flach(state); L.stempeln(state.zeit, stand, jetzt, Date.now()); stand = jetzt;
    if (!still && SY) SY.geaendert();
    saveChain = saveChain.then(async () => {
      try {
        if (cryptoKey) { localStorage.setItem(ENC, await encrypt(state)); localStorage.removeItem(PLAIN); }
        else { localStorage.setItem(PLAIN, JSON.stringify(state)); localStorage.removeItem(ENC); }
      } catch (e) { toast('Speichern fehlgeschlagen: ' + e.message); }
    });
    return saveChain;
  }
  function normalize(s) {
    const f = fresh(); s = s && typeof s === 'object' ? s : {};
    const o = Object.assign(f, s); o.settings = Object.assign(fresh().settings, s.settings || {});
    return o;
  }

  /* ---------- Fotos (IndexedDB) ---------- */
  let dbP = null;
  function db() {
    if (!dbP) dbP = new Promise((res, rej) => {
      const r = indexedDB.open('babybauch', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('fotos', { keyPath: 'id' });
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    return dbP;
  }
  // Alles auf diesem Handy löschen: Einträge, Familien-Code, Fotos
  async function allesLoeschen() {
    if (window.BabyPush) await Promise.race([BabyPush.ausschalten(), new Promise((ok) => setTimeout(ok, 2000))]);
    if (SY) SY.trennen();
    [ENC, PLAIN, 'babybauch_sync_v1', 'babybauch-rolle'].forEach((k) => localStorage.removeItem(k));
    try { if (dbP) (await dbP).close(); } catch (e) { /* war nicht offen */ }
    await new Promise((ok) => { try { const r = indexedDB.deleteDatabase('babybauch'); r.onsuccess = r.onerror = r.onblocked = ok; } catch (e) { ok(); } setTimeout(ok, 2000); });
    location.reload();
  }
  async function fotoOp(mode, fn) {
    const d = await db();
    return new Promise((res, rej) => { const tx = d.transaction('fotos', mode); const r = fn(tx.objectStore('fotos')); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); });
  }
  const fotosAlle = () => fotoOp('readonly', (s) => s.getAll());
  const fotoPut = (f) => fotoOp('readwrite', (s) => s.put(f));
  const fotoDel = (id) => fotoOp('readwrite', (s) => s.delete(id));
  function bildVerkleinern(file) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const max = 1200, k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        res(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = rej; img.src = url;
    });
  }

  /* ---------- Hilfen ---------- */
  function fmt(s, opt) {
    if (!s) return '–';
    const d = new Date(L.toNum(s) * 86400000), day = d.getUTCDate(), mo = d.getUTCMonth();
    if (opt === 'kurz') return `${day}. ${MONATE[mo].slice(0, 3)}.`;
    if (opt === 'jahr') return `${day}. ${MONATE[mo]} ${d.getUTCFullYear()}`;
    return `${WT[d.getUTCDay()]}, ${day}. ${MONATE[mo]}`;
  }
  const rel = (n) => (n === 0 ? 'heute' : n === 1 ? 'morgen' : n === -1 ? 'gestern' : n > 0 ? `in ${n} Tagen` : `vor ${-n} Tagen`);
  const zahl = (x, k) => (x == null ? '–' : Number(x).toLocaleString('de-AT', { maximumFractionDigits: k == null ? 1 : k }));
  const uhr = (ms) => new Date(ms).toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit' });
  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 2600); }
  function download(name, text, mime) {
    const blob = new Blob([text], { type: mime }), file = new File([blob], name, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|Android/i.test(navigator.userAgent)) { navigator.share({ files: [file], title: name }).catch((e) => { if (e.name !== 'AbortError') speichern(blob, name); }); return; }
    speichern(blob, name);
  }
  function speichern(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const babyName = () => esc(state.settings.baby || 'Baby');
  const st = () => L.status(state.settings.et);
  const sswAm = (d) => { const x = L.status(state.settings.et, d); return x.weeks < 0 ? 'vor der Schwangerschaft' : 'SSW ' + x.label; };
  function gewichtStr(g) { return g < 1 ? 'unter 1 g' : g < 1000 ? `${zahl(g, 0)} g` : `${zahl(g / 1000, 2)} kg`; }
  function laengeStr(cm) { return cm < 1 ? `${zahl(cm * 10, 0)} mm` : `${zahl(cm)} cm`; }

  /* ---------- Termine & Fristen ---------- */
  function ekpListe() {
    const et = state.settings.et;
    return D.ekp.map((e) => { const f = L.sswFenster(et, e.von, e.bis); const s = state.ekp[e.id] || {}; return Object.assign({}, e, f, { datum: s.datum || null, done: !!s.done }); });
  }
  function fristDatum(f) {
    const et = state.settings.et, geb = state.settings.geboren || et;
    if (f.ssw != null) return L.dateAt(et, f.ssw - 1, 0);
    if (f.off != null) return L.addDays(et, f.off);
    return L.addDays(geb, f.nach);
  }
  function naechste(n) {
    const t = L.todayStr(), out = [];
    ekpListe().filter((e) => !e.done && e.to >= t).forEach((e) => out.push({ d: e.datum || e.from, txt: e.t, sub: e.datum ? fmt(e.datum) : `SSW ${e.von}–${e.bis} · ${fmt(e.from, 'kurz')} – ${fmt(e.to, 'kurz')}`, ekp: true }));
    state.termine.filter((x) => x.datum >= t && !x.done).forEach((x) => out.push({ d: x.datum, txt: x.t, sub: fmt(x.datum) + (x.zeit ? ', ' + x.zeit : '') }));
    D.fristen.filter((f) => !state.fristen[f.id]).forEach((f) => { const d = fristDatum(f); if (d >= L.addDays(t, -14) && d <= L.addDays(t, 60)) out.push({ d, txt: f.t, sub: (d < t ? 'fällig seit ' : '') + fmt(d), frist: true }); });
    return out.sort((a, b) => (a.d < b.d ? -1 : 1)).slice(0, n);
  }

  // Felder für VoiceOver benennen: Überschrift des Feldes, Text der Zeile oder Platzhalter
  function beschriften() {
    document.querySelectorAll('#view input, #view textarea, #view select, #sheet input, #sheet textarea, #sheet select').forEach((e) => {
      if (e.type === 'file' || e.hidden || e.getAttribute('aria-label') || (e.labels && e.labels.length)) return;
      const f = e.closest('.field'), z = e.closest('.row, .supp-k'), t = (f && f.querySelector('.fl')) || (z && z.querySelector('b, span'));
      const name = (t && t.textContent.trim()) || e.placeholder || (e.id === 'praepsel' ? 'Dein Präparat' : ''); if (name) e.setAttribute('aria-label', name);
    });
  }

  /* ---------- Ansichten ---------- */
  // Farbsatz nach Rolle. Die Rolle liegt extra (index.html liest sie vor dem ersten Bild), sonst blitzt der falsche auf.
  function farben() {
    const r = papa() ? 'papa' : 'mama'; document.documentElement.dataset.rolle = r;
    try { localStorage.setItem('babybauch-rolle', r); } catch (e) { /* dann erst beim Zeichnen */ }
    document.querySelectorAll('meta[name=theme-color]').forEach((m) => { m.content = m.dataset[r]; });
  }
  function render() {
    clearInterval(tick); tick = null; farben();
    document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    const v = $('#view');
    if (!state.settings.et) { $('#tabs').hidden = true; v.innerHTML = vOnboarding(); return bindOnboarding(); }
    $('#tabs').hidden = false;
    if (tool) v.innerHTML = vTool(tool);
    else if (tab === 'heute') v.innerHTML = vHeute();
    else if (tab === 'woche') v.innerHTML = vWoche();
    else if (tab === 'wir') v.innerHTML = vWir();
    else if (tab === 'ueben') v.innerHTML = vUeben();
    else if (tab === 'tools') v.innerHTML = vTools();
    else v.innerHTML = vMehr();
    if (tab === 'tools' && tool === 'wehen' && state.wehen.some((w) => !w.e)) tick = setInterval(() => { const el = $('#wlive'); if (el) { const a = state.wehen.find((w) => !w.e); el.textContent = a ? L.fmtDauer((Date.now() - a.s) / 1000) : ''; } }, 500);
    if (tab === 'tools' && tool === 'tritte' && state.trittAktiv) tick = setInterval(() => { const el = $('#tlive'); if (el) el.textContent = L.fmtDauer((Date.now() - state.trittAktiv.s) / 1000); }, 1000);
    if (tool === 'u-los' && lauf) laufZeigen(); else laufEnde();
    if (tab === 'tools' && tool === 'fotos') ladeFotos();
    if (state.babyAktiv && $('#blive')) tick = setInterval(() => { const el = $('#blive'); if (el && state.babyAktiv) el.textContent = L.fmtDauer((Date.now() - state.babyAktiv.s) / 1000); }, 1000);
    if (tab === 'tools' && tool === 'rechner') bindRechner();
    // Nur bei neuer Ansicht nach oben springen, sonst (Abhaken, Eintragen) bleibt man, wo man ist
    const neu = tab + '|' + (tool || ''); if (neu !== ansicht) { ansicht = neu; window.scrollTo(0, 0); }
  }

  // Neu zeichnen, ohne halb Getipptes, gewählte Chips und Aufgeklapptes zu verlieren (Notizfelder mit data-gn/data-fa speichern selbst)
  const CHIPS = ['tb-m', 'tb-s', 'nm-g'];
  function neuMitEntwurf() {
    const feld = [...document.querySelectorAll('#view input[id], #view textarea[id], #view select[id]')].filter((e) => !/^(checkbox|file)$/.test(e.type) && !e.readOnly
      && (e.tagName === 'SELECT' ? true : e.value !== e.defaultValue)).map((e) => [e.id, e.value]).filter(([id]) => id !== 'praepsel');
    const schalter = [...document.querySelectorAll('#view input.switch[id]')].map((e) => [e.id, e.checked, e.defaultChecked]).filter(([, a, b]) => a !== b);
    const chips = CHIPS.filter((id) => document.getElementById(id)).map((id) => [id, [...document.querySelectorAll(`#${id} .on`)].map((x) => x.dataset.v)]);
    const auf = (x, i) => x.dataset.k || i, offen = new Map([...document.querySelectorAll('#view details')].map((x, i) => [auf(x, i), x.open]));
    render();
    chips.forEach(([id, an]) => document.querySelectorAll(`#${id} .chip`).forEach((x) => x.classList.toggle('on', an.includes(x.dataset.v))));
    schalter.forEach(([id, an]) => { const e = document.getElementById(id); if (e) e.checked = an; });
    document.querySelectorAll('#view details').forEach((x, i) => { if (offen.has(auf(x, i))) x.open = offen.get(auf(x, i)); });
    feld.forEach(([id, wert]) => { const e = document.getElementById(id); if (!e) return; e.value = wert; if (e.oninput) e.oninput(); if (e.onchange) e.onchange(); });
  }

  const rolleChips = (id) => `<div class="chips" id="${id}"><button class="chip${papa() ? '' : ' on'}" data-v="mama">Ich bin die Mama</button><button class="chip${papa() ? ' on' : ''}" data-v="papa">Ich bin der Papa</button></div>`;
  const DATEIFELD = '<input type="file" accept=".txt,.json,text/plain,application/json" class="abgleich-in" hidden>';

  function vOnboarding() {
    return `<div class="intro center"><div class="mark">${bild(D.woche(24), 120)}</div><h1 style="margin-bottom:4px">Babybauch</h1>
      <p class="muted">Eure Schwangerschaft Woche für Woche. Ohne Konto, ohne Werbung, alles bleibt auf diesem Handy.</p></div>
      <div class="card"><h2>Wer bist du?</h2>${rolleChips('ob-ro')}</div>
      <div class="card"><h2>Wann kommt das Baby?</h2>
      <div class="chips" id="ob-m">
        <button class="chip on" data-v="et">Ich kenne den Geburtstermin</button>
        <button class="chip" data-v="lmp">Erster Tag der letzten Periode</button>
        <button class="chip" data-v="ssw">Aktuelle SSW</button>
        <button class="chip" data-v="ivf">Kinderwunschbehandlung (Transfer)</button></div>
      <div id="ob-f"></div>
      <div class="field"><span class="fl">Spitzname fürs Baby (optional)</span><input type="text" id="ob-n" placeholder="z. B. Krümel" maxlength="24"></div>
      <div id="ob-r" class="tip card" hidden></div>
      <button class="btn full" id="ob-go">Los geht's</button></div>
      <div class="card"><h2>Das andere Handy hat schon alles?</h2><p class="small">Dann lade die Abgleich-Datei. Termin und gemeinsame Listen kommen mit.</p>
        <label class="btn sec full">${DATEIFELD}${ic('import')} Abgleich-Datei laden</label>
        ${SY && SY.eingerichtet() ? `<button class="btn sec full" data-act="sy-join" style="margin-top:8px">${ic('heart')} Familien-Code eingeben (Live-Abgleich)</button>` : ''}</div>
      <p class="small muted center">Kein Medizinprodukt. Den Termin aus dem Eltern-Kind-Pass kannst du später jederzeit eintragen.</p>`;
  }
  function bindOnboarding() {
    let m = 'et';
    const felder = {
      et: `<div class="field"><span class="fl">Errechneter Geburtstermin</span><input type="date" id="ob-et"></div>`,
      lmp: `<div class="field"><span class="fl">Erster Tag der letzten Periode</span><input type="date" id="ob-lmp" max="${L.todayStr()}"></div>
        <div class="field"><span class="fl">Übliche Zykluslänge (Tage)</span><input type="number" id="ob-cl" value="28" min="20" max="45"></div>`,
      ssw: `<div class="grid2"><div class="field"><span class="fl">Wochen (z. B. 4)</span><input type="number" id="ob-sw" min="0" max="42" inputmode="numeric"></div><div class="field"><span class="fl">+ Tage (0–6)</span><input type="number" id="ob-sd" min="0" max="6" value="0" inputmode="numeric"></div></div><p class="small muted">Steht im Eltern-Kind-Pass oder hat die Ärztin gesagt, z. B. „4+4“.</p>`,
      ivf: `<div class="field"><span class="fl">Tag des Embryotransfers</span><input type="date" id="ob-tr" max="${L.todayStr()}"></div>
        <div class="field"><span class="fl">Embryo-Alter beim Transfer</span><div class="chips" id="ob-ed"><button class="chip" data-v="3">Tag 3</button><button class="chip on" data-v="5">Tag 5 (Blastozyste)</button></div></div>`,
    };
    const calc = () => {
      let et = null;
      if (m === 'et') et = $('#ob-et').value || null;
      if (m === 'lmp' && $('#ob-lmp').value) et = L.etFromLmp($('#ob-lmp').value, Number($('#ob-cl').value) || 28);
      if (m === 'ssw' && $('#ob-sw').value !== '') { const w = Number($('#ob-sw').value), d = Number($('#ob-sd').value) || 0; if (w >= 0 && w <= 42 && d >= 0 && d <= 6) et = L.etFromSsw(w, d); }
      if (m === 'ivf' && $('#ob-tr').value) et = L.etFromTransfer($('#ob-tr').value, Number($('#ob-ed .on').dataset.v));
      const r = $('#ob-r');
      if (et) { const s = L.status(et); r.hidden = false; r.innerHTML = s.valid ? `Geburtstermin <b>${fmt(et, 'jahr')}</b><br>Heute: <b>SSW ${s.label}</b> (${s.ssw}. Woche)` : `<b>Bitte Datum prüfen</b>: daraus ergibt sich keine laufende Schwangerschaft.`; }
      else r.hidden = true;
      return et;
    };
    const showF = () => { $('#ob-f').innerHTML = felder[m]; $('#ob-f').oninput = calc; $('#ob-f').onclick = (e) => { const c = e.target.closest('#ob-ed .chip'); if (c) { document.querySelectorAll('#ob-ed .chip').forEach((x) => x.classList.toggle('on', x === c)); calc(); } }; calc(); };
    $('#ob-m').onclick = (e) => { const c = e.target.closest('.chip'); if (!c) return; m = c.dataset.v; document.querySelectorAll('#ob-m .chip').forEach((x) => x.classList.toggle('on', x === c)); showF(); };
    $('#ob-ro').onclick = (e) => { const c = e.target.closest('.chip'); if (!c) return; state.settings.rolle = c.dataset.v; farben(); document.querySelectorAll('#ob-ro .chip').forEach((x) => x.classList.toggle('on', x === c)); };
    $('#ob-go').onclick = () => {
      const et = calc();
      if (!et || !L.status(et).valid) { toast('Bitte ein gültiges Datum eingeben.'); return; }
      state.settings.et = et; state.settings.baby = $('#ob-n').value.trim(); merken(); save(); tab = 'heute'; render();
    };
    showF();
  }

  /* Fortschritt als Linie mit drei Dritteln (1–12, 13–26, ab 27 Wochen) */
  function linie(tag) {
    const teile = [[0, 91], [91, 189], [189, 280]];
    return `<div class="linie" role="img" aria-label="${Math.round(Math.min(1, Math.max(0, tag / 280)) * 100)} Prozent geschafft">${teile.map(([a, b]) => `<span style="flex:${b - a}"><i style="width:${Math.max(0, Math.min(1, (tag - a) / (b - a))) * 100}%"></i></span>`).join('')}</div>`;
  }
  // Bewusst ruhig und nicht auf „Heute“: ein dauernder roter Hinweis beunruhigt (Wunsch vom 26.12.2026)
  const warnZeile = () => `<button class="warnzeile" data-act="tool" data-v="warn">${ic('phone')}<span>Wann soll ich anrufen?</span><span aria-hidden="true">›</span></button>`;

  function vGeboren() {
    const g = state.settings.geboren, alt = L.diff(g, L.todayStr());
    const w = Math.floor(alt / 7), d = alt % 7;
    return `${papa() ? wunschKarte() : ''}<div class="held"><h1>${babyName()} ist da!</h1>
      <div class="sub">geboren am ${fmt(g, 'jahr')} · ${alt === 0 ? 'heute' : `${w ? w + ' Wo. ' : ''}${d} Tag${d === 1 ? '' : 'e'} alt`}</div></div>
      ${papa() ? '' : wunschKarte()}
      ${babyKnoepfe()}<button class="btn ghost full" style="margin-bottom:12px" data-act="tool" data-v="baby">Protokoll und Tagesübersicht ›</button>
      ${alt <= 56 ? `<div class="card row" data-act="tool" data-v="wochenbett"><div>${ic('home')} <b>Wochenbett: Woche ${w + 1} von etwa 8</b><div class="small muted">${papa() ? 'Warnzeichen bei ihr, und wie es dir geht' : 'Was normal ist, Warnzeichen, Hebammenbesuche'}</div></div><span class="muted">›</span></div>` : ''}
      ${papa() ? fuerSieKarte() + hilftKarte() : ''}
      ${mutterschutzKarte()}
      ${vNaechste()}`;
  }

  /* ---------- Mutterschutz: Karte auf „Heute“ und eigene Seite ---------- */
  const msDaten = () => L.mutterschutz(state.settings.et, state.settings.geboren, state.settings.lang);
  function mutterschutzKarte() {
    const t = L.todayStr(), ms = msDaten(), geb = !!state.settings.geboren, ziel = geb ? ms.ende : ms.start, n = L.diff(t, ziel);
    const lang = fmt(ziel, 'jahr'), tag = Math.abs(n) > 300 ? lang : lang.replace(/ \d{4}$/, ''), wort = papa() ? 'Ihr Mutterschutz' : 'Mutterschutz';
    const [oben, gross] = geb ? [`${wort} bis`, tag] : n > 0 ? [`${wort} ab`, tag] : n === 0 ? [wort, 'beginnt heute'] : [papa() ? 'Sie ist im Mutterschutz seit' : 'Im Mutterschutz seit', tag];
    return `<button class="ms" data-act="tool" data-v="mutterschutz"><span><span class="ms-l">${oben}</span><span class="ms-d">${gross}</span></span>${n > 0 ? `<span class="ms-n"><span class="ms-z">${n}</span><span class="ms-l">${n === 1 ? 'Tag' : 'Tage'} noch</span></span>` : ''}</button>`;
  }
  function vMutterschutz() {
    const ms = msDaten(), geb = state.settings.geboren, zeile = (l, d, sub) => `<div class="row"><div>${l}${sub ? `<div class="small muted">${sub}</div>` : ''}</div><b class="ms-r">${fmt(d, 'jahr')}</b></div>`;
    const fr = D.fristen.filter((f) => ['ag', 'wg'].includes(f.id));
    return kopf(papa() ? 'Ihr Mutterschutz' : 'Mutterschutz') + `<div class="card">
        ${zeile('Beginn', ms.start, '8 Wochen vor dem Termin')}
        ${zeile('Errechneter Termin', state.settings.et)}
        ${geb ? zeile('Geburt', geb) : ''}
        ${zeile(geb ? 'Ende' : 'Voraussichtliches Ende', ms.ende, geb ? '' : 'richtet sich nach der tatsächlichen Geburt')}</div>
      <p class="small muted">${state.settings.lang ? 'Nach der Geburt 12 Wochen (Früh-, Mehrlings- oder Kaiserschnittgeburt).' : 'Nach der Geburt 8 Wochen. Bei Früh-, Mehrlings- oder Kaiserschnittgeburt 12 Wochen: umstellen unter Mehr, Schwangerschaft und Geburt.'}</p>
      <h3>Zu erledigen</h3><div class="card">${fr.map(fristZeile).join('')}</div>
      <p class="small muted">Angaben laut oesterreich.gv.at, Stand Dezember 2026. Fristen im Einzelfall bei Krankenkasse oder Arbeiterkammer prüfen.</p>`;
  }

  function vNaechste(anzahl = 4, ab = 0) {
    const n = naechste(anzahl + ab).slice(ab);
    if (!n.length) return '';
    return `<h3>Als Nächstes</h3><div class="card">${n.map((x) => `<div class="row" data-act="goto" data-v="termine"><div><b>${esc(x.txt)}</b><div class="small muted">${x.sub}</div></div><span class="muted">›</span></div>`).join('')}</div>`;
  }

  const papaKarte = (titel, text) => `<div class="card"><h2>${titel}</h2><p>${esc(text)}</p></div>`;
  const fristWann = (f, d) => `${f.nach != null && !state.settings.geboren ? 'nach der Geburt, ' : ''}${f.richtwert ? 'am besten bis' : f.nach != null && !state.settings.geboren ? 'ca.' : 'bis'} ${fmt(d, 'kurz')}`;

  function fuerSieKarte() {
    const t = L.todayStr(), geb = state.settings.geboren, f = state.fuerSie && state.fuerSie.d === t ? state.fuerSie : { d: t, n: 0, ok: false };
    let liste;
    if (geb) { if (L.diff(geb, t) > 56) return ''; liste = PA.fuerSie.wb; } else { const w = st().weeks; liste = w < 13 ? PA.fuerSie.p1 : w < 27 ? PA.fuerSie.p2 : PA.fuerSie.p3; }
    const tag = Math.floor(Date.parse(t) / 864e5), idee = liste[(tag + f.n) % liste.length];
    return `<div class="card fuer-sie${f.ok ? ' ok' : ''}"><div class="kpi-l">${ic('heart')} Heute für sie</div><p>${esc(idee)}</p><div class="row-btns">${f.ok ? `<span class="small">${ic('check')} Erledigt, stark!</span>` : `<button class="btn sm" data-act="fsok">${ic('check')} Erledigt</button><button class="btn sm sec" data-act="fsneu">Andere Idee</button>`}</div></div>`;
  }
  function hilftKarte(ohneKnopf) {
    const t = ((state.planNotiz || {}).mhilft || '').trim();
    if (papa()) return `<div class="card hilft"><div class="kpi-l">${ic('heart')} Was ihr gerade hilft</div>${t ? `<p>${esc(t)}</p>` : '<p class="small muted">Noch nichts eingetragen. Sie kann es in ihrer App im Reiter Wir schreiben, du siehst es nach dem Abgleich.</p>'}</div>`;
    return `<div class="card hilft"><div class="kpi-l">${ic('heart')} Sag's dem Papa: Was dir gerade hilft</div><textarea data-gn="mhilft" rows="2" maxlength="1000" placeholder="z. B. Fußmassage am Abend">${esc(t)}</textarea>${SY && SY.code() ? '<p class="small muted">Dein Partner sieht das in ein paar Sekunden.</p>' : geteilt() ? '<p class="small muted">Dein Partner sieht das nach dem nächsten Abgleich.</p>' : ohneKnopf ? '' : '<p class="small muted">Damit er es sieht: den Live-Abgleich einschalten.</p><button class="btn sm sec" data-act="tool" data-v="m-abgleich">Zum Live-Abgleich</button>'}</div>`;
  }
  /* ---------- „Ich brauch was“: ein Wunsch an den Papa ----------
     Liegt in planNotiz (Schlüssel gn|wunsch, gn|wunschok), damit auch ältere Versionen ihn beim Abgleich durchlassen.
     wunsch = „Zeitpunkt Text“, wunschok = Zeitpunkt des Wunsches, zu dem „Mach ich“ gehört. */
  const WUENSCHE = ['Massage', 'Was zu essen', 'Was zu trinken', 'Ruhe', 'Eine Umarmung', 'Hilfe im Haushalt', 'Ruf mich an', 'Komm bitte heim'];
  function wunsch() {
    const n = state.planNotiz || {}, m = /^(\d{13}) ([\s\S]+)$/.exec(n.wunsch || '');
    return m ? { s: +m[1], t: m[2], ok: n.wunschok === m[1] } : null;
  }
  function wunschWeg() { if (state.planNotiz) { delete state.planNotiz.wunsch; delete state.planNotiz.wunschok; } }
  function wunschKarte() {
    const x = wunsch(), live = !!(SY && SY.code());
    if (!x) return papa() ? '' : `<button class="btn full los" data-act="wneu">${ic('heart')} Ich brauch was</button>`;
    const tag = L.todayStr(new Date(x.s)), wann = `${tag === L.todayStr() ? 'heute' : fmt(tag, 'kurz')}, ${uhr(x.s)}`;
    if (papa()) return `<div class="wunsch${x.ok ? ' ok' : ''}"><div class="wunsch-l">${x.ok ? 'Du hast zugesagt' : 'Sie braucht was'} · ${wann}</div><p>${esc(x.t)}</p><button class="btn full" data-act="${x.ok ? 'wfertig' : 'wok'}">${ic('check')} ${x.ok ? 'Erledigt' : 'Mach ich'}</button></div>${PU() && BabyPush.kann() && !BabyPush.an() ? '<button class="btn sec full" data-act="pu-an" style="margin-bottom:16px">Künftig benachrichtigen</button>' : ''}`;
    return `<div class="wunsch ok"><div class="wunsch-l">${x.ok ? `${ic('check')} Papa hat gesagt: Mach ich` : `Dein Wunsch · ${wann}`}</div><p>${esc(x.t)}</p>
      ${x.ok ? '' : `<div class="small muted">${live ? 'Er sieht es, sobald er die App öffnet.' : geteilt() ? 'Er sieht es nach dem nächsten Abgleich.' : 'Kommt erst an, wenn eure Handys verbunden sind.'}</div>`}
      <div class="quick">${x.ok || live || geteilt() ? '' : '<button class="btn sec" data-act="tool" data-v="m-abgleich">Verbinden</button>'}<button class="btn sec" data-act="wfertig">Erledigt</button>${x.ok || live || geteilt() ? '<button class="btn sec" data-act="wneu">Was anderes</button>' : ''}</div></div>`;
  }
  /* Benachrichtigung am Papa-Handy (push.js). gn|push = Anmeldung des Papa-Handys, damit ihr Handy ihn erreicht. */
  const PU = () => (window.BabyPush && BabyPush.eingerichtet() && SY && SY.code() ? BabyPush : null);
  function pushMerken(p) { state.planNotiz = Object.assign({}, state.planNotiz, { push: p }); save(); }
  function pushAus() { if (state.planNotiz) delete state.planNotiz.push; return window.BabyPush ? BabyPush.ausschalten() : Promise.resolve(); }
  async function pushFrisch() {
    if (!PU() || !papa() || !$('#lock').hidden) return;
    try { const p = await BabyPush.auffrischen((state.planNotiz || {}).push); if (p && p !== (state.planNotiz || {}).push) pushMerken(p); } catch (e) { /* nächster Start versucht es wieder */ }
  }
  async function wunschMelden(t) {
    const p = (state.planNotiz || {}).push; if (!PU() || !p) return;
    const r = await BabyPush.senden(p, t);
    if (r === 'weg' && (state.planNotiz || {}).push === p) { delete state.planNotiz.push; save(); }
    toast(r === 'ok' ? 'Geschickt, sein Handy wird benachrichtigt' : 'Geschickt, aber ohne Benachrichtigung. Wenn es eilt, ruf an.');
  }
  function pushKarte() {
    if (!PU() || !papa()) return '';
    const an = BabyPush.an() && window.Notification && Notification.permission === 'granted';
    return `<h3>Benachrichtigung</h3><div class="card">${!BabyPush.kann() ? '<p class="small" style="margin:0">Dieser Browser kann hier keine Benachrichtigungen. Am iPhone: Babybauch über „Teilen“ zum Home-Bildschirm legen und von dort öffnen (ab iOS 16.4).</p>'
      : `<p class="small">${an ? `${ic('check')} Eingeschaltet. Schickt sie dir einen Wunsch, meldet sich dieses Handy.` : 'Dein Handy meldet sich, sobald sie dir einen Wunsch schickt, auch wenn die App zu ist.'}</p>
        <button class="btn ${an ? 'ghost' : 'sec'} full" data-act="${an ? 'pu-aus' : 'pu-an'}">${an ? 'Ausschalten' : 'Benachrichtigung einschalten'}</button>`}</div>`;
  }
  function wunschSheet() {
    sheet('Ich brauch was', `<div class="chips" id="w-ideen">${WUENSCHE.map((x) => `<button class="chip" data-v="${x}">${x}</button>`).join('')}</div>
      <div class="field"><span class="fl">Oder selbst schreiben</span><input type="text" id="w-t" maxlength="200" enterkeyhint="send" placeholder="z. B. Salzstangerl mitnehmen"></div>
      <button class="btn full" id="w-ok">Schicken</button>
      <p class="small muted" style="margin-top:12px">${PU() && (state.planNotiz || {}).push ? 'Sein Handy bekommt eine Benachrichtigung. Sie kann sich verspäten.' : 'Dein Partner bekommt keine Benachrichtigung, er sieht es beim Öffnen der App.'} Wenn es eilt oder bei Warnzeichen: gleich anrufen.</p>`);
    const los = (t) => { if (!t) { $('#w-t').focus(); return; } wunschWeg(); state.planNotiz = Object.assign({}, state.planNotiz, { wunsch: `${Date.now()} ${t}` }); save(); closeSheet(); neuMitEntwurf(); toast(SY && SY.code() ? 'Geschickt' : 'Gespeichert, geht beim Abgleich mit'); wunschMelden(t); };
    $('#w-ideen').onclick = (e) => { const x = e.target.closest('.chip'); if (x) los(x.dataset.v); };
    $('#w-ok').onclick = () => los($('#w-t').value.trim());
    $('#w-t').onkeydown = (e) => { if (e.key === 'Enter') $('#w-ok').click(); };
  }

  /* ---------- Startseite: Zeichnung, nächster Termin, eine Sache für heute ---------- */
  const papaOffen = () => PA.aufgaben.filter((y) => !(state.haken.paufg || {})[y.id] && (y.ab == null || y.ab <= st().weeks)).length;
  const eins = (act, v, label, gross, klein) => `<button class="eins" data-act="${act}" data-v="${v}"><span><span class="kpi-l">${label}</span><b>${gross}</b>${klein ? `<span class="small muted">${klein}</span>` : ''}</span><span class="muted" aria-hidden="true">›</span></button>`;
  function einsTermin() {
    const n = naechste(1)[0];
    return n ? eins('goto', 'termine', 'Nächster Termin', esc(n.txt), n.sub) : eins('goto', 'termine', 'Nächster Termin', 'Nichts geplant', 'Termin eintragen');
  }
  // Eine Sache für heute: zuerst Überfälliges, dann Nährstoffe, dann die nächste Aufgabe
  function einsHeute() {
    const t = L.todayStr(), m = meineAufgaben(), dran = m.find((x) => x.bis && x.bis <= t), rest = m.length > 1 ? `${m.length} Aufgaben offen` : '';
    if (dran) return eins('goto', 'wir', 'Heute dran', esc(dran.t), [dran.bis < t ? `überfällig seit ${fmt(dran.bis, 'kurz')}` : 'bis heute', rest].filter(Boolean).join(' · '));
    const ms = meineSupps().taeglich, ok = einnahmeHeute(), offen = ms.filter((x) => !ok[x.id]);
    if (offen.length) return eins('tool', 'essen', 'Heute dran', offen.length === 1 ? esc(offen[0].t) + ' nehmen' : 'Nährstoffe nehmen', `${ms.length - offen.length} von ${ms.length} genommen`);
    if (m.length) return eins('goto', 'wir', 'Aufgaben', esc(m[0].t), [m[0].bis ? 'bis ' + fmt(m[0].bis, 'kurz') : '', rest].filter(Boolean).join(' · '));
    return eins('goto', 'wir', 'Aufgaben', 'Keine offen', ms.length ? 'Nährstoffe für heute genommen' : '');
  }
  function held() {
    const s = st(), w = s.weeks >= 4 ? D.woche(s.weeks) : null, tri = ['erstes', 'zweites', 'drittes'][s.tri - 1];
    const leftTxt = s.left > 0 ? `noch ${s.left} ${s.left === 1 ? 'Tag' : 'Tage'}` : s.left === 0 ? 'Heute ist der Termin!' : `${-s.left} ${s.left === -1 ? 'Tag' : 'Tage'} über dem Termin`;
    const zeile = `${linie(s.day)}<div class="small muted">${tri} Drittel · Termin ${fmt(state.settings.et, 'jahr').replace(/ (\d{4})$/, '')}</div>`;
    const bildKnopf = (px) => (w ? `<button class="held-bild" data-act="goto" data-v="woche" aria-label="Diese Woche ansehen">${bild(w, px)}</button>` : '');
    const zahlen = `<div class="held-ssw">SSW ${s.label}</div><div class="held-rest">${leftTxt}</div>`;
    if (papa() && w) return `<div class="held kompakt"><div class="held-kopf">${bildKnopf(92)}<div>${zahlen}</div></div>
      ${zeile}<p class="held-txt small">${babyName()} ist so groß wie: <b>${esc(w.vgl)}</b> <span class="muted">ca. ${laengeStr(w.cm)} · ${gewichtStr(w.g)}</span></p></div>`;
    return `<div class="held">${bildKnopf(125)}
      ${zahlen}
      ${zeile}
      ${w ? `<p class="held-txt">${babyName()} ist so groß wie: <b>${esc(w.vgl)}</b><br><span class="small muted">ca. ${laengeStr(w.cm)} · ${gewichtStr(w.g)}</span></p>` : `<p class="held-txt">${esc(D.fruehe.baby)}<br><span class="small">${esc(D.fruehe.tipp)}</span></p>`}</div>`;
  }

  function vHeute() {
    if (state.settings.geboren) return vGeboren();
    const s = st(), tb = state.tagebuch[L.todayStr()];
    if (papa()) {
      const n = papaOffen(), hilft = ((state.planNotiz || {}).mhilft || '').trim(), m = meineAufgaben().length;
      return `${wunschKarte()}${held()}
        ${mutterschutzKarte()}
        ${s.weeks >= 36 ? `<button class="btn full los" data-act="tool" data-v="einsatz">${ic('car')} Es geht los</button>` : ''}
        ${fuerSieKarte()}
        ${hilft ? `<div class="eins fest"><span><span class="kpi-l">Was ihr gerade hilft</span><b>${esc(hilft)}</b></span></div>` : ''}
        <div class="quick eng"><button class="btn sec" data-act="tool" data-v="paufg">${ic('list')} Papa-Aufgaben${n ? ` (${n})` : ''}</button>
          <button class="btn sec" data-act="goto" data-v="wir">${ic('check')} Aufgaben${m ? ` (${m})` : ''}</button></div>
        ${einsTermin()}`;
    }
    return `${held()}
      ${mutterschutzKarte()}
      ${wunschKarte()}
      ${einsTermin()}
      ${einsHeute()}
      <div class="quick">
        <button class="btn sec" data-act="tool" data-v="tagebuch">${tb ? ic('check') + ' Tagebuch heute' : ic('pen') + ' Wie geht\'s dir?'}</button>
        <button class="btn sec" data-act="tool" data-v="${s.weeks >= 36 ? 'wehen' : s.weeks >= 20 ? 'tritte' : 'fragen'}">${s.weeks >= 36 ? ic('timer') + ' Wehen-Timer' : s.weeks >= 20 ? ic('feet') + ' Tritte zählen' : ic('ask') + ' Arzt-Fragen'}</button></div>`;
  }

  /* ---------- Wann anrufen (Warnzeichen): eigene Seite, erreichbar über Mehr, Tritte, Wehen-Timer und Arzttermin ---------- */
  function vWarn() {
    const k = kreisssaal(), W2 = PA.wochenbett, geb = !!state.settings.geboren;
    return kopf('Wann anrufen?') + `<p><b>Sofort Ärztin oder Kreißsaal anrufen.</b></p>
      <div class="notruf">${k ? `<a class="btn p full" href="${telHref(k.tel)}">${ic('phone')} Kreißsaal anrufen</a>` : ''}
        <div class="grid2"><a class="btn p" href="tel:144">${ic('phone')} Notruf 144</a><a class="btn rand" href="tel:1450">${ic('phone')} 1450</a></div>
        ${k ? '' : `<button class="btn sec full" data-act="tool" data-v="nummern">${ic('phone')} Kreißsaal-Nummer eintragen</button>`}
        <p class="small muted">144 ist die Rettung. 1450 ist die Gesundheitsberatung, rund um die Uhr.</p></div>
      ${geb ? `<h3>Sofort Hilfe holen, wenn sie …</h3><ul>${W2.warnSie.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${quellen(W2.warnSieQ)}<button class="btn sec full" data-act="tool" data-v="wochenbett">Mehr zum Wochenbett</button>`
        : `<div class="card">${D.warnzeichen.map(([, t, sub]) => `<div class="row warn"><span class="wdot"></span><div><b>${t}</b>${sub ? `<div class="small muted">${sub}</div>` : ''}</div></div>`).join('')}</div>`}`;
  }

  /* ---------- Reiter „Wir“: alles, was ihr gemeinsam macht (geteilt über den Abgleich) ---------- */
  const ZWEISAM = ['Babymoon oder ein Wochenende zu zweit', 'Babybauch-Fotoshooting', 'Noch einmal ins Kino oder auf ein Konzert', 'Schick essen gehen', 'Einen Brief an das Baby schreiben', 'Geburtsvorbereitungskurs zusammen besuchen', 'Kinderwagen gemeinsam ausprobieren', 'Route zum Spital einmal probefahren', 'Kinderzimmer gemeinsam einrichten', 'Ausschlafen und Frühstück im Bett', 'Freunde noch einmal groß einladen', 'Kliniktasche zusammen packen'];
  const MOMENT_IDEEN = ['Positiver Test', 'Erster Ultraschall', 'Herzschlag gesehen', 'Familie erzählt', 'Erste Tritte gespürt', 'Geschlecht erfahren', 'Name gefunden', 'Kinderwagen gekauft'];
  const WER = { mama: 'Mama', papa: 'Papa', beide: 'Beide' };
  const ich = () => (papa() ? 'papa' : 'mama');
  const nachBis = (a, b) => ((a.bis || '9') < (b.bis || '9') ? -1 : 1);
  const meineAufgaben = () => (state.aufgaben || []).filter((x) => !x.done && (x.wer === ich() || x.wer === 'beide')).sort(nachBis);
  function vWir() {
    const t = L.todayStr(), live = SY && SY.code();
    const alle = state.aufgaben || [], offen = alle.filter((x) => !x.done).sort(nachBis), erledigt = alle.filter((x) => x.done);
    const aufgabe = (x) => `<div class="row check"><input type="checkbox" data-act="adone" data-id="${x.id}" ${x.done ? 'checked' : ''}><div style="flex:1;min-width:0"><span class="${x.done ? 'done' : ''}">${esc(x.t)}</span>
      <div class="small muted"><span class="badge${x.wer === ich() ? '' : x.wer === 'beide' ? ' ok' : ' p'}">${WER[x.wer] || 'Beide'}</span>${x.bis ? ` · ${!x.done && x.bis < t ? '<span class="badge w">überfällig</span> ' : ''}bis ${fmt(x.bis, 'kurz')}` : ''}</div></div>
      <button class="x-sm" data-act="adel" data-id="${x.id}" aria-label="löschen">${ic('close', 'i sm')}</button></div>`;
    const h = state.haken.zweisam || {}, eig = state.eigeneItems.zweisam || [], zs = ZWEISAM.concat(eig), zn = zs.filter((x) => h[x]).length;
    const zitem = (x, own) => `<div class="row check"><input type="checkbox" data-act="haken" data-l="zweisam" data-v="${esc(x)}" ${h[x] ? 'checked' : ''}><span class="${h[x] ? 'done' : ''}">${esc(x)}</span>${own ? `<button class="x-sm" data-act="itemdel" data-l="zweisam" data-v="${esc(x)}" aria-label="löschen">${ic('close', 'i sm')}</button>` : ''}</div>`;
    const mom = (state.momente || []).slice().sort((a, b) => (a.d < b.d ? 1 : -1));
    const zeile = (v, icn, titel, sub) => `<div class="row" data-act="tool" data-v="${v}"><div>${ic(icn)} <b>${titel}</b><div class="small muted">${sub}</div></div><span class="muted">›</span></div>`;
    const ssw = (d) => { const x = L.status(state.settings.et, d); return x.valid ? ' · SSW ' + x.label : ''; };
    const zOffen = zs.filter((x) => !h[x]);
    const titel = (x, act, label) => `<div class="titel"><h3>${x}</h3><button class="plus" data-act="${act}" aria-label="${label}">+</button></div>`;
    const moment = (m) => `<div class="row"><div><b>${esc(m.t)}</b><div class="small muted">${fmt(m.d, 'jahr')}${ssw(m.d)}</div></div><button class="x-sm" data-act="model" data-id="${m.id}" aria-label="löschen">${ic('close', 'i sm')}</button></div>`;
    return `<h1>Wir</h1>
      ${live ? `<p class="small muted">${ic('lock')} Live verbunden: Was ihr hier eintragt, sieht ${papa() ? 'sie' : 'dein Partner'} nach ein paar Sekunden.</p>`
        : `<div class="card tip"><b>Noch nicht verbunden.</b> Damit ihr beide dasselbe seht, den Live-Abgleich einschalten.<button class="btn sec full" data-act="tool" data-v="m-abgleich" style="margin-top:10px">Zum Live-Abgleich</button></div>`}
      ${hilftKarte(!live)}
      ${titel('Unsere Aufgaben', 'aneu', 'Neue Aufgabe')}<div class="card">
        ${papa() ? zeile('paufg', 'list', 'Papa-Aufgaben', papaOffen() ? papaOffen() + ' jetzt dran' : 'nichts dran') : ''}
        ${offen.length ? offen.map(aufgabe).join('') : '<p class="small muted" style="margin:0">Nichts offen. Mit + eine Aufgabe eintragen.</p>'}
        ${erledigt.length ? `<details data-k="erledigt" style="margin-top:10px"><summary class="small muted">${erledigt.length} erledigt</summary>${erledigt.map(aufgabe).join('')}</details>` : ''}</div>
      <h3>Vor dem Baby noch gemeinsam</h3><div class="card"><div class="kpi-l">${zn} von ${zs.length} gemacht</div><div class="bar"><i style="width:${zs.length ? (zn / zs.length) * 100 : 0}%"></i></div>
        ${zOffen.slice(0, 4).map((x) => zitem(x, eig.includes(x))).join('')}
        <details data-k="zweisam"><summary class="small muted">Alle zeigen und eigene Idee eintragen</summary>${zOffen.slice(4).concat(zs.filter((x) => h[x])).map((x) => zitem(x, eig.includes(x))).join('')}
        <div class="grid2" style="grid-template-columns:1fr auto;margin-top:8px"><input type="text" id="itemneu" maxlength="200" placeholder="Eigene Idee"><button class="btn" data-act="itemadd" aria-label="Hinzufügen" data-l="zweisam">+</button></div></details></div>
      ${titel('Unsere Momente', 'moneu', 'Neuer Moment')}<div class="card">
        ${mom.length ? mom.slice(0, 3).map(moment).join('') : '<p class="small muted" style="margin:0">Haltet besondere Momente mit Datum fest, ihr seht sie beide.</p>'}
        ${mom.length > 3 ? `<details data-k="momente"><summary class="small muted">${mom.length - 3} ältere</summary>${mom.slice(3).map(moment).join('')}</details>` : ''}</div>
      <button class="btn sec full" data-act="goto" data-v="tools" style="margin-top:16px">${ic('tools')} Termine, Namen und Listen unter Werkzeuge</button>`;
  }

  function vWoche() {
    const s = st(), cur = Math.max(4, Math.min(42, s.weeks));
    const k = wocheSel || cur, w = D.woche(k);
    const von = L.dateAt(state.settings.et, k, 0), bis = L.addDays(von, 6);
    return `<div class="woche"><h1>Woche für Woche</h1>
      <div class="calnav"><button data-act="wo" data-v="-1" aria-label="Woche zurück">‹</button><div class="m center">SSW ${k}+0 bis ${k}+6<div class="small muted" style="font-weight:400">${k === cur ? 'diese Woche' : `${k + 1}. Woche`} · ${fmt(von, 'kurz')} – ${fmt(bis, 'kurz')}</div></div><button data-act="wo" data-v="1" aria-label="Woche vor">›</button></div>
      <div class="size"><div class="fruit">${bild(w, 80)}</div><div><div class="kpi-l">so groß wie</div><div class="kpi">${esc(w.vgl)}</div><div class="small muted">ca. ${laengeStr(w.cm)} · ${gewichtStr(w.g)}</div></div></div>
      ${papa() ? `${papaKarte('Für dich', w.partner)}
      <div class="card"><h2>Bei ihr</h2><p>${esc(w.mama)}</p></div>
      <div class="card"><h2>${babyName()}</h2><p>${esc(w.baby)}</p></div>
      <div class="card tip"><h2>Tipp für sie</h2><p>${esc(w.tipp)}</p></div>` : `<div class="card"><h2>${babyName()}</h2><p>${esc(w.baby)}</p></div>
      <div class="card"><h2>Mama</h2><p>${esc(w.mama)}</p></div>
      <div class="card tip"><h2>Tipp der Woche</h2><p>${esc(w.tipp)}</p></div>
      <div class="card"><h2>Für den Partner</h2><p>${esc(w.partner)}</p></div>`}
      ${k !== cur ? `<button class="btn ghost full" data-act="wo" data-v="0">Zur aktuellen Woche</button>` : ''}
      <h3>Alle Wochen (SSW)</h3><div class="weeks">${Object.keys(D.wochen).map((n) => `<button class="wk${+n === k ? ' on' : ''}${+n === cur ? ' cur' : ''}" data-act="wo" data-set="${n}" aria-label="SSW ${n}+0 bis ${n}+6"${+n === k ? ' aria-current="true"' : ''}>${n}</button>`).join('')}</div></div>`;
  }

  const TOOLS = [
    ['frag', 'chat', 'Frag nach', 'Antworten mit Quellen'],
    ['nummern', 'phone', 'Wichtige Nummern', 'Kreißsaal, Hebamme, Ärztin'],
    ['einsatz', 'car', 'Es geht los', 'Anruf, Route, Checkliste'],
    ['paufg', 'list', 'Papa-Aufgaben', 'Was vor der Geburt zu tun ist'],
    ['wochenbett', 'home', 'Wochenbett', 'Die ersten 6 Wochen'],
    ['baby', 'heart', 'Baby-Tracker', 'Stillen, Fläschchen, Windeln, Schlaf'],
    ['essen', 'leaf', 'Essen & Nährstoffe', 'Was der Körper wann braucht'],
    ['plan', 'pen', 'Geburtsplan', 'Wünsche für die Klinik'],
    ['termine', 'cal', 'Termine & Fristen', 'Eltern-Kind-Pass, Behördenwege'],
    ['tritte', 'feet', 'Tritte zählen', 'Bis 10 Bewegungen'],
    ['wehen', 'timer', 'Wehen-Timer', 'Dauer und Abstand'],
    ['gewicht', 'scale', 'Gewicht', 'Kurve mit Empfehlung'],
    ['tagebuch', 'book', 'Tagebuch', 'Beschwerden, Stimmung'],
    ['fotos', 'camera', 'Bauchfotos', 'Woche für Woche'],
    ['namen', 'tag', 'Namensliste', 'Gemeinsam bewerten'],
    ['tasche', 'bag', 'Kliniktasche', 'Checkliste'],
    ['erst', 'shirt', 'Erstausstattung', 'Checkliste'],
    ['fragen', 'ask', 'Arzttermin', 'Fragen, Antworten, Beschwerden'],
    ['rechner', 'cal', 'Datumsrechner', 'SSW an einem Tag'],
  ];
  const GRUPPEN = {
    alltag: ['Alltag', ['frag', 'fragen', 'termine', 'essen', 'tritte', 'tagebuch', 'gewicht', 'fotos', 'rechner']],
    geburt: ['Vorbereiten und Geburt', ['einsatz', 'nummern', 'wehen', 'tasche', 'plan', 'paufg', 'erst', 'namen']],
    danach: ['Wenn das Baby da ist', ['baby', 'wochenbett']],
  };
  // Die drei, die in dieser Phase zählen
  function wichtig() {
    if (state.settings.geboren) return ['baby', 'wochenbett', 'termine'];
    const w = st().weeks, p = papa();
    if (w >= 36) return ['einsatz', 'wehen', 'tasche'];
    if (w >= 28) return [p ? 'paufg' : 'tritte', 'tasche', 'plan'];
    if (w >= 20) return [p ? 'paufg' : 'tritte', 'termine', p ? 'namen' : 'essen'];
    return ['termine', p ? 'paufg' : 'essen', 'fragen'];
  }
  // Kurzer Stand je Werkzeug, sonst die Beschreibung
  function stand2(id) {
    const n = (x, eins2, viele) => (x === 1 ? '1 ' + eins2 : x + ' ' + viele);
    if (D.listen[id]) { const h = state.haken[id] || {}, x = Object.values(D.listen[id].gruppen).flat().concat(state.eigeneItems[id] || []); return `${x.filter((y) => h[y]).length} von ${x.length}`; }
    if (id === 'termine') { const x = naechste(1)[0]; return x ? esc(x.txt) + ' · ' + x.sub : ''; }
    if (id === 'fragen') { const x = state.fragen.filter((f) => !f.done).length; return x ? n(x, 'Frage offen', 'Fragen offen') : ''; }
    if (id === 'nummern') return (state.kontakte || []).length ? (state.kontakte || []).length + ' gespeichert' : '';
    if (id === 'namen') return state.namen.length ? n(state.namen.length, 'Name', 'Namen') : '';
    if (id === 'plan') { const x = Object.values(state.plan || {}).filter(Boolean).length; return x ? n(x, 'Wunsch', 'Wünsche') : ''; }
    if (id === 'paufg') { const x = papaOffen(); return x ? x + ' jetzt dran' : 'nichts dran'; }
    if (id === 'essen' && !papa() && !state.settings.geboren) { const x = meineSupps().taeglich, ok = einnahmeHeute(); return x.length ? `heute ${x.filter((y) => ok[y.id]).length} von ${x.length} genommen` : ''; }
    if (id === 'tagebuch') return state.tagebuch[L.todayStr()] ? 'heute eingetragen' : '';
    if (id === 'gewicht' && state.gewicht.length) { const x = state.gewicht.slice().sort((a, b) => (a.d < b.d ? 1 : -1))[0]; return `${zahl(x.kg)} kg am ${fmt(x.d, 'kurz')}`; }
    return '';
  }
  /* ---------- Reiter „Übungen“: Yoga, Hüfte, Rücken, Beckenboden (Daten und Figuren: uebungen.js) ----------
     state.uebung bleibt auf diesem Handy: ok = Vorab-Fragen gelesen, becken = Schmerzen an Schambein/Becken, stufe = Beckenboden 1|2, ton. */
  const UE = window.Uebungen, ueb = () => (state.uebung = state.uebung || { ton: true });
  const uQ = (ids) => quellen([...new Set(ids)].map((q) => UE.Q[q]));
  const uListe = (xs) => `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const uFach = (k, titel, html, auf, sub) => `<details class="fach" data-k="${k}"${auf ? ' open' : ''}><summary><span><b>${titel}</b>${sub ? `<span class="small muted">${sub}</span>` : ''}</span></summary><div class="innen">${html}</div></details>`;
  const uIds = (b, a) => UE.liste(a.x, ueb().becken, !!state.settings.geboren);
  const uMin = (ids) => Math.max(1, Math.round(UE.dauer(ids, ueb().stufe, ueb().becken) / 60));
  const uU = (id) => UE.fassung(UE.U[id], ueb().stufe, ueb().becken);
  const uFig = (id, f, um) => `<div class="figur">${UE.svg(uU(id).fig, f, !state.settings.geboren, um)}</div>`;
  const uDauer = (u) => { return u.takt ? `${u.wdh}-mal${u.stufen && u.wdh * u.takt[0][1] > 10 ? `, ${u.takt[0][1]} Sekunden halten` : ''}` : u.sek ? `${u.sek >= 60 ? (u.sek / 60) + (u.sek === 60 ? ' Minute' : ' Minuten') : u.sek + ' Sekunden'}${u.seite ? ' je Seite' : ''}` : 'im Alltag'; };
  function vUeben() {
    const geb = !!state.settings.geboren, figur = { yoga: 'palme', huefte: 'ball', kraft: 'aufstehen', dehnen: 'wade', ruecken: 'katze', becken: 'seitlage', zweit: 'tanz', geburt: 'wiegen' };
    const karte = (id) => { const b = UE.B.find((x) => x.id === id), min = uMin(uIds(b, b.ab[0])); return `<button class="uebk" data-act="tool" data-v="u-${id}">${uFig2(figur[id])}<span><b>${b.n}</b><span class="small">${geb ? 'Sanft beginnen, nach der Geburt' : b.k}</span><span class="small muted">${b.ab.length > 1 ? 'ab ' : 'etwa '}${min} ${min === 1 ? 'Minute' : 'Minuten'}</span></span></button>`; };
    const nachGeburt = ['becken'], gruppen = geb ? [['', nachGeburt]] : papa() ? [UE.G[2], UE.G[0], UE.G[1]] : UE.G;   // beim Papa steht „zu zweit“ oben
    return `<h1>Übungen</h1><p>${papa() && !geb ? 'Oben findest du, was ihr zu zweit macht. Beim Rest kannst du mitmachen, ansagen oder ihr Halt geben.' : geb ? (papa() ? 'Nach der Geburt fängt sie beim Beckenboden an, ganz sanft.' : 'Nach der Geburt fängst du beim Beckenboden an, ganz sanft.') : 'Ruhig atmen und nur so weit gehen, wie es angenehm ist.'}</p>
      ${gruppen.map(([t, ids]) => `${t ? `<h3>${t}</h3>` : ''}<div class="uebl">${ids.map(karte).join('')}</div>`).join('')}
      ${geb ? '<p class="small muted">Die anderen Übungen waren für die Schwangerschaft gedacht. Womit du jetzt weitermachst, sagt dir die Hebamme oder ein Rückbildungskurs.</p>' : ''}
      <button class="warnzeile" data-act="tool" data-v="u-stopp">${ic('ask')}<span>Vorher fragen, wann aufhören?</span><span aria-hidden="true">›</span></button>`;
  }
  const uFig2 = (f) => `<span class="figur">${UE.svg(f, 'B', !state.settings.geboren)}</span>`;
  const beckenSchalter = () => `<label class="uebs"><span><b>${papa() ? 'Sie hat' : 'Ich habe'} Schmerzen am Schambein oder Becken</b><span class="small muted">Dann fallen unpassende Übungen weg</span></span><input type="checkbox" class="switch" data-act="ubecken" ${ueb().becken ? 'checked' : ''}></label>`;
  function vUebBereich(id) {
    const b = UE.B.find((x) => x.id === id), geb = !!state.settings.geboren, T = UE.T, p = papa(), becken = !!ueb().becken; if (!b || (geb && id !== 'becken')) return vUeben();
    const alle = [...new Set(b.ab.flatMap((a) => a.x).concat(b.extra || []))].filter((x) => !geb || UE.U[x].nach), gut = UE.liste(alle, becken, geb), raus = alle.filter((x) => !gut.includes(x));
    const los = b.ab.map((a, i) => (!uIds(b, a).length ? '' : `<button class="btn ${i ? 'sec' : ''} full" data-act="ulos" data-v="${id}:${i}">${esc(a.n)} · ${uMin(uIds(b, a))} Min.</button>`)).join('');
    const eine = (x) => { const u = uU(x); return uFach('u-' + x, esc(u.n), `<div class="figpaar">${uFig(x, 'A')}${uFig(x, 'B')}</div><ol>${u.s.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
      ${geb ? '' : `<p><b>Mit großem Bauch:</b> ${esc(u.b)}</p>`}<p><b>Achte darauf:</b> ${esc(u.a)}</p>${u.takt || u.sek || u.stufen ? `<button class="btn sec full" data-act="ulos" data-v="${x}">Nur diese Übung</button>` : ''}${uQ(u.q)}`, false, `${esc(u.w)} · ${uDauer(u)}`); };
    return kopf(b.n) + `<p>${esc(geb ? T.nach[0] : b.intro)}</p>
      ${id === 'ruecken' ? `<div class="card tip"><p>${esc(T.rueckenAnruf)}</p>${uQ(T.rueckenAnrufQ)}</div>${p ? `<h3>Das kannst du tun</h3>${uListe(T.partner)}` : ''}<h3>Schnelle Hilfe</h3>${uListe(T.sofortRuecken)}<h3>Übungen</h3>` : ''}
      ${id === 'becken' ? uFach('u-finden', 'So findest du die richtigen Muskeln', `<p>${esc(T.finden)}</p>${uQ(T.findenQ)}`, !ueb().ok) : beckenSchalter()}
      ${id === 'becken' && !geb ? `<div class="chips" id="u-stufe"><button class="chip${ueb().stufe === 2 ? '' : ' on'}" data-act="ustufe" data-v="1">Start: 5 Sekunden</button><button class="chip${ueb().stufe === 2 ? ' on' : ''}" data-act="ustufe" data-v="2">Ziel: 10 Sekunden</button></div>` : ''}
      <div class="uebb">${los}</div>
      <h3>Einzelne Übungen</h3><div class="fachl">${gut.map(eine).join('')}</div>
      ${raus.length ? `<p class="small muted">Weggelassen wegen der Schmerzen: ${raus.map((x) => esc(UE.U[x].n)).join(', ')}. Lass dir von einer Physiotherapeutin zeigen, was dir hilft.</p>` : ''}
      <h3>Gut zu wissen</h3><div class="fachl">
      ${id === 'ruecken' ? uFach('u-alltag', 'Alltag und Schlaf', uListe(T.alltag) + uQ(T.alltagQ)) + (p ? '' : uFach('u-partner', 'Das kann dein Partner tun', uListe(['Dein Kreuz und den Po sanft massieren, während du seitlich liegst oder am Ball lehnst. Nicht am Bauch und nicht fest an den Beinen.', T.partner[1], T.partner[2], T.partner[3]]))) + uFach('u-mittel', 'Schmerzmittel', `<p>${esc(T.schmerzmittel)}</p>${uQ(T.schmerzmittelQ)}`) : ''}
      ${id === 'becken' ? (geb ? uFach('u-nach', 'Nach der Geburt', uListe(T.nach.slice(1)) + uQ(T.nachQ)) : uFach('u-damm', 'Dammmassage ab Woche 34', uListe(T.damm) + uQ(T.dammQ)) + uFach('u-nach', 'Nach der Geburt', uListe(T.nach) + uQ(T.nachQ))) + uFach('u-physio', 'Wann zur Ärztin oder Physiotherapie', uListe(T.physio) + uQ(T.physioQ)) : ''}
      ${uFach('u-meiden', 'Was du besser lässt', uListe(b.meiden.filter((x) => !geb || !/Woche|Drittel/.test(x))) + uQ(b.mq))}</div>
      <button class="warnzeile" data-act="tool" data-v="u-stopp">${ic('ask')}<span>Vorher fragen, wann aufhören?</span><span aria-hidden="true">›</span></button>
      ${uQ(b.iq)}<p class="small muted">Recherche vom 26.12.2026. Manche Zeiten und Wiederholungen sind unser Vorschlag. Ersetzt keine Hebamme und keine Physiotherapie.</p>`;
  }
  function vUebStopp() {
    const T = UE.T, geb = !!state.settings.geboren;
    return kopf('Vorher fragen, wann aufhören') + `${geb ? '' : `<h3>Vorher mit der Ärztin reden bei</h3>${uListe(T.fragen)}${uQ(T.fragenQ)}`}
      <h3>Aufhören und anrufen bei</h3>${uListe(geb ? T.stoppNach : T.stopp)}${uQ(geb ? T.stoppNachQ : T.stoppQ)}
      <p>${esc(geb ? T.notfallNach : T.notfall)}</p>${uQ(geb ? ['nhsnach', 'nhsrueck'] : T.notfallQ)}
      <button class="btn sec full" data-act="tool" data-v="warn">${ic('phone')} Nummern zum Anrufen</button>`;
  }
  /* Geführter Ablauf: lauf = { st: Schritte, i, ende: Zeitpunkt, rest: Sekunden in der Pause } */
  let lauf = null, wach = null, tonK = null;
  /* Ton am iPhone: „playback“ lässt ihn auch bei Stummschalter durch (ältere iPhones: stille Tonschleife). Muss in einem Fingertipp starten. */
  let stille = null;
  function tonAn() {
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      else if (/iPhone|iPad/.test(navigator.userAgent)) {
        if (!stille) { const n = 8000, d = new DataView(new ArrayBuffer(44 + n)), t = (o, x) => [...x].forEach((c, k) => d.setUint8(o + k, c.charCodeAt(0))); t(0, 'RIFF'); d.setUint32(4, 36 + n, true); t(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); t(36, 'data'); d.setUint32(40, n, true); for (let k = 0; k < n; k++) d.setUint8(44 + k, 128); stille = new Audio(URL.createObjectURL(new Blob([d], { type: 'audio/wav' }))); stille.loop = true; }
        stille.play().catch(() => {});
      }
      if (!tonK || tonK.state === 'closed') tonK = new (window.AudioContext || window.webkitAudioContext)();
      if (tonK.state !== 'running') tonK.resume().catch(() => {});
    } catch (e) { /* ohne Ton weiter */ }
  }
  function tonAus() { if (stille) stille.pause(); try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (e) { /* egal */ } if (tonK) { const k = tonK; tonK = null; setTimeout(() => k.close().catch(() => {}), 700); } }
  async function ton(hz, s = 0.3) {
    const k = tonK; if (ueb().ton === false || !k) return;
    try {
      if (k.state !== 'running') await Promise.race([k.resume(), new Promise((ok) => setTimeout(ok, 800))]);
      if (k.state !== 'running') return;
      const o = k.createOscillator(), v = k.createGain(), t = k.currentTime + 0.02; o.type = 'triangle'; o.frequency.value = hz;
      v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(0.7, t + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, t + s);
      o.connect(v).connect(k.destination); o.start(t); o.stop(t + s + 0.02);
    } catch (e) { /* ohne Ton weiter */ }
  }
  async function wachBleiben() { try { if (navigator.wakeLock && !wach) { wach = await navigator.wakeLock.request('screen'); wach.addEventListener('release', () => { wach = null; }); if (!lauf) wach.release(); } } catch (e) { wach = null; } }
  function laufEnde() { if (!lauf) return; lauf = null; tonAus(); if (wach) { wach.release().catch(() => {}); wach = null; } }
  function laufStart(v) {
    const [id, i] = v.split(':'), b = UE.B.find((x) => x.id === id), ids = i != null && b ? uIds(b, b.ab[+i]) : [id], st = UE.schritte(ids, state.settings.geboren ? 1 : ueb().stufe, ueb().becken); if (!st.length) return;
    if (ueb().ton !== false) { tonAn(); ton(784); }   // gleich ein Ton, damit man hört, dass er geht
    lauf = { st, i: 0, n: ids.length, name: i != null ? b.ab[+i].n : UE.U[id].n, ende: Date.now() + st[0].sek * 1000, rest: null }; wachBleiben(); oeffne('u-los');
  }
  function laufStarten(v) {
    if (ueb().ok) return laufStart(v);
    const T = UE.T;
    sheet('Einmal vorab', `<p>Trifft davon etwas zu? Dann zuerst mit der Ärztin oder Hebamme reden.</p>${uListe(state.settings.geboren ? ['Kaiserschnitt oder Dammriss, der noch heilt', 'Schmerzen beim Anspannen', 'Die Hebamme hat noch kein OK gegeben'] : T.fragen)}
      <button class="btn full" id="u-ok">Nichts davon, los geht's</button><p class="small muted" style="margin-top:12px">Diese Frage kommt nur einmal. Du findest sie unter „Vorher fragen, wann aufhören?“.</p>`);
    $('#u-ok').onclick = () => { ueb().ok = true; save(); closeSheet(); laufStart(v); };
  }
  function vLauf() {
    const x = lauf.st[lauf.i];
    if (!x) return `<div class="lauf"><div class="lauf-kopf"><b>${esc(lauf.name)}</b></div><div class="lauf-mitte"><h1>Geschafft!</h1><p>Trink einen Schluck und bleib noch kurz sitzen.</p></div><button class="btn full" data-act="back">Fertig</button></div>`;
    const u = uU(x.id), ruhe = x.t !== 'tun';
    return `<div class="lauf"><div class="lauf-kopf"><button class="btn sm ghost" data-act="back">Beenden</button><span class="small muted">Übung ${x.i + 1} von ${lauf.n}</span><button class="btn sm ghost" data-act="uton" aria-pressed="${ueb().ton !== false}">${ueb().ton === false ? 'Ton aus' : 'Ton an'}</button></div>
      <div class="lauf-balken">${Array.from({ length: lauf.n }, (_, k) => `<i class="${k < x.i ? 'fertig' : k === x.i ? 'jetzt' : ''}"></i>`).join('')}</div>
      <div class="lauf-mitte">${uFig(x.id, x.f || 'A', x.s === 1)}<h1>${esc(u.n)}</h1>
        <div class="lauf-an" aria-live="polite">${x.t === 'vor' ? 'Gleich geht es los' : x.t === 'wechsel' ? 'Seite wechseln' : esc(x.ansage)}</div>
        <div class="lauf-z" id="lz"></div>
        <div class="small muted">${x.n ? `${x.n} von ${x.von}` : u.seite && !ruhe ? (x.s ? 'Andere Seite' : 'Erste Seite') : '&nbsp;'}</div>
        ${x.t === 'vor' ? `<p class="lauf-text">${esc(u.s.slice(0, 2).join(' '))}</p>` : ''}</div>
      <div class="lauf-kn"><button class="btn sec" data-act="uzur">Zurück</button><button class="btn" data-act="upause">${lauf.rest != null ? 'Weiter' : 'Pause'}</button><button class="btn sec" data-act="uvor">Nächste</button></div></div>`;
  }
  const laufRest = () => (lauf.rest != null ? lauf.rest : (lauf.ende - Date.now()) / 1000);
  function laufAuf(i) { const war = lauf.rest != null; lauf.i = Math.max(0, i); const x = lauf.st[lauf.i]; if (x) { lauf.ende = Date.now() + x.sek * 1000; if (war) lauf.rest = x.sek; ton(x.t === 'tun' ? (x.f === 'A' ? 659 : 880) : 523); } else { ton(988, 0.7); if (wach) wach.release().catch(() => {}); } render(); }
  function laufZeigen() {
    const z = $('#lz'); if (!z) return; const zeig = () => { z.textContent = Math.max(1, Math.ceil(laufRest())); };
    zeig(); tick = setInterval(() => {
      if (!lauf || lauf.rest != null) return; const r = laufRest();
      if (r < -3) { lauf.rest = lauf.st[lauf.i].sek; return render(); }   // Handy war gesperrt: anhalten statt weiterspringen
      if (r <= 0) return laufAuf(lauf.i + 1); zeig();
    }, 200);
  }
  const laufSprung = (d) => { const x = lauf.st[lauf.i], ziel = x ? x.i + d : lauf.n - 1; if (ziel < 0) return laufAuf(0); const k = lauf.st.findIndex((y) => y.i === ziel); laufAuf(k < 0 ? lauf.st.length : k); };

  function vTools() {
    // Was gerade zählt, steht oben: ab SSW 36 (beim Papa immer) die Geburt, nach der Geburt das Baby. Jedes Werkzeug kommt genau einmal vor.
    const folge = state.settings.geboren ? ['danach', 'alltag', 'geburt'] : papa() || st().weeks >= 36 ? ['geburt', 'alltag', 'danach'] : ['alltag', 'geburt', 'danach'];
    const weg2 = papa() ? ['tritte', 'gewicht', 'tagebuch'] : [], oben = wichtig();
    const zeile = (id) => { const [, icn, t, sub] = TOOLS.find((x) => x[0] === id); return `<button class="wz" data-act="tool" data-v="${id}">${ic(icn)}<span><b>${t}</b><span class="small muted">${stand2(id) || sub}</span></span><span class="muted" aria-hidden="true">›</span></button>`; };
    const gruppe = (t, ids) => (ids.length ? `<h3>${t}</h3><div class="wzl">${ids.map(zeile).join('')}</div>` : '');
    return `<h1>Werkzeuge</h1>${gruppe('Gerade wichtig', oben)}${folge.map((g) => gruppe(GRUPPEN[g][0], GRUPPEN[g][1].filter((id) => !weg2.includes(id) && !oben.includes(id)))).join('')}`;
  }
  function kopf(t) { return `<div class="back"><button data-act="back" aria-label="Zurück">‹</button><h1>${t}</h1></div>`; }

  function vTool(id) {
    if (id === 'warn') return vWarn();
    if (id === 'mutterschutz') return vMutterschutz();
    if (id === 'u-stopp') return vUebStopp();
    if (id === 'u-los') return lauf ? vLauf() : vUeben();
    if (id.startsWith('u-')) return vUebBereich(id.slice(2));
    if (id === 'm-abgleich') return vAbgleich();
    if (id === 'm-ssw') return vSchwanger();
    if (id === 'm-daten') return vDaten();
    if (id === 'termine') return vTermine();
    if (id === 'tritte') return vTritte();
    if (id === 'wehen') return vWehen();
    if (id === 'gewicht') return vGewicht();
    if (id === 'tagebuch') return vTagebuch();
    if (id === 'fotos') return kopf('Bauchfotos') + `<label class="btn full"><input type="file" accept="image/*" id="fotoin" hidden>${ic('camera')} Foto hinzufügen</label>
      <p class="small muted center" style="margin-top:8px">Tipp: jede Woche gleiche Pose, gleicher Ort, gleiches Licht. Fotos bleiben nur auf diesem Handy (nicht PIN-verschlüsselt).</p><div id="fotos" class="fotos"></div>`;
    if (id === 'namen') return vNamen();
    if (id === 'fragen') return vFragen();
    if (id === 'rechner') return vRechner();
    if (id === 'frag') return vFrag();
    if (id === 'essen') return vEssen();
    if (id === 'nummern') return vNummern();
    if (id === 'plan') return vPlan();
    if (id === 'planzeigen') return vPlanZeigen();
    if (id === 'baby') return vBaby();
    if (id === 'einsatz') return vEinsatz();
    if (id === 'paufg') return vPapaAufg();
    if (id === 'wochenbett') return vWochenbett();
    if (D.listen[id]) return vListe(id);
    return '';
  }

  // Vergangene, noch offene Untersuchungen (ohne solche mit Termin in der Zukunft)
  const ekpFrueher = () => { const t = L.todayStr(); return ekpListe().filter((x) => !x.done && x.to < t && !(x.datum && x.datum >= t)); };
  // Frist zum Abhaken, in Termine & Fristen und auf der Seite Mutterschutz
  function fristZeile(f) {
    const d = fristDatum(f), done = !!state.fristen[f.id];
    return `<div class="row check"><input type="checkbox" data-act="fristdone" data-id="${f.id}" ${done ? 'checked' : ''} aria-label="${esc(f.t)} erledigt"><span><b>${esc(f.t)}</b> ${f.papa && !papa() ? '<span class="badge">Papa</span>' : ''} ${!done && d < L.todayStr() ? '<span class="badge w">fällig</span>' : ''}<div class="small muted">${fristWann(f, d)}: ${esc(f.txt)}</div></span></div>`;
  }
  function vTermine() {
    const t = L.todayStr(), alle = ekpListe(), frueher = ekpFrueher(), offen = alle.filter((x) => !x.done && !frueher.some((y) => y.id === x.id)).sort((a, b) => ((a.datum || a.from) < (b.datum || b.from) ? -1 : 1));
    const ez = (x) => `<div class="row check"><input type="checkbox" data-act="ekpdone" data-id="${x.id}" ${x.done ? 'checked' : ''} aria-label="${esc(x.t)} erledigt">
        <span data-act="ekpdatum" data-id="${x.id}"><b>${esc(x.t)}</b>
        <div class="small muted">SSW ${x.von}–${x.bis} · ${fmt(x.from, 'kurz')} – ${fmt(x.to, 'kurz')}${x.datum ? ` · <b>Termin ${fmt(x.datum)}</b>` : ' · Datum antippen'}</div></span></div>`;
    const jetzt = offen.filter((x) => x.from <= t), spaeter2 = offen.filter((x) => x.from > t);
    const eigen = (x) => `<div class="row"><div data-act="termin" data-id="${x.id}" style="flex:1"><b>${esc(x.t)}</b><div class="small muted">${fmt(x.datum)}${x.zeit ? ', ' + x.zeit : ''}${x.notiz ? ' · ' + esc(x.notiz) : ''}</div></div>${x.datum < t ? '' : `<span class="small muted">${rel(L.diff(t, x.datum))}</span>`}</div>`;
    const own = state.termine.slice().sort((a, b) => (a.datum + (a.zeit || '') < b.datum + (b.zeit || '') ? -1 : 1)), kommt = own.filter((x) => x.datum >= t), war = own.filter((x) => x.datum < t).reverse();
    const fz = fristZeile;
    const fr = D.fristen.slice().sort((a, b) => (fristDatum(a) < fristDatum(b) ? -1 : 1)), frOffen = fr.filter((f) => !state.fristen[f.id]);
    const faellig = frOffen.filter((f) => fristDatum(f) < t), kommen = frOffen.filter((f) => fristDatum(f) >= t);
    const deine = papa() ? kommen.filter((f) => f.papa) : [], andere = kommen.filter((f) => !papa() || !f.papa);
    const fertig = alle.filter((x) => x.done).map(ez).concat(fr.filter((f) => state.fristen[f.id]).map(fz));
    const teil = (titel, xs) => (xs.length ? `<h3>${titel}</h3><div class="card">${xs.join('')}</div>` : '');
    return kopf('Termine & Fristen') + `
      ${teil('Jetzt dran', jetzt.map(ez).concat(faellig.map(fz)))}
      ${teil('Eure Termine', kommt.map(eigen))}
      <button class="btn full" data-act="termin" style="margin-top:12px">+ Eigener Termin</button>
      ${teil('Eltern-Kind-Pass: kommt noch', spaeter2.map(ez))}
      ${frueher.length ? `<details class="fach" data-k="frueher"><summary><span><b>${frueher.length} frühere, schon gemacht?</b></span></summary><div class="innen">${frueher.map(ez).join('')}<button class="btn sec full" data-act="ekpalle" style="margin-top:12px">${ic('check')} Alle abhaken</button></div></details>` : ''}
      <p class="small muted">Zeitfenster nach dem neuen Programm ab 1.10.2026. Genaue Termine legt eure Ärztin fest. Offizieller Rechner: sozialministerium.gv.at/ekp</p>
      ${teil('Deine Fristen als Papa', deine.map(fz))}
      ${teil(papa() ? 'Weitere Behördenwege' : 'Fristen & Behördenwege (Österreich)', andere.map(fz))}
      <p class="small muted">Angaben laut oesterreich.gv.at, Stand Dezember 2026. Fristen im Einzelfall bei Krankenkasse oder Arbeiterkammer prüfen.</p>
      ${fertig.length ? `<details class="fach" data-k="fertig"><summary><span><b>${fertig.length} erledigt</b></span></summary><div class="innen">${fertig.join('')}</div></details>` : ''}
      ${war.length ? `<details class="fach" data-k="vorbei"><summary><span><b>${war.length} ${war.length === 1 ? 'eigener Termin' : 'eigene Termine'} vorbei</b></span></summary><div class="innen">${war.map(eigen).join('')}</div></details>` : ''}
      <button class="btn sec full" data-act="ics" style="margin-top:16px">${ic('export')} Alle Termine in den Kalender</button>`;
  }

  function vTritte() {
    const a = state.trittAktiv;
    const hist = state.tritte.slice(-10).reverse().map((x) => `<tr><td>${fmt(L.todayStr(new Date(x.s)), 'kurz')} ${uhr(x.s)}</td><td>${x.n}</td><td>${L.fmtDauer((x.e - x.s) / 1000)}</td></tr>`).join('');
    return kopf('Tritte zählen') + `<div class="card center">
      ${a ? `<div class="kpi-l">Bewegungen</div><div class="huge">${a.n}<span class="muted"> / 10</span></div><div class="muted">seit <span id="tlive">${L.fmtDauer((Date.now() - a.s) / 1000)}</span></div>
        <button class="bigbtn" data-act="tritt">${ic('feet', 'i lg')}<br>Bewegung</button><div class="quick" style="margin-top:12px"><button class="btn ghost" data-act="trittminus">− 1</button><button class="btn ghost" data-act="trittstop">Beenden</button></div>`
      : `<p>Leg dich auf die Seite, wenn das Baby meist aktiv ist, und tippe bei jeder Bewegung (Tritt, Drehen, Stupsen). Schluckauf zählt nicht.</p><button class="bigbtn" data-act="trittstart">${ic('play', 'i lg')}<br>Start</button>`}
      </div>
      <div class="card hint small"><b>Wichtig:</b> Es gibt keine feste Zahl, die für jedes Baby passt. Entscheidend ist <b>dein</b> Baby: Bewegt es sich weniger als gewohnt oder hat sich das Muster verändert, ruf noch am selben Tag im Kreißsaal an. Nicht bis zum nächsten Tag warten.</div>
      ${warnZeile()}${hist ? `<h3>Letzte Zählungen</h3><div class="card"><table><tr><th>Start</th><th>Anzahl</th><th>Dauer</th></tr>${hist}</table></div>` : ''}`;
  }

  function vWehen() {
    const a = state.wehen.find((w) => !w.e), r = L.wehenAuswertung(state.wehen);
    const rows = r.liste.slice(-12).reverse().map((x) => `<tr><td>${uhr(x.s)}</td><td>${L.fmtDauer(x.dauer)}</td><td>${x.abstand == null ? '–' : L.fmtDauer(x.abstand)}</td></tr>`).join('');
    return kopf('Wehen-Timer') + `<div class="card center">
      ${a ? `<div class="kpi-l">Wehe läuft</div><div class="huge" id="wlive">${L.fmtDauer((Date.now() - a.s) / 1000)}</div><button class="bigbtn stop" data-act="wehe">${ic('stop', 'i lg')}<br>Wehe vorbei</button>`
        : `<div class="kpi-l">${r.liste.length ? 'seit der letzten Wehe' : 'Tippe, wenn eine Wehe beginnt'}</div><div class="kpi">${r.liste.length ? rel0(r.liste[r.liste.length - 1].s) : '&nbsp;'}</div><button class="bigbtn" data-act="wehe">${ic('play', 'i lg')}<br>Wehe beginnt</button>`}
      </div>
      <div class="grid2"><div class="card"><div class="kpi-l">Ø Abstand (1 h)</div><div class="kpi">${L.fmtDauer(r.abstandAvg)}</div></div><div class="card"><div class="kpi-l">Ø Dauer (1 h)</div><div class="kpi">${L.fmtDauer(r.dauerAvg)}</div></div></div>
      ${r.regel511 ? `<div class="card hint" style="margin-top:12px"><b>5-1-1 erreicht:</b> seit etwa einer Stunde Wehen alle 5 Minuten, je rund 1 Minute. Jetzt im Kreißsaal anrufen.</div>` : ''}
      <div class="card hint small" style="margin-top:12px"><b>Sofort ins Spital bzw. anrufen</b> bei Blasensprung, Blutung, Fieber, weniger Kindsbewegungen oder Wehen vor SSW 37. Beim ersten Kind gilt oft: Wehen alle 5 Minuten, je 1 Minute, seit 1 Stunde. Beim zweiten Kind früher. Im Zweifel immer anrufen.</div>
      ${warnZeile()}
      ${rows ? `<h3>Protokoll</h3><div class="card"><table><tr><th>Beginn</th><th>Dauer</th><th>Abstand</th></tr>${rows}</table></div><button class="btn ghost full" data-act="wehenreset">Protokoll leeren</button>` : ''}`;
  }
  function rel0(ms) { const m = Math.round((Date.now() - ms) / 60000); return m < 1 ? 'gerade eben' : m < 60 ? `vor ${m} Min.` : `vor ${Math.floor(m / 60)} h ${m % 60} Min.`; }

  function vGewicht() {
    const s = state.settings, r = L.gewichtsRahmen(L.bmi(s.startKg, s.cm), s.zwillinge);
    const pts = state.gewicht.slice().sort((a, b) => (a.d < b.d ? -1 : 1));
    const last = pts[pts.length - 1], cur = st();
    const zu = last && s.startKg ? last.kg - s.startKg : null;
    const band = r ? L.gewichtsBand(r, cur.day) : null;
    return kopf('Gewicht') + `
      ${!s.startKg || !s.cm ? `<div class="card tip"><p>Für die Empfehlung brauche ich Gewicht vor der Schwangerschaft und Größe.</p>
        <div class="grid2"><div class="field"><span class="fl">Gewicht vorher (kg)</span><input type="number" step="0.1" id="g-s" value="${s.startKg || ''}"></div><div class="field"><span class="fl">Größe (cm)</span><input type="number" id="g-c" value="${s.cm || ''}"></div></div>
        <button class="btn full" data-act="gstart">Speichern</button></div>` : ''}
      <div class="card"><div class="grid2" style="align-items:end"><div class="field" style="margin:0"><span class="fl">Datum</span><input type="date" id="g-d" value="${L.todayStr()}"></div><div class="field" style="margin:0"><span class="fl">Gewicht (kg)</span><input type="number" step="0.1" id="g-k" inputmode="decimal"></div></div>
      <button class="btn full" data-act="gadd" style="margin-top:12px">Eintragen</button></div>
      ${zu != null ? `<div class="grid2"><div class="card"><div class="kpi-l">Zunahme bisher</div><div class="kpi">${zu >= 0 ? '+' : ''}${zahl(zu)} kg</div></div><div class="card"><div class="kpi-l">Empfohlen jetzt</div><div class="kpi">${band ? `${zahl(band.lo)}–${zahl(band.hi)} kg` : '–'}</div></div></div>` : ''}
      ${r ? `<p class="small muted">BMI vorher ${zahl(L.bmi(s.startKg, s.cm))} (${r.kat}): empfohlene Gesamtzunahme ${zahl(r.min)}–${zahl(r.max)} kg (Institute of Medicine). Richtwert, kein Grund zur Sorge bei Abweichung: mit der Ärztin besprechen.</p>` : ''}
      ${pts.length ? `<div class="card">${gewichtChart(pts, r)}</div><h3>Einträge</h3><div class="card">${pts.slice().reverse().map((p) => `<div class="row"><span>${fmt(p.d)} <span class="small muted">${sswAm(p.d)}</span></span><span style="white-space:nowrap"><b>${zahl(p.kg)} kg</b> <button class="x-sm" data-act="gdel" data-d="${p.d}" aria-label="löschen">${ic('close', 'i sm')}</button></span></div>`).join('')}</div>` : ''}`;
  }
  function gewichtChart(pts, r) {
    const s = state.settings, W = 320, H = 180, P = 30;
    const base = s.startKg || pts[0].kg;
    const gains = pts.map((p) => ({ x: L.status(s.et, p.d).day, y: p.kg - base }));
    const maxY = Math.max(r ? r.max : 0, ...gains.map((g) => g.y), 2) + 1, minY = Math.min(0, ...gains.map((g) => g.y)) - 1;
    const X = (d) => P + (d / 280) * (W - P - 8), Y = (y) => H - P + 8 - ((y - minY) / (maxY - minY)) * (H - P);
    let band = '';
    if (r) {
      const xs = []; for (let d = 0; d <= 280; d += 7) xs.push(d);
      band = `<polygon fill="var(--accent-soft)" points="${xs.map((d) => `${X(d)},${Y(L.gewichtsBand(r, d).hi)}`).join(' ')} ${xs.slice().reverse().map((d) => `${X(d)},${Y(L.gewichtsBand(r, d).lo)}`).join(' ')}"/>`;
    }
    const grid = [0, 10, 20, 30, 40].map((w) => `<line x1="${X(w * 7)}" x2="${X(w * 7)}" y1="${Y(minY)}" y2="${Y(maxY)}" stroke="var(--line)"/><text x="${X(w * 7)}" y="${H - 4}" font-size="10" fill="var(--muted)" text-anchor="middle">${w}</text>`).join('');
    const yl = [0, 5, 10, 15, 20, 25].filter((v) => v <= maxY).map((v) => `<text x="${P - 4}" y="${Y(v) + 3}" font-size="10" fill="var(--muted)" text-anchor="end">${v}</text>`).join('');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}">${band}${grid}${yl}
      <polyline fill="none" stroke="var(--accent)" stroke-width="2" points="${gains.map((g) => `${X(g.x)},${Y(g.y)}`).join(' ')}"/>
      ${gains.map((g) => `<circle cx="${X(g.x)}" cy="${Y(g.y)}" r="3.5" fill="var(--accent)"/>`).join('')}</svg>
      <div class="small muted">Zunahme in kg nach SSW. Fläche = empfohlener Bereich.</div>`;
  }

  function vTagebuch() {
    const t = L.todayStr(), e = state.tagebuch[t] || {};
    const alt = Object.keys(state.tagebuch).filter((d) => d !== t).sort().reverse().slice(0, 30);
    return kopf('Tagebuch') + `<div class="card"><h2>Heute, ${fmt(t)}</h2>
      <div class="field"><span class="fl">Stimmung</span><div class="chips" id="tb-m">${D.stimmung.map((m) => `<button class="chip${e.mood === m ? ' on' : ''}" data-v="${m}">${STIMMUNG[m]}</button>`).join('')}</div></div>
      <div class="field"><span class="fl">Beschwerden</span><div class="chips" id="tb-s">${D.symptome.map((m) => `<button class="chip${(e.sym || []).includes(m) ? ' on' : ''}" data-v="${m}">${m}</button>`).join('')}</div></div>
      <div class="field"><span class="fl">Notiz (Gedanken, erste Tritte, Heißhunger …)</span><textarea id="tb-n">${esc(e.notiz || '')}</textarea></div>
      <button class="btn full" data-act="tbsave">Speichern</button></div>
      ${alt.length ? `<h3>Frühere Einträge</h3>${alt.map((d) => { const x = state.tagebuch[d]; return `<div class="card"><div class="small muted">${fmt(d)} · ${sswAm(d)}</div><div>${x.mood ? `<span class="badge ok">${STIMMUNG[x.mood] || x.mood}</span>` : ''} ${(x.sym || []).map((s) => `<span class="badge">${esc(s)}</span>`).join(' ')}</div>${x.notiz ? `<p style="margin:6px 0 0">${esc(x.notiz)}</p>` : ''}</div>`; }).join('')}` : ''}`;
  }

  function vNamen() {
    const herz = (v) => '♥'.repeat(v || 0) + '♡'.repeat(3 - (v || 0));
    const list = state.namen.slice().sort((a, b) => (b.a || 0) + (b.b || 0) - (a.a || 0) - (a.b || 0));
    const fremd = (k) => (geteilt() && k !== (papa() ? 'b' : 'a') ? ' disabled' : '');
    return kopf('Namensliste') + `<div class="card"><div class="field" style="margin:0 0 10px"><span class="fl">Name</span><input type="text" id="nm" maxlength="40" enterkeyhint="done"></div>
      <div class="chips" id="nm-g"><button class="chip on" data-v="?">offen</button><button class="chip" data-v="w">Mädchen</button><button class="chip" data-v="m">Bub</button></div>
      <button class="btn full" data-act="nmadd" style="margin-top:12px">Hinzufügen</button></div>
      <p class="small muted">${geteilt() ? 'Tippe auf deine Herzen (0–3). Die anderen kommen mit dem Abgleich.' : 'Jeder vergibt 0–3 Herzen (antippen).'} Oben stehen eure gemeinsamen Favoriten.</p>
      ${list.map((n) => `<div class="card name"><div><b>${esc(n.n)}</b> <span class="muted">${n.g === 'w' ? 'Mädchen' : n.g === 'm' ? 'Bub' : ''}</span></div>
        <div class="votes"><button data-act="vote" data-id="${n.id}" data-k="a"${fremd('a')}>Mama <span>${herz(n.a)}</span></button><button data-act="vote" data-id="${n.id}" data-k="b"${fremd('b')}>Papa <span>${herz(n.b)}</span></button><button class="x-sm" data-act="nmdel" data-id="${n.id}" aria-label="löschen">${ic('close', 'i sm')}</button></div></div>`).join('')}`;
  }

  /* ---------- Wichtige Nummern ---------- */
  const KARTEN = { kreisssaal: 'Kreißsaal', hebamme: 'Hebamme', gyn: 'Gynäkologin', kinderarzt: 'Kinderärztin', sonst: 'Sonstige' };
  const telHref = (t) => 'tel:' + String(t).replace(/[^+0-9]/g, '');
  const kreisssaal = () => (state.kontakte || []).find((k) => k.art === 'kreisssaal');
  function anrufKnoepfe(mitNotruf) {
    const k = kreisssaal();
    return `<div class="anruf">${k ? `<a class="btn" href="${telHref(k.tel)}">${ic('phone')} Kreißsaal anrufen</a>` : `<button class="btn sec" data-act="tool" data-v="nummern">${ic('phone')} Kreißsaal-Nummer eintragen</button>`}${mitNotruf ? `<a class="btn sec" href="tel:144">${ic('phone')} 144</a>` : ''}</div>`;
  }
  const hakenZeile = (l, id, t, sub) => { const h = (state.haken[l] || {})[id]; return `<div class="row check"><input type="checkbox" data-act="haken" data-l="${l}" data-v="${esc(id)}" ${h ? 'checked' : ''} aria-label="${esc(t)} erledigt"><span class="${h ? 'done' : ''}"><b>${esc(t)}</b>${sub ? `<div class="small muted">${esc(sub)}</div>` : ''}</span></div>`; };
  const notizFeld = ([id, t, ph]) => `<div class="field"><span class="fl">${esc(t)}</span><textarea data-gn="${id}" rows="2" maxlength="1000" placeholder="${esc(ph)}">${esc((state.planNotiz || {})[id] || '')}</textarea></div>`;
  function vEinsatz() {
    const n = state.planNotiz || {}, adr = (n.eadr || '').trim(), E2 = PA.einsatz;
    const route = adr ? `<a class="btn sec" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(adr)}" target="_blank" rel="noopener">${ic('car')} Route zur Klinik</a>` : '';
    return kopf('Es geht los') + `<div class="card tip"><b>Ruhig bleiben.</b> ${esc(E2.ruhe)}</div>
      ${anrufKnoepfe(true)}${route ? `<div class="anruf">${route}<button class="btn sec" data-act="tool" data-v="wehen">${ic('timer')} Wehen-Timer</button></div>` : `<div class="anruf"><button class="btn sec" data-act="tool" data-v="wehen">${ic('timer')} Wehen-Timer</button></div>`}
      <h3>Wann in die Klinik?</h3><div class="card"><ul class="small">${E2.wann.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${quellen(E2.q)}</div>
      <h3>Mitnehmen</h3><div class="card">${E2.mit.map((x) => hakenZeile('losgeht', x, x)).join('')}<button class="btn ghost full" data-act="tool" data-v="tasche" style="margin-top:8px">${ic('bag')} Ganze Kliniktasche</button></div>
      <h3>Vorher eintragen</h3><div class="card">${E2.notizen.map(notizFeld).join('')}<p class="small muted">Wird beim Abgleich aufs andere Handy übertragen.</p></div>`;
  }
  function vPapaAufg() {
    const w = st().weeks, h = state.haken.paufg || {}, A = PA.aufgaben, n = A.filter((x) => h[x.id]).length;
    const gruppe = (t, xs) => xs.length ? `<h3>${t}</h3><div class="card">${xs.map((x) => hakenZeile('paufg', x.id, x.t, (x.ab != null ? 'ab SSW ' + x.ab + ' · ' : '') + x.txt)).join('')}</div>` : '';
    const offen = A.filter((x) => !h[x.id]);
    return kopf('Papa-Aufgaben') + `<div class="card"><div class="kpi-l">Erledigt</div><div class="kpi">${n} / ${A.length}</div><div class="bar"><i style="width:${(n / A.length) * 100}%"></i></div></div>
      ${gruppe('Jetzt dran', offen.filter((x) => x.ab == null || x.ab <= w))}${gruppe('Später', offen.filter((x) => x.ab != null && x.ab > w))}${gruppe('Erledigt', A.filter((x) => h[x.id]))}${quellen(A.filter((x) => x.q).map((x) => x.q))}
      <h3>Nach der Geburt</h3><div class="card">${PA.behoerden.map((x, i) => `<div class="row"><div><b>${i + 1}. ${esc(x.t)}</b><div class="small muted">${esc(x.txt)}</div></div></div>`).join('')}${quellen(PA.behoerdenQ)}<button class="btn ghost full" data-act="tool" data-v="termine" style="margin-top:8px">${ic('cal')} Fristen mit Datum</button></div>`;
  }
  function vWochenbett() {
    const W2 = PA.wochenbett;
    return kopf('Wochenbett') + `<div class="card tip">${esc(W2.intro)}</div>
      <h3>Vorbereiten</h3><div class="card">${W2.vorbereiten.map((x) => hakenZeile('wbett', x, x)).join('')}</div>
      ${W2.abschnitte.map((s) => `<h3>${esc(s.t)}</h3><div class="card"><ul class="small">${s.punkte.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${quellen(s.q)}</div>`).join('')}
      <h3>Sofort Hilfe holen, wenn sie …</h3><div class="card warnbox"><ul class="small">${W2.warnSie.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${anrufKnoepfe(true)}${quellen(W2.warnSieQ)}</div>
      <h3>Und du?</h3><div class="card"><p class="small">${esc(W2.papaText)}</p><ul class="small">${W2.papaZeichen.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><div class="anruf">${W2.hilfe.map(([t, nr]) => `<a class="btn sec" href="tel:${nr.replace(/\s/g, '')}">${ic('phone')} ${esc(t)} ${esc(nr)}</a>`).join('')}</div>${quellen(W2.papaQ)}</div>`;
  }
  const routeHref = (adr) => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(adr);
  const kontaktZusatz = (k) => (k.adr ? `<div class="small muted">${esc(k.adr)}</div>` : '') + (k.zeiten ? `<div class="small muted" style="white-space:pre-line">${esc(k.zeiten)}</div>` : '');
  function kontaktSheet(id, art) {
    const x = (state.kontakte || []).find((k) => k.id === id) || { art: art || (kreisssaal() ? 'hebamme' : 'kreisssaal'), name: '', tel: '' };
    sheet(id ? 'Nummer bearbeiten' : 'Nummer hinzufügen', `<div class="field"><span class="fl">Wer?</span><select id="k-a">${Object.entries(KARTEN).map(([v, t]) => `<option value="${v}"${x.art === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="field"><span class="fl">Name</span><input type="text" id="k-n" maxlength="60" value="${esc(x.name)}" placeholder="z. B. Dr. Muster, Hebamme Anna"></div>
      <div class="field"><span class="fl">Telefonnummer</span><input type="tel" id="k-t" maxlength="30" value="${esc(x.tel)}" placeholder="z. B. +43 1 234 5678"></div>
      <div class="field"><span class="fl">Adresse (optional, für die Route)</span><input type="text" id="k-r" maxlength="300" value="${esc(x.adr || '')}" placeholder="Straße, PLZ Ort"></div>
      <div class="field"><span class="fl">Öffnungszeiten (optional)</span><textarea id="k-z" rows="3" maxlength="300" placeholder="z. B. Mo, Mi 8–12 Uhr">${esc(x.zeiten || '')}</textarea></div>
      <button class="btn full" id="k-ok">Speichern</button>${id ? '<button class="btn danger full" id="k-del" style="margin-top:10px">Löschen</button>' : ''}`);
    $('#k-ok').onclick = () => {
      const n = $('#k-n').value.trim(), t = $('#k-t').value.trim(); if (!n || !/^[+0-9 ()/.-]{3,30}$/.test(t)) { toast('Bitte Name und gültige Nummer eingeben.'); return; }
      const neu = { id: id || uid(), art: $('#k-a').value, name: n.slice(0, 60), tel: t }, adr = $('#k-r').value.trim(), z = $('#k-z').value.trim(); if (adr) neu.adr = adr; if (z) neu.zeiten = z;
      const da = (state.kontakte || []).some((k) => k.id === neu.id);
      state.kontakte = da ? state.kontakte.map((k) => (k.id === neu.id ? neu : k)) : (state.kontakte || []).concat(neu); save(); closeSheet(); neuMitEntwurf(); toast('Gespeichert');
    };
    if (id) $('#k-del').onclick = () => { if (confirm('Nummer löschen?')) { state.kontakte = state.kontakte.filter((k) => k.id !== id); save(); closeSheet(); neuMitEntwurf(); } };
  }
  // Karte auf der Seite „Arzttermin“
  function gynKarte() {
    const ks = (state.kontakte || []).filter((k) => k.art === 'gyn');
    if (!ks.length) return `<button class="btn sec full" data-act="kneu" data-v="gyn" style="margin-bottom:12px">${ic('phone')} Gynäkologin eintragen</button>`;
    return ks.map((k) => `<div class="card"><div data-act="kedit" data-id="${k.id}" style="overflow-wrap:anywhere"><div class="kpi-l">Gynäkologin</div><b>${esc(k.name)}</b>${kontaktZusatz(k)}<div class="small muted">Antippen zum Bearbeiten</div></div>
      <div class="anruf"><a class="btn" href="${telHref(k.tel)}">${ic('phone')} Anrufen</a>${k.adr ? `<a class="btn sec" href="${routeHref(k.adr)}" target="_blank" rel="noopener">${ic('car')} Route</a>` : ''}</div></div>`).join('');
  }
  function vNummern() {
    const ks = state.kontakte || [];
    const zeile = (name, sub, tel, k) => `<div class="row"><div${k ? ` data-act="kedit" data-id="${k.id}" style="flex:1;min-width:0;overflow-wrap:anywhere"` : ''}><b>${esc(name)}</b><div class="small muted">${esc(sub)} · ${esc(tel)}</div>${k ? kontaktZusatz(k) + '<div class="small muted">Antippen zum Bearbeiten</div>' : ''}</div><div class="row-btns">${k && k.adr ? `<a class="btn sm sec" href="${routeHref(k.adr)}" target="_blank" rel="noopener" aria-label="Route zu ${esc(name)}">${ic('car')}</a>` : ''}<a class="btn sm" href="${telHref(tel)}" aria-label="${esc(name)} anrufen">${ic('phone')}</a></div></div>`;
    return kopf('Wichtige Nummern') + `
      ${kreisssaal() ? '' : '<div class="card tip small"><b>Trag die Nummer vom Kreißsaal eurer Klinik ein.</b> Dann ruft ihr im Ernstfall mit einem Tipp an, auch aus dem Fragebot. Die Nummer steht auf der Website der Klinik oder im Anmeldegespräch.</div>'}
      <div class="card">${zeile('Rettung', 'Notruf', '144')}${zeile('Gesundheitsberatung', 'rund um die Uhr, Österreich', '1450')}</div>
      ${ks.length ? `<div class="card">${Object.keys(KARTEN).flatMap((a) => ks.filter((k) => k.art === a).map((k) => zeile(k.name, KARTEN[a], k.tel, k))).join('')}</div>` : ''}
      <button class="btn full" data-act="kneu">+ Nummer hinzufügen</button>
      <p class="small muted center">Die Nummern kommen beim Abgleich auch aufs andere Handy.</p>`;
  }

  /* ---------- Geburtsplan ---------- */
  function vPlan() {
    const p = state.plan || {}, n = state.planNotiz || {}, anz = Object.values(p).filter(Boolean).length;
    return kopf('Geburtsplan') + `<div class="card tip small">Kreuz an, was dir wichtig ist. Das ist kein Vertrag, sondern eine Gesprächsgrundlage: besprecht den Plan beim Anmeldegespräch in der Klinik oder mit der Hebamme. Manches hängt davon ab, wie die Geburt verläuft.</div>
      ${P.gruppen.map((g) => `<h3>${esc(g.t)}</h3><div class="card">${g.o.map(([id, t]) => `<label class="row check"><input type="checkbox" data-act="gp" data-v="${id}" ${p[id] ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div>`).join('')}
      <h3>Notizen</h3><div class="card">${P.felder.map(([id, t, ph]) => `<div class="field"><span class="fl">${esc(t)}</span><textarea data-gn="${id}" rows="2" maxlength="1000" placeholder="${esc(ph)}">${esc(n[id] || '')}</textarea></div>`).join('')}</div>
      <button class="btn full" data-act="tool" data-v="planzeigen">${ic('check')} Plan ansehen, drucken, teilen (${anz} Wünsche)</button>`;
  }
  function planText() {
    const p = state.plan || {}, n = state.planNotiz || {}, s = st();
    const kopfz = `Geburtsplan${state.settings.baby ? ' für ' + state.settings.baby : ''}\nErrechneter Termin: ${fmt(state.settings.et, 'jahr')}${state.settings.geboren ? '' : ` (heute SSW ${s.label})`}`;
    const teile = P.gruppen.map((g) => ({ t: g.t, xs: g.o.filter(([id]) => p[id]).map(([, t]) => t) })).filter((g) => g.xs.length);
    const notiz = P.felder.filter(([id]) => n[id]).map(([id, t]) => ({ t, v: n[id] }));
    return { kopfz, teile, notiz };
  }
  function vPlanZeigen() {
    const { kopfz, teile, notiz } = planText();
    return `<div class="noprint">${kopf('Unser Geburtsplan')}</div><div class="card plan-blatt"><h2>${esc(kopfz.split('\n')[0])}</h2><p class="small muted">${esc(kopfz.split('\n')[1])}</p>
      ${teile.length || notiz.length ? '' : '<p class="muted">Noch nichts angekreuzt.</p>'}
      ${teile.map((g) => `<h3>${esc(g.t)}</h3><ul>${g.xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}
      ${notiz.map((x) => `<h3>${esc(x.t)}</h3><p>${esc(x.v)}</p>`).join('')}
      <p class="small muted">Das sind unsere Wünsche. Wenn es medizinisch nötig ist, vertrauen wir auf euer Team und bitten darum, informiert zu werden.</p></div>
      <div class="grid2 noprint"><button class="btn sec" data-act="plandruck">Drucken / PDF</button><button class="btn" data-act="planteilen">Teilen</button></div>`;
  }

  /* ---------- Baby-Tracker ---------- */
  const BT = { stillen: 'Stillen', flasche: 'Fläschchen', windel: 'Windel', schlaf: 'Schlaf' };
  const SEITE = { l: 'links', r: 'rechts', b: 'beide' };
  const dauer = (ms) => { const m = Math.round(ms / 60000); return m < 60 ? `${m} Min.` : `${Math.floor(m / 60)} h ${m % 60} Min.`; };
  const tagVon = (ms) => L.todayStr(new Date(ms));
  function babyStand() {
    const log = state.babylog || [], jetzt = Date.now(), t = L.todayStr();
    const mahl = log.find((x) => x.typ === 'stillen' || x.typ === 'flasche');
    const letzteSeite = (log.find((x) => x.typ === 'stillen' && x.seite) || {}).seite;
    const heute = log.filter((x) => tagVon(x.s) === t);
    return {
      mahl, seiteNaechste: letzteSeite === 'l' ? 'r' : letzteSeite === 'r' ? 'l' : '',
      seitVor: mahl ? jetzt - (mahl.e || mahl.s) : null,
      mahlzeiten: heute.filter((x) => x.typ === 'stillen' || x.typ === 'flasche').length,
      ml: heute.filter((x) => x.typ === 'flasche').reduce((a, x) => a + (x.ml || 0), 0),
      nass: heute.filter((x) => x.typ === 'windel' && x.w !== 'voll').length, voll: heute.filter((x) => x.typ === 'windel' && x.w !== 'nass').length,
      schlaf: heute.filter((x) => x.typ === 'schlaf' && x.e).reduce((a, x) => a + x.e - x.s, 0),
    };
  }
  function babyKnoepfe() {
    const a = state.babyAktiv, b = babyStand();
    if (a) return `<div class="card baby-aktiv"><div class="kpi-l">${BT[a.typ]}${a.seite ? ' ' + SEITE[a.seite] : ''} läuft seit ${uhr(a.s)}</div><div class="kpi" id="blive">${L.fmtDauer((Date.now() - a.s) / 1000)}</div>
      ${a.typ === 'stillen' ? `<div class="chips">${['l', 'r'].map((x) => `<button class="chip${a.seite === x ? ' on' : ''}" data-act="bseite" data-v="${x}">${SEITE[x]}</button>`).join('')}</div>` : ''}
      <div class="grid2" style="margin-top:10px"><button class="btn" data-act="bstop">${ic('stop')} Fertig</button><button class="btn ghost" data-act="babbruch">Verwerfen</button></div></div>`;
    return `<div class="card"><div class="small muted" style="margin-bottom:8px">${b.mahl ? `Letzte Mahlzeit vor <b>${dauer(b.seitVor)}</b> (${BT[b.mahl.typ]}${b.mahl.seite ? ', ' + SEITE[b.mahl.seite] : ''}${b.mahl.ml ? ', ' + b.mahl.ml + ' ml' : ''})${b.seiteNaechste ? ` · nächstes Mal <b>${SEITE[b.seiteNaechste]}</b>` : ''}` : 'Noch nichts eingetragen.'}</div>
      <div class="grid2"><button class="btn${b.seiteNaechste === 'l' ? '' : ' sec'}" data-act="bstart" data-t="stillen" data-v="l">${ic('play')} Stillen links</button><button class="btn${b.seiteNaechste === 'r' ? '' : ' sec'}" data-act="bstart" data-t="stillen" data-v="r">${ic('play')} Stillen rechts</button></div>
      <div class="grid2" style="margin-top:8px"><div class="field" style="margin:0"><input type="number" id="b-ml" inputmode="numeric" min="5" max="500" step="5" placeholder="ml"></div><button class="btn sec" data-act="bflasche">Fläschchen</button></div>
      <div class="grid3" style="margin-top:8px"><button class="btn sec" data-act="bwindel" data-v="nass">Windel nass</button><button class="btn sec" data-act="bwindel" data-v="voll">Windel voll</button><button class="btn sec" data-act="bwindel" data-v="beides">beides</button></div>
      <button class="btn sec full" style="margin-top:8px" data-act="bstart" data-t="schlaf" data-v="">${ic('play')} Schlaf startet</button></div>`;
  }
  function vBaby() {
    const log = state.babylog || [], b = babyStand();
    const tage = []; log.slice(0, 80).forEach((x) => { const d = tagVon(x.s); let g = tage.find((y) => y.d === d); if (!g) tage.push(g = { d, xs: [] }); g.xs.push(x); });
    const zeile = (x) => `<div class="row"><div><b>${uhr(x.s)}${x.e ? '–' + uhr(x.e) : ''}</b> ${BT[x.typ]}${x.seite ? ' ' + SEITE[x.seite] : ''}${x.ml ? ' · ' + x.ml + ' ml' : ''}${x.w ? ' · ' + x.w : ''}${x.e ? ` <span class="small muted">(${dauer(x.e - x.s)})</span>` : ''}</div><button class="x-sm" data-act="bdel" data-id="${x.id}" aria-label="löschen">${ic('close', 'i sm')}</button></div>`;
    return kopf('Baby-Tracker') + (state.settings.geboren ? '' : '<div class="card tip small">Der Tracker ist für die Zeit nach der Geburt. Sobald ihr unter Mehr das Geburtsdatum eintragt, erscheint er auch auf der Startseite.</div>') + babyKnoepfe() + `
      <div class="card"><h2>Heute</h2><div class="grid3 center"><div><div class="kpi">${b.mahlzeiten}</div><div class="small muted">Mahlzeiten${b.ml ? '<br>' + b.ml + ' ml' : ''}</div></div><div><div class="kpi">${b.nass}/${b.voll}</div><div class="small muted">Windeln nass/voll</div></div><div><div class="kpi">${b.schlaf ? dauer(b.schlaf).replace(' Min.', 'm') : '0'}</div><div class="small muted">Schlaf</div></div></div></div>
      ${tage.map((g) => `<h3>${g.d === L.todayStr() ? 'Heute' : fmt(g.d)}</h3><div class="card">${g.xs.map(zeile).join('')}</div>`).join('')}
      <p class="small muted center">Wird beim Abgleich mit dem anderen Handy geteilt. Bei Fragen zu Trinkmenge oder Gewicht: Hebamme oder Kinderärztin.</p>`;
  }
  const TAG_MAX = 864e5 - 60000;   // länger als ein Tag ist ein vergessener Timer
  function babyEintrag(x) { if (x.e && x.e - x.s > TAG_MAX) x.e = x.s + TAG_MAX; state.babylog = [Object.assign({ id: uid(), e: 0, seite: '', ml: 0, w: '' }, x)].concat(state.babylog || []).sort((a, b) => b.s - a.s); }

  /* ---------- Essen & Nährstoffe ---------- */
  const quellen = (q) => !q || !q.length ? '' : `<div class="small muted q">Quelle: ${q.map((x) => `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a>`).join(' · ')}</div>`;
  function praepAktiv() {
    const id = state.settings.praep;
    if (!id) return null;
    if (id === 'eigen') { const e = state.settings.praepEigen || {}; return { id: 'eigen', name: e.name || 'Eigenes Präparat', dosis: 'laut Packung', w: e.w || {} }; }
    return PR.liste.find((p) => p.id === id) || null;
  }
  function meineSupps() {
    const k = state.settings.kost || 'alles', fs = state.settings.fisch || 'ja', w = st().weeks, pr = praepAktiv(), weg = pr ? PR.ersetzt(pr) : [];
    const pass = (x) => x.fuer === 'alle' || (x.fuer === 'vegan' && k === 'vegan') || (x.fuer === 'fischSelten' && (fs === 'selten' || k !== 'alles'));
    if (pr) { const r = meineSuppsOhne(k, fs, w, pass); return { taeglich: [{ id: 'praep', t: pr.name, menge: pr.dosis || 'laut Packung', text: weg.length ? 'Enthält schon ' + weg.map((i) => E.supplemente.find((x) => x.id === i).t).join(', ') + ', die musst du nicht extra nehmen.' : 'Dein Präparat laut Packung.', q: [] }].concat(r.taeglich.filter((x) => !weg.includes(x.id))), vorbei: r.vorbei, wennNoetig: r.wennNoetig.filter((x) => !weg.includes(x.id)) }; }
    return meineSuppsOhne(k, fs, w, pass);
  }
  function meineSuppsOhne(k, fs, w, pass) {
    return { taeglich: E.supplemente.filter((x) => pass(x) && !(x.bis != null && w > x.bis)), vorbei: E.supplemente.filter((x) => pass(x) && x.bis != null && w > x.bis), wennNoetig: E.supplemente.filter((x) => !pass(x)) };
  }
  function vPraep(k, fs) {
    const pr = praepAktiv(), id = state.settings.praep || '', e = state.settings.praepEigen || { w: {} };
    const opts = '<option value="">Keins oder noch nicht gewählt</option>' + PR.liste.map((p) => `<option value="${esc(p.id)}"${p.id === id ? ' selected' : ''}>${esc(p.name)}</option>`).join('') + `<option value="eigen"${id === 'eigen' ? ' selected' : ''}>Anderes, selbst eintragen</option>`;
    const eigen = id !== 'eigen' ? '' : `<div class="field"><span class="fl">Name</span><input type="text" data-pe="name" maxlength="60" value="${esc(e.name || '')}" placeholder="z. B. von der Packung"></div><p class="small muted">Werte pro Tag von der Packung eintragen, leer lassen wenn nicht drin.</p><div class="grid3">${PR.FELDER.map(([f, t, u]) => `<label class="field"><span class="fl">${esc(t)} (${u})</span><input type="number" inputmode="decimal" min="0" max="100000" step="any" data-pe="${f}" value="${e.w && e.w[f] != null ? esc(String(e.w[f])) : ''}"></label>`).join('')}</div>`;
    const sym = { ok: ic('check'), info: '<span class="pr-i">i</span>', warn: ic('alert') };
    const werte = pr ? PR.bewerten(pr, { kost: k, fisch: fs, w: st().weeks }) : [], acht = werte.filter((r) => r.s === 'warn'), rest = werte.filter((r) => r.s !== 'warn');
    const tab = (xs) => `<div class="pr-tab">${xs.map((r) => `<div class="pr-z ${r.s}"><div class="pr-s">${sym[r.s]}</div><div><b>${esc(r.name)}</b> <span class="muted small">${r.wert ? esc(String(r.wert).replace('.', ',')) + ' ' + r.einheit : r.leer}</span><div class="small">${esc(r.t)}</div></div></div>`).join('')}</div>`;
    const bew = !pr ? '' : `${acht.length ? tab(acht) : ''}${rest.length ? `<details data-k="praep"><summary class="small muted">${acht.length ? 'Alle anderen Werte' : 'Keine Warnungen. Alle Werte'} (${rest.length})</summary>${tab(rest)}</details>` : ''}${pr.phase ? `<p class="small muted">Gedacht für: ${esc(pr.phase)} · Dosis: ${esc(pr.dosis || '')}</p>` : ''}${pr.u ? `<p class="small muted">Werte laut Hersteller (Stand Dezember 2026), Packung prüfen, Rezepturen ändern sich. <a href="${esc(pr.u)}" target="_blank" rel="noopener">Quelle</a></p>` : ''}`;
    return `<h3>${papa() ? 'Ihr Präparat' : 'Dein Präparat'}</h3><div class="card"><select id="praepsel" class="full">${opts}</select>${eigen}${bew}${!pr ? '<p class="small muted">Wähl aus, was du nimmst. Die App vergleicht es mit der Studienlage und hakt danach nur noch eine Kapsel ab.</p>' : ''}</div>`;
  }
  function einnahmeHeute() { const t = L.todayStr(), e = state.einnahme || {}; return e.d === t ? e.ok || {} : {}; }
  function vEssen() {
    const s = st(), w = s.weeks, geb = !!state.settings.geboren, k = state.settings.kost || 'alles', fs = state.settings.fisch || 'ja';
    const jetzt = geb ? null : E.phasen.find((p) => w >= p.von && w <= p.bis) || E.phasen[E.phasen.length - 1];
    const ms = meineSupps(), ok = einnahmeHeute();
    const chips = (id, wert, opts) => `<div class="chips" data-essen="${id}">${opts.map(([v, t]) => `<button class="chip${wert === v ? ' on' : ''}" data-act="essenset" data-k="${id}" data-v="${v}">${t}</button>`).join('')}</div>`;
    const supp = (x, haken) => `<div class="supp"><div class="supp-k">${haken && !papa() ? `<input type="checkbox" data-act="einnahme" data-v="${x.id}" ${ok[x.id] ? 'checked' : ''} aria-label="${esc(x.t)} heute genommen">` : ''}<div><b>${esc(x.t)}</b> <span class="badge">${esc(x.menge)}</span><p class="small">${esc(x.text)}</p>${x.studien ? `<p class="small studie"><b>Studienlage:</b> ${esc(x.studien)}</p>` : ''}${quellen(x.q)}</div></div></div>`;
    const klapp = (k2, t2, sub2, inhalt) => `<details class="fach" data-k="${k2}"><summary><span><b>${t2}</b><span class="small muted">${sub2}</span></span></summary><div class="innen">${inhalt}</div></details>`;
    const portionen = E.portionen.length ? `<div class="card">${E.portionen.map((p) => `<div class="row"><div><b>${esc(p.t)}</b><div class="menge">${esc(p.menge)}</div><div class="small muted">${esc(p.bsp)}${p.grund ? ' · ' + esc(p.grund) : ''}</div></div></div>`).join('')}${quellen([...new Map(E.portionen.flatMap((p) => p.q).map((q) => [q.u, q])).values()])}</div>` : '';
    const naehr = E.naehrstoffe.length ? `${E.naehrstoffe.map((n) => `<div class="card"><b>${esc(n.t)}</b>${n.menge ? ` <span class="badge">${esc(n.menge)}</span>` : ''}<p class="small">${esc(n.text)}</p>${n.studien ? `<p class="small studie"><b>Studienlage:</b> ${esc(n.studien)}</p>` : ''}${quellen(n.q)}</div>`).join('')}` : '';
    const stillK = E.stillzeit.map((n) => `<div class="card"><b>${esc(n.t)}</b><p class="small">${esc(n.text)}</p>${quellen(n.q)}</div>`).join('');
    const still = !E.stillzeit.length ? '' : geb ? `<h3>Jetzt in der Stillzeit</h3>${stillK}` : klapp('still', 'Später in der Stillzeit', 'Was sich dann ändert', stillK);
    const zeit = `<div class="zeitleiste">${E.phasen.map((p) => `<div class="zl${jetzt === p ? ' jetzt' : ''}${!geb && w > p.bis ? ' vorbei' : ''}"><div class="zl-k"><b>${esc(p.t)}</b> <span class="small muted">${esc(p.kurz)}</span>${jetzt === p ? ' <span class="badge">jetzt</span>' : ''}</div><p class="small"><b>Kalorien:</b> ${esc(p.kcal)}</p><ul class="small">${p.punkte.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${quellen(p.q)}</div>`).join('')}</div>`;
    return kopf('Essen & Nährstoffe') + `
      ${jetzt ? `<div class="card tip"><div class="kpi-l">Jetzt, SSW ${s.label}</div><b>${esc(jetzt.kcal)}</b><ul class="small">${jetzt.punkte.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      ${geb ? still : `<h3>${papa() ? 'Ihre Nährstoffe' : 'Deine Nährstoffe'}${!papa() && ms.taeglich.length ? ` <span class="badge${ms.taeglich.every((x) => ok[x.id]) ? ' ok' : ''}">heute ${ms.taeglich.filter((x) => ok[x.id]).length} von ${ms.taeglich.length}</span>` : ''}</h3>
      <div class="card">${ms.taeglich.map((x) => supp(x, true)).join('') || '<p class="small muted">Keine täglichen Ergänzungen nötig.</p>'}</div>
      ${vPraep(k, fs)}`}
      <div class="card"><h2>${papa() ? 'Wie isst sie?' : 'Wie isst du?'}</h2>${chips('kost', k, [['alles', 'Alles'], ['vegetarisch', 'Vegetarisch'], ['vegan', 'Vegan']])}${k !== 'vegan' ? `<div class="small muted" style="margin:10px 0 6px">Fisch</div>${chips('fisch', fs, [['ja', '1 bis 2 Mal pro Woche'], ['selten', 'Selten oder nie']])}` : ''}</div>
      <h3>Nachschlagen</h3>
      ${klapp('meiden', 'Meiden', 'Was jetzt nicht auf den Teller soll', `<div class="card">${E.meiden.map(([a, b]) => `<div class="row"><div><b>${esc(a)}</b><div class="small muted">${esc(b)}</div></div></div>`).join('')}${quellen(E.meidenQ)}</div>`)}
      ${portionen ? klapp('teller', 'Was am Tag auf den Teller kommt', 'Portionen mit Beispielen', portionen) : ''}
      ${geb ? '' : klapp('noetig', 'Nur wenn nötig', 'Was nicht jede braucht', `<div class="card">${ms.wennNoetig.map((x) => supp(x, false)).join('')}${ms.vorbei.map((x) => supp(x, false)).join('')}</div>
      <p class="small muted">Kein Präparat ohne Rücksprache: Ärztin, Hebamme oder Apotheke sagen dir, was zu deinen Blutwerten passt.</p>`)}
      ${klapp('zeit', 'Wann der Körper was braucht', 'Vom Anfang bis zur Geburt', zeit)}
      ${naehr ? klapp('naehr', 'Weitere Nährstoffe', 'Mit Studienlage und Quellen', naehr) : ''}
      ${geb ? '' : still}
      <button class="btn ghost full" data-act="tool" data-v="frag" style="margin-top:8px">${ic('chat')} Zu einem Lebensmittel fragen</button>
      <p class="small muted center">Kein Medizinprodukt. Allgemeine Empfehlungen, keine persönliche Beratung.</p>`;
  }

  /* ---------- Fragebot ---------- */
  const START = ['sushi', 'koffein', 'rohmilch', 'sport', 'fliegen', 'klinik', 'mutterschutz', 'papamonat'];
  function botAntwort(frage) {
    if (!botIdx) botIdx = B.index(W);
    const out = { frage, notfall: B.notfall(frage), abs: B.absicht(frage), res: B.suche(botIdx, frage, 4) };
    out.ok = out.res.length && out.res[0].s >= 2.4;
    return out;
  }
  function eintragHtml(e) {
    return `<div class="bot-a"><b>${esc(e.f)}</b><p>${esc(e.a)}</p>${(e.q || []).length ? `<div class="small muted">Quelle: ${e.q.map((q) => `<a href="${esc(q.u)}" target="_blank" rel="noopener">${esc(q.t)}</a>`).join(' · ')}</div>` : ''}</div>`;
  }
  function absichtHtml(a) {
    const s = st();
    if (a.typ === 'stand') return `<div class="bot-a"><p>Heute ist <b>SSW ${s.label}</b> (${s.ssw}. Woche). Bis zum Termin am ${fmt(state.settings.et, 'jahr')} sind es noch <b>${Math.max(0, s.left)} Tage</b>.</p></div>`;
    const w = a.typ === 'woche' ? a.w : s.weeks, x = D.woche(w);
    if (!x) return '';
    return `<div class="bot-a"><b>SSW ${Math.max(4, Math.min(42, w))}+0 bis +6${a.typ === 'woche' ? '' : ' (jetzt)'}</b><p>${babyName()} ist ca. ${laengeStr(x.cm)} groß${x.g ? ` und wiegt ${gewichtStr(x.g)}` : ''}, so groß wie ${esc(x.vgl)}. ${esc(x.baby)}</p><button class="btn ghost sm" data-act="botwoche" data-v="${w}">Ganze Woche ansehen ›</button></div>`;
  }
  function vFrag() {
    const verlauf = chat.map((c) => {
      const o = c.o;
      const rot = o.notfall ? `<div class="bot-not">${ic('alert')} <div><b>Bei Blutung, Fruchtwasser, weniger Kindsbewegungen, starken Schmerzen oder Fieber: sofort Kreißsaal anrufen oder hinfahren. Notruf 144.</b><div class="small">Lieber einmal zu viel als zu spät, dafür ist der Kreißsaal da.</div>${anrufKnoepfe(true)}</div></div>` : '';
      const abs = o.abs ? absichtHtml(o.abs) : '';
      const haupt = o.ok ? eintragHtml(o.res[0].e) : (abs ? '' : `<div class="bot-a"><p>Dazu habe ich keine geprüfte Antwort. Frag am besten deine Ärztin oder Hebamme. Soll ich die Frage für den nächsten Termin notieren?</p><button class="btn ghost sm" data-act="botnotiz" data-v="${esc(o.frage)}">${ic('ask')} Zu „Fragen an die Ärztin“</button></div>`);
      const mehr = o.res.slice(o.ok ? 1 : 0, o.ok ? 4 : 3).filter((r) => r.s >= 1.2);
      return `<div class="bot-q">${esc(o.frage)}</div>${rot}${abs}${haupt}${mehr.length ? `<div class="small muted bot-l">${o.ok ? 'Passt vielleicht auch:' : 'Meintest du:'}</div><div class="chips bot-chips">${mehr.map((r) => `<button class="chip" data-act="botid" data-v="${esc(r.e.id)}">${esc(r.e.f)}</button>`).join('')}</div>` : ''}`;
    }).join('');
    const chips = `<div class="chips bot-chips">${START.map((k) => W.find((e) => e.id.includes(k))).filter(Boolean).slice(0, 6).map((e) => `<button class="chip" data-act="botid" data-v="${esc(e.id)}">${esc(e.f)}</button>`).join('')}</div>`;
    const start = chat.length ? '' : `<div class="card tip small">Ich antworte nur mit geprüftem Wissen aus offiziellen Quellen (gesundheit.gv.at, AGES, Sozialministerium, oesterreich.gv.at, Fachgesellschaften). Ersetzt keine Ärztin und keine Hebamme. Deine Fragen bleiben auf dem Handy.</div>${chips}`;
    return kopf('Frag nach') + `<div id="botv">${start}${verlauf}</div>
      <div class="bot-in"><input type="text" id="botf" maxlength="500" placeholder="z. B. Darf ich Sushi essen?" autocomplete="off" enterkeyhint="send"><button class="btn" data-act="botask" aria-label="Fragen">${ic('chat')}</button></div>
      ${chat.length ? `<h3>Andere Fragen</h3>${chips}<button class="btn ghost full" data-act="botneu">Verlauf leeren</button>` : ''}
      <p class="small muted center">${W.length} geprüfte Antworten · Kein Medizinprodukt</p>`;
  }
  function botFrage(frage, eintrag) {
    const o = eintrag ? { frage, notfall: B.notfall(eintrag.f), abs: null, ok: true, res: [{ e: eintrag, s: 99 }] } : botAntwort(frage);
    chat.push({ o }); if (chat.length > 30) chat.shift();
    render();
    const v = document.querySelectorAll('#botv .bot-q'); if (v.length) v[v.length - 1].scrollIntoView({ block: 'start' });
  }

  function vRechner() {
    const ws = Array.from({ length: 43 }, (_, i) => `<option value="${i}"${i === 20 ? ' selected' : ''}>${i}+0</option>`).join('');
    return kopf('Datumsrechner') + `<div class="card"><h2>Welche SSW an einem Tag?</h2><p class="small muted">Für Urlaub, Hochzeit, Firmenfeier oder Dienstreise.</p>
      <div class="field"><span class="fl">Datum</span><input type="date" id="rc-d" value="${L.addDays(L.todayStr(), 30)}"></div><div id="rc-r" class="tip card"></div></div>
      <div class="card"><h2>Wann ist welche Woche?</h2><div class="field"><span class="fl">SSW</span><select id="rc-w">${ws}</select></div><div id="rc-w-r" class="tip card"></div></div>`;
  }
  function bindRechner() {
    const et = state.settings.et, TRI = ['', '1. Drittel', '2. Drittel', '3. Drittel'];
    const a = () => {
      const d = $('#rc-d').value, r = $('#rc-r'); if (!d) { r.innerHTML = 'Bitte ein Datum wählen.'; return; }
      const s = L.status(et, d);
      if (s.day < 0) r.innerHTML = `Am ${fmt(d, 'jahr')} hatte die Schwangerschaft noch nicht begonnen.`;
      else if (s.left < -14) r.innerHTML = `Am ${fmt(d, 'jahr')} ist ${babyName()} längst da: rechnerisch ${Math.floor(-s.left / 7)} Wochen nach dem Termin.`;
      else r.innerHTML = `Am <b>${fmt(d, 'jahr')}</b>: <b>SSW ${s.label}</b> (${TRI[s.tri]})<br>${s.left > 0 ? `noch ${s.left} Tage bis zum Termin` : s.left === 0 ? 'Das ist der Geburtstermin.' : `${-s.left} Tage nach dem Termin`}${s.weeks >= 36 && s.left > -14 ? '<br><span class="small">Ab 36+0 lieber nicht weit weg von der Klinik.</span>' : ''}`;
    };
    const b = () => { const w = Number($('#rc-w').value), von = L.dateAt(et, w, 0); $('#rc-w-r').innerHTML = `<b>${w}+0</b> ist am <b>${fmt(von, 'jahr')}</b><br>${w}+0 bis ${w}+6: ${fmt(von, 'kurz')} – ${fmt(L.addDays(von, 6), 'kurz')} (${rel(L.diff(L.todayStr(), von))})`; };
    $('#rc-d').oninput = a; $('#rc-w').onchange = b; a(); b();
  }
  /* ---------- Arzttermin: Fragen mit Antworten, dazu was seit dem letzten Termin war ---------- */
  function vFragen() {
    const t = L.todayStr(), offen = state.fragen.filter((f) => !f.done), fertig = state.fragen.filter((f) => f.done);
    const e = ekpListe().filter((x) => x.datum);
    const kommt = e.filter((x) => x.datum >= t && !x.done).map((x) => ({ d: x.datum, t: x.t })).concat(state.termine.filter((x) => x.datum >= t).map((x) => ({ d: x.datum, t: x.t, z: x.zeit }))).sort((a, b) => (a.d + (a.z || '') < b.d + (b.z || '') ? -1 : 1))[0];
    const frage = (f) => `<div class="frage"><div class="row check"><input type="checkbox" data-act="fqdone" data-id="${f.id}" ${f.done ? 'checked' : ''} aria-label="besprochen"><span style="flex:1;min-width:0;overflow-wrap:anywhere"><b>${esc(f.t)}</b></span><button class="x-sm" data-act="fqdel" data-id="${f.id}" aria-label="löschen">${ic('close', 'i sm')}</button></div>
      <textarea data-fa="${f.id}" rows="2" maxlength="1000" placeholder="Antwort notieren" aria-label="Antwort">${esc(f.a || '')}</textarea></div>`;
    return kopf('Arzttermin') + `
      <div class="card row" data-act="tool" data-v="termine"><div>${ic('cal')} <b>${kommt ? esc(kommt.t) : 'Noch kein Termin mit Datum'}</b><div class="small muted">${kommt ? fmt(kommt.d) + (kommt.z ? ', ' + kommt.z : '') + ' · ' + rel(L.diff(t, kommt.d)) : 'Unter Termine & Fristen eintragen'}</div></div><span class="muted">›</span></div>
      ${gynKarte()}
      <h3>Fragen${offen.length ? ` <span class="badge">${offen.length} offen</span>` : ''}</h3>
      <div class="card">${offen.map(frage).join('') || '<p class="muted small">Keine offenen Fragen.</p>'}
        <div class="grid2" style="grid-template-columns:1fr auto;margin-top:12px"><input type="text" id="fq" maxlength="500" placeholder="Neue Frage"><button class="btn" data-act="fqadd">Notieren</button></div>
        <p class="small muted" style="margin:10px 0 0">Antworten speichern von selbst${geteilt() ? ' und kommen mit dem Abgleich aufs andere Handy' : ''}. Besprochene Fragen abhaken.</p></div>
      ${vSeitTermin(e, t)}
      ${fertig.length ? `<details class="aufklapp"><summary><h3>Besprochen (${fertig.length})</h3></summary><div class="card">${fertig.slice().reverse().map(frage).join('')}</div></details>` : ''}
      <p class="small muted">Bei Warnzeichen nicht auf den Termin warten, sondern gleich anrufen.</p>${warnZeile()}`;
  }
  function vSeitTermin(e, t) {
    if (papa()) return '<p class="small muted">Beschwerden und Gewicht bleiben privat auf ihrem Handy.</p>';
    const letzter = e.map((x) => x.datum).filter((d) => d < t).sort().pop(), ab = letzter || L.addDays(t, -28);
    const tage = Object.keys(state.tagebuch).filter((d) => d >= ab && d <= t).sort().reverse(), zahlen = {};
    tage.forEach((d) => (state.tagebuch[d].sym || []).forEach((x) => { zahlen[x] = (zahlen[x] || 0) + 1; }));
    const sym = Object.entries(zahlen).sort((a, b) => b[1] - a[1]), notizen = tage.filter((d) => state.tagebuch[d].notiz);
    const g = state.gewicht.slice().sort((a, b) => (a.d < b.d ? -1 : 1)).pop(), pr = praepAktiv();
    const gz = g ? `${zahl(g.kg)} kg am ${fmt(g.d, 'kurz')}${state.settings.startKg ? ` (${g.kg >= state.settings.startKg ? '+' : ''}${zahl(g.kg - state.settings.startKg)} kg seit Beginn)` : ''}` : '';
    const zeile = (k, v) => `<div class="row"><div><div class="kpi-l">${k}</div><div>${v}</div></div></div>`;
    return `<h3>${letzter ? 'Seit dem letzten Termin am ' + fmt(letzter, 'kurz') : 'Die letzten 4 Wochen'}</h3><div class="card">
      ${zeile('Beschwerden', sym.length ? sym.map(([x, n]) => `<span class="badge">${esc(x)}: ${n} ${n === 1 ? 'Tag' : 'Tage'}</span>`).join(' ') : '<span class="muted small">Nichts im Tagebuch eingetragen.</span>')}
      ${gz ? zeile('Gewicht', gz) : ''}${pr ? zeile('Präparat', esc(pr.name)) : ''}
      ${notizen.length ? `<details style="margin-top:10px"><summary class="small muted">${notizen.length} ${notizen.length === 1 ? 'Notiz' : 'Notizen'} aus dem Tagebuch</summary>${notizen.map((d) => `<p class="small"><b>${fmt(d, 'kurz')}:</b> ${esc(state.tagebuch[d].notiz)}</p>`).join('')}</details>` : ''}
      <button class="btn ghost full" data-act="tool" data-v="tagebuch" style="margin-top:8px">${ic('book')} Zum Tagebuch</button>
      <p class="small muted" style="margin:10px 0 0">Dieser Teil bleibt nur auf deinem Handy.</p></div>`;
  }

  function vListe(id) {
    const L2 = D.listen[id], h = state.haken[id] || {}, eig = state.eigeneItems[id] || [];
    const alle = Object.values(L2.gruppen).flat().concat(eig);
    const n = alle.filter((x) => h[x]).length;
    const item = (x, own) => `<div class="row check"><input type="checkbox" data-act="haken" data-l="${id}" data-v="${esc(x)}" ${h[x] ? 'checked' : ''}><span class="${h[x] ? 'done' : ''}">${esc(x)}</span>${own ? `<button class="x-sm" data-act="itemdel" data-l="${id}" data-v="${esc(x)}">${ic('close', 'i sm')}</button>` : ''}</div>`;
    return kopf(L2.t) + `<div class="card"><div class="kpi-l">Erledigt</div><div class="kpi">${n} / ${alle.length}</div><div class="bar"><i style="width:${(n / alle.length) * 100}%"></i></div></div>
      ${Object.entries(L2.gruppen).map(([g, xs]) => `<h3>${g}</h3><div class="card">${xs.map((x) => item(x)).join('')}</div>`).join('')}
      <h3>Eigene</h3><div class="card">${eig.map((x) => item(x, true)).join('')}<div class="grid2" style="grid-template-columns:1fr auto;margin-top:8px"><input type="text" id="itemneu" maxlength="200" placeholder="Eigener Punkt"><button class="btn" data-act="itemadd" aria-label="Hinzufügen" data-l="${id}">+</button></div></div>`;
  }

  function vMehr() {
    const s = state.settings, z = (v, icn, t, sub) => `<button class="wz" data-act="tool" data-v="${v}">${ic(icn)}<span><b>${t}</b><span class="small muted">${sub}</span></span><span class="muted" aria-hidden="true">›</span></button>`;
    return `<h1>Mehr</h1>
      <h3>Wer nutzt dieses Handy?</h3><div class="card">${rolleChips('s-ro')}</div>
      <div class="wzl">${z('warn', 'phone', 'Wann soll ich anrufen?', 'Ärztin, Kreißsaal und Rettung')}
      ${z('m-abgleich', 'heart', 'Abgleich mit dem zweiten Handy', SY && SY.code() ? 'Live verbunden' : 'Damit ihr beide dasselbe seht')}
      ${z('m-ssw', 'cal', 'Schwangerschaft und Geburt', s.geboren ? 'geboren am ' + fmt(s.geboren, 'jahr') : 'Termin ' + fmt(s.et, 'jahr'))}
      ${z('m-daten', 'lock', 'Daten und Kalender', 'PIN, Backup, Kalender, Löschen')}</div>
      <p class="small muted center">Babybauch ist kein Medizinprodukt und ersetzt keine Beratung durch Ärztin oder Hebamme. Größen sind Durchschnittswerte.</p>`;
  }
  function vAbgleich() {
    return kopf('Abgleich') + `${syKarte()}${pushKarte()}
      <h3>${SY && SY.code() ? 'Abgleich per Datei (ohne Internet)' : 'Abgleich mit dem zweiten Handy'}</h3><div class="card">
        <p class="small"><b>1.</b> Hier „Senden“ und die Datei dem anderen schicken. <b>2.</b> Dort „Laden“. <b>3.</b> Dann umgekehrt.</p>
        <div class="quick" style="margin:0"><button class="btn sec" data-act="senden">${ic('export')} Senden</button><label class="btn sec">${DATEIFELD}${ic('import')} Laden</label></div>
        <p class="small muted" style="margin:12px 0 0">Gemeinsam: Geburtstermin und Spitzname, Termine, Eltern-Kind-Pass, Fristen, Namen, Checklisten, Fragen, Nummern, Geburtsplan, Baby-Protokoll, „Was dir gerade hilft“. <b>Privat bleiben</b> Tagebuch, Gewicht, Fotos, Tritte und Wehen. Die Datei ist nicht verschlüsselt.${state.abgleich ? `<br>Zuletzt geladen: ${fmt(state.abgleich, 'jahr')}` : ''}</p></div>`;
  }
  function vSchwanger() {
    const s = state.settings;
    return kopf('Schwangerschaft und Geburt') + `
      <h3>Schwangerschaft</h3><div class="card">
        <div class="field" style="margin-top:0"><span class="fl">Geburtstermin (laut Eltern-Kind-Pass)</span><input type="date" id="s-et" value="${s.et}"></div>
        <div class="field"><span class="fl">Spitzname fürs Baby</span><input type="text" id="s-n" value="${esc(s.baby)}" maxlength="24"></div>
        <div class="row"><label for="s-z">Zwillinge</label><input type="checkbox" class="switch" id="s-z" ${s.zwillinge ? 'checked' : ''}></div>
        <button class="btn full" data-act="ssave">Speichern</button></div>
      <h3>Baby ist da</h3><div class="card">
        <div class="field" style="margin-top:0"><span class="fl">Geburtsdatum</span><input type="date" id="s-g" value="${s.geboren || ''}" max="${L.todayStr()}"></div>
        <div class="row"><label for="s-l">Früh-, Mehrlings- oder Kaiserschnittgeburt (12 Wochen Schutzfrist)</label><input type="checkbox" class="switch" id="s-l" ${s.lang ? 'checked' : ''}></div>
        <button class="btn sec full" data-act="gsave">${s.geboren ? 'Ändern' : 'Geburt eintragen'}</button></div>`;
  }
  function vDaten() {
    return kopf('Daten und Kalender') + `
      <h3>Kalender</h3><div class="card"><p class="small">Kalenderdatei mit allen Eltern-Kind-Pass-Fenstern, eigenen Terminen, Fristen und dem Geburtstermin. Im Handy-Kalender öffnen.</p>
        <button class="btn sec full" data-act="ics">${ic('export')} Kalender exportieren (.ics)</button></div>
      <h3>Daten & Datenschutz</h3><div class="card">
        ${hasCrypto ? (cryptoKey ? `<p class="small">${ic('lock')} PIN aktiv, Daten sind verschlüsselt (AES-256). Fotos sind davon ausgenommen.</p><div class="quick" style="margin:0"><button class="btn sec" data-act="lockNow">Jetzt sperren</button><button class="btn ghost" data-act="pinOff">PIN entfernen</button></div>`
          : `<button class="btn sec full" data-act="pinOn">${ic('lock')} PIN festlegen</button>`) : ''}
        <div class="quick" style="margin:12px 0 0"><button class="btn ghost" data-act="backup">Backup speichern</button><label class="btn ghost"><input type="file" accept=".json,application/json" id="restore" hidden>Backup laden</label></div>
        <button class="btn danger full" data-act="wipe" style="margin-top:12px">Alles löschen</button>
        <p class="small muted" style="margin-top:12px">${SY && SY.code() ? 'Kein Konto, keine Werbung. Gemeinsame Daten gehen verschlüsselt über den Live-Abgleich, alles andere liegt nur in diesem Browser.' : 'Kein Konto, kein Server, keine Werbung. Alles liegt nur in diesem Browser.'} Beim Handywechsel: Backup speichern und am neuen Handy laden.</p></div>`;
  }

  /* ---------- Live-Abgleich übers Internet (sync.js, Firebase) ---------- */
  const SY_TXT = { aus: '', bereit: 'Verbinde …', laeuft: 'Gleiche ab …', ok: 'Aktuell', offline: 'Offline, gleicht ab, sobald Internet da ist', fehler: 'Fehler' };
  function syStatus() { const s = SY.status(); return (SY_TXT[s.art] || '') + (s.art === 'ok' && s.zuletzt ? ` (zuletzt ${uhr(s.zuletzt)})` : '') + (s.text ? ': ' + esc(s.text) : '')
    + (s.kaputt ? '<br><button class="btn ghost sm" data-act="sy-ersetzen" style="margin-top:8px">Server-Stand durch meinen ersetzen</button>' : ''); }
  function syKarte() {
    if (!SY || !SY.eingerichtet()) return '';
    const code = SY.code();
    return `<h3>Live-Abgleich übers Internet</h3><div class="card">
      ${code ? `<p class="small">${ic('lock')} Verbunden. Änderungen sind nach ein paar Sekunden auf dem anderen Handy.</p>
        <div class="field"><span class="fl">Familien-Code</span><input type="text" readonly value="${code}" style="font-family:monospace;letter-spacing:1px"></div>
        <p class="small muted" id="sy-st">${syStatus()}</p>
        <div class="quick" style="margin:0"><button class="btn sec" data-act="sy-teilen">${ic('export')} Code teilen</button><button class="btn sec" data-act="sy-jetzt">Jetzt abgleichen</button></div>
        <button class="btn ghost full" data-act="sy-aus" style="margin-top:8px">Live-Abgleich beenden</button>`
      : `<p class="small"><b>1.</b> Auf <b>einem</b> Handy „Code erstellen“. <b>2.</b> Am anderen Handy „Code eingeben“. Danach gleicht sich alles von selbst ab.</p>
        <div class="quick" style="margin:0"><button class="btn sec" data-act="sy-neu">Code erstellen</button><button class="btn sec" data-act="sy-join">Code eingeben</button></div>`}
      <p class="small muted" style="margin:12px 0 0">Ende-zu-Ende verschlüsselt mit eurem Familien-Code: Der Server (Google Firebase) sieht nur Zeichensalat. Wer den Code hat, kann mitlesen, also nur dem Partner geben. Geteilt wird dasselbe wie beim Datei-Abgleich, <b>privat bleiben</b> Tagebuch, Gewicht, Fotos, Tritte und Wehen.</p></div>`;
  }
  function syJoinSheet() {
    sheet('Familien-Code eingeben', `<p class="small">Den Code findest du am anderen Handy unter Mehr → Abgleich.</p>
      <div class="field"><span class="fl">Code (16 Zeichen)</span><input type="text" id="sy-code" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="ABCD-EFGH-JKLM-NPQR" style="font-family:monospace"></div>
      <div class="err" id="sy-err"></div><button class="btn full" id="sy-ok">Verbinden</button>`);
    $('#sy-ok').onclick = async () => {
      const ob = $('#ob-ro .chip.on'); if (!state.settings.et && ob) state.settings.rolle = ob.dataset.v;
      $('#sy-ok').disabled = true; $('#sy-err').textContent = '';
      try { const n = await SY.verbinden($('#sy-code').value); closeSheet(); spaeter = false; render(); toast(n ? `Verbunden: ${n} Angabe${n === 1 ? "" : "n"} übernommen.` : 'Verbunden.'); }
      catch (e) { $('#sy-err').textContent = e.message; $('#sy-ok').disabled = false; }
    };
    setTimeout(() => $('#sy-code').focus(), 50);
  }

  /* ---------- Fotos ---------- */
  async function ladeFotos() {
    const el = $('#fotos'); if (!el) return;
    try {
      const f = (await fotosAlle()).sort((a, b) => (a.d < b.d ? 1 : -1));
      el.innerHTML = f.length ? f.map((x) => `<figure><img src="${x.src}" alt="Bauchfoto SSW ${x.ssw}"><figcaption>SSW ${esc(x.ssw)} · ${fmt(x.d, 'kurz')}<button class="x-sm" data-act="fotodel" data-id="${x.id}" aria-label="löschen">${ic('close', 'i sm')}</button></figcaption></figure>`).join('') : '<p class="muted center small">Noch keine Fotos.</p>';
    } catch (e) { el.innerHTML = '<p class="small muted">Fotos sind in diesem Browser nicht verfügbar.</p>'; }
  }

  /* ---------- Kalender (.ics) ---------- */
  function ics() {
    const p = (s) => s.replace(/-/g, ''), now = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const tx = (s) => String(s).replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
    const ev = [];
    const add = (id, d1, d2, t, desc, zeit) => {
      const lines = ['BEGIN:VEVENT', `UID:${id}@babybauch`, `DTSTAMP:${now}`];
      if (zeit) { const [h, m] = zeit.split(':'); lines.push(`DTSTART:${p(d1)}T${h}${m}00`, `DURATION:PT1H`); }
      else lines.push(`DTSTART;VALUE=DATE:${p(d1)}`, `DTEND;VALUE=DATE:${p(L.addDays(d2 || d1, 1))}`);
      lines.push(`SUMMARY:${tx(t)}`); if (desc) lines.push(`DESCRIPTION:${tx(desc)}`); lines.push('END:VEVENT'); ev.push(lines.join('\r\n'));
    };
    const et = state.settings.et;
    add('et', et, null, `Geburtstermin ${state.settings.baby || ''}`.trim());
    const ms = L.mutterschutz(et); add('ms', ms.start, null, 'Mutterschutz beginnt');
    ekpListe().filter((e) => !e.done).forEach((e) => (e.datum ? add('ekp-' + e.id, e.datum, null, e.t, e.txt) : add('ekp-' + e.id, e.from, e.to, `Zeitraum: ${e.t}`, e.txt)));
    state.termine.forEach((x) => add('t-' + x.id, x.datum, null, x.t, x.notiz, x.zeit));
    D.fristen.filter((f) => !state.fristen[f.id] && f.id !== 'ms').forEach((f) => add('f-' + f.id, fristDatum(f), null, f.t, f.txt));
    const cal = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Babybauch//DE', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Schwangerschaft'].concat(ev, ['END:VCALENDAR']).join('\r\n');
    download('schwangerschaft.ics', cal, 'text/calendar');
  }

  /* ---------- Sheets ---------- */
  function sheet(title, html) {
    const s = $('#sheet'); s.innerHTML = `<div class="in"><div class="hd"><h2>${title}</h2><button class="x" data-close aria-label="Schließen">${ic('close')}</button></div>${html}</div>`; s.hidden = false;
    s.onclick = (e) => { if (e.target === s || e.target.closest('[data-close]')) closeSheet(); };
  }
  function closeSheet() { const s = $('#sheet'); s.hidden = true; s.innerHTML = ''; }
  function terminSheet(id) {
    const x = state.termine.find((t) => t.id === id) || { t: '', datum: L.todayStr(), zeit: '', notiz: '' };
    sheet(id ? 'Termin bearbeiten' : 'Neuer Termin', `<div class="field"><span class="fl">Was?</span><input type="text" id="tm-t" maxlength="200" value="${esc(x.t)}" placeholder="z. B. Hebamme, Geburtsvorbereitung"></div>
      <div class="grid2"><div class="field"><span class="fl">Datum</span><input type="date" id="tm-d" value="${x.datum}"></div><div class="field"><span class="fl">Uhrzeit</span><input type="time" id="tm-z" value="${x.zeit || ''}"></div></div>
      <div class="field"><span class="fl">Notiz</span><input type="text" id="tm-n" maxlength="500" value="${esc(x.notiz || '')}"></div>
      <button class="btn full" id="tm-ok">Speichern</button>${id ? '<button class="btn danger full" id="tm-del" style="margin-top:10px">Löschen</button>' : ''}`);
    $('#tm-ok').onclick = () => {
      const t = $('#tm-t').value.trim(), d = $('#tm-d').value; if (!t || !d) { toast('Bitte Titel und Datum angeben.'); return; }
      const neu = { id: id || uid(), t, datum: d, zeit: $('#tm-z').value, notiz: $('#tm-n').value.trim() };
      state.termine = state.termine.filter((y) => y.id !== neu.id).concat(neu); save(); closeSheet(); render();
    };
    if (id) $('#tm-del').onclick = () => { state.termine = state.termine.filter((y) => y.id !== id); save(); closeSheet(); render(); };
  }
  const wahlChips = (id) => { $(`#${id}`).onclick = (e) => { const x = e.target.closest('.chip'); if (x) $(`#${id}`).querySelectorAll('.chip').forEach((y) => y.classList.toggle('on', y === x)); }; };
  const mitEnter = (feld, knopf) => { $(feld).onkeydown = (e) => { if (e.key === 'Enter') $(knopf).click(); }; setTimeout(() => { const f = $(feld); if (f) f.focus(); }, 50); };
  function aufgabeSheet() {
    sheet('Neue Aufgabe', `<div class="field"><span class="fl">Was ist zu tun?</span><input type="text" id="aneu" maxlength="200" placeholder="z. B. Kinderwagen aussuchen"></div>
      <div class="field"><span class="fl">Wer macht es?</span><div class="chips" id="a-wer"><button class="chip${papa() ? '' : ' on'}" data-v="mama">Mama</button><button class="chip${papa() ? ' on' : ''}" data-v="papa">Papa</button><button class="chip" data-v="beide">Beide</button></div></div>
      <div class="field"><span class="fl">Bis wann (optional)</span><input type="date" id="abis" min="${L.todayStr()}"></div>
      <button class="btn full" id="a-ok">Eintragen</button>`);
    wahlChips('a-wer'); mitEnter('#aneu', '#a-ok');
    $('#a-ok').onclick = () => {
      const tx = $('#aneu').value.trim(); if (!tx) { $('#aneu').focus(); return; }
      state.aufgaben = (state.aufgaben || []).concat({ id: uid(), t: tx, wer: $('#a-wer .on').dataset.v, bis: $('#abis').value || '', done: false }); save(); closeSheet(); neuMitEntwurf(); toast('Aufgabe eingetragen');
    };
  }
  function momentSheet() {
    const t = L.todayStr();
    sheet('Neuer Moment', `<div class="chips" id="mo-ideen">${MOMENT_IDEEN.filter((x) => !(state.momente || []).some((m) => m.t === x)).slice(0, 6).map((x) => `<button class="chip" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      <div class="field"><span class="fl">Was ist passiert?</span><input type="text" id="moneu" maxlength="200"></div>
      <div class="field"><span class="fl">Wann</span><input type="date" id="mod" value="${t}" max="${t}"></div>
      <button class="btn full" id="mo-ok">Festhalten</button>`);
    $('#mo-ideen').onclick = (e) => { const x = e.target.closest('.chip'); if (x) $('#moneu').value = x.dataset.v; };
    $('#moneu').onkeydown = (e) => { if (e.key === 'Enter') $('#mo-ok').click(); };
    $('#mo-ok').onclick = () => {
      const tx = $('#moneu').value.trim(); if (!tx) { $('#moneu').focus(); return; }
      state.momente = (state.momente || []).concat({ id: uid(), t: tx, d: $('#mod').value || t }); save(); closeSheet(); neuMitEntwurf(); toast('Moment festgehalten');
    };
  }
  function ekpSheet(id) {
    const e = ekpListe().find((x) => x.id === id);
    sheet(esc(e.t), `<p class="small muted">${esc(e.txt)}<br>Zeitfenster: SSW ${e.von}–${e.bis}, ${fmt(e.from)} bis ${fmt(e.to)}</p>
      <div class="field"><span class="fl">Vereinbarter Termin</span><input type="date" id="ek-d" value="${e.datum || ''}"></div>
      <button class="btn full" id="ek-ok">Speichern</button>`);
    $('#ek-ok').onclick = () => { state.ekp[id] = Object.assign({}, state.ekp[id], { datum: $('#ek-d').value || null }); save(); closeSheet(); render(); };
  }
  function pinSheet(onOk) {
    sheet('PIN festlegen', `<p class="small">Die PIN verschlüsselt alle Einträge auf diesem Gerät. <b>Ohne PIN kommt niemand mehr an die Daten, auch du nicht.</b> Backup vorher speichern.</p>
      <div class="field"><span class="fl">PIN (mind. 4 Zeichen)</span><input type="password" inputmode="numeric" id="pin1" autocomplete="new-password"></div>
      <div class="field"><span class="fl">Wiederholen</span><input type="password" inputmode="numeric" id="pin2" autocomplete="new-password"></div>
      <div class="err" id="pinerr"></div><button class="btn full" id="pinok">PIN aktivieren</button>`);
    $('#pinok').onclick = async () => {
      const a = $('#pin1').value, b = $('#pin2').value;
      if (a.length < 4) { $('#pinerr').textContent = 'Mindestens 4 Zeichen.'; return; }
      if (a !== b) { $('#pinerr').textContent = 'Die PINs stimmen nicht überein.'; return; }
      $('#pinok').disabled = true; await onOk(a); closeSheet();
    };
  }
  function showLock() {
    const lk = $('#lock');
    lk.innerHTML = `<div class="box"><div class="mark">${ic('lock', 'i xl')}</div><h2>Babybauch ist gesperrt</h2>
      <input type="password" inputmode="numeric" id="unpin" autocomplete="current-password" aria-label="PIN">
      <div class="err" id="unerr"></div><button class="btn full" id="unok">Entsperren</button>
      <button class="btn ghost full" id="unreset" style="margin-top:28px">PIN vergessen? Alles zurücksetzen</button></div>`;
    lk.hidden = false; $('#view').innerHTML = ''; $('#tabs').hidden = true;
    const go = async () => {
      $('#unok').disabled = true;
      try { state = normalize(await decrypt(localStorage.getItem(ENC), $('#unpin').value)); merken(); lk.hidden = true; lk.innerHTML = ''; render(); if (SY) SY.runde(); pushFrisch(); }
      catch (e) { $('#unerr').textContent = 'Falsche PIN.'; $('#unok').disabled = false; $('#unpin').select(); }
    };
    $('#unok').onclick = go; $('#unpin').onkeydown = (e) => { if (e.key === 'Enter') go(); };
    $('#unreset').onclick = () => { if (confirm('Alle Daten auf diesem Gerät endgültig löschen, auch Fotos und den Familien-Code? Das geht nicht rückgängig.')) allesLoeschen(); };
    setTimeout(() => $('#unpin').focus(), 50);
  }

  /* ---------- Ereignisse ---------- */
  window.addEventListener('popstate', () => { if (schweigen) { schweigen--; return; } const z = weg.pop(); if (!z) return; tab = z.tab; tool = z.tool; render(); zurStelle(z); });
  $('#tabs').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; wocheSel = null; zuReiter(b.dataset.tab); };
  $('#view').addEventListener('click', async (ev) => {
    const rolle = ev.target.closest('#s-ro .chip');
    if (rolle) { if (papa() && rolle.dataset.v !== 'papa') pushAus(); state.settings.rolle = rolle.dataset.v; save(); render(); return; }
    const chip = ev.target.closest('#tb-m .chip, #tb-s .chip, #nm-g .chip');
    if (chip) {
      if (chip.closest('#tb-s')) chip.classList.toggle('on');
      else { const was = chip.classList.contains('on'); chip.parentElement.querySelectorAll('.chip').forEach((c) => c.classList.remove('on')); if (!was || chip.closest('#nm-g')) chip.classList.add('on'); }
      return;
    }
    const b = ev.target.closest('[data-act]');
    if (!b) { const z = ev.target.closest('.row.check:not(label)'), h = z && !ev.target.closest('a, button, input, textarea') && z.querySelector('input[type=checkbox]'); if (h) h.click(); return; }   // ganze Zeile hakt ab
    const act = b.dataset.act, id = b.dataset.id;
    const now = Date.now();
    switch (act) {
      case 'goto': if (b.dataset.v === 'termine') oeffne('termine'); else zuReiter(b.dataset.v); break;
      case 'fsok': case 'fsneu': { const t = L.todayStr(); if (!state.fuerSie || state.fuerSie.d !== t) state.fuerSie = { d: t, n: 0, ok: false }; if (act === 'fsok') state.fuerSie.ok = true; else state.fuerSie.n++; save(); neuMitEntwurf(); break; }
      case 'tool': if (b.dataset.v === 'frag') chat = []; oeffne(b.dataset.v); break; // Frag nach startet immer leer
      case 'ulos': laufStarten(b.dataset.v); break;
      case 'uton': ueb().ton = ueb().ton === false; if (ueb().ton) { tonAn(); ton(784); } save(); render(); break;
      case 'upause': if (lauf.rest != null) { lauf.ende = Date.now() + lauf.rest * 1000; lauf.rest = null; if (ueb().ton !== false) tonAn(); wachBleiben(); } else lauf.rest = Math.max(0.5, laufRest()); render(); break;
      case 'uvor': laufSprung(1); break;
      case 'uzur': laufSprung(-1); break;
      case 'ubecken': ueb().becken = b.checked; save(); neuMitEntwurf(); break;
      case 'ustufe': ueb().stufe = +b.dataset.v; save(); neuMitEntwurf(); break;
      case 'kneu': kontaktSheet(null, b.dataset.v); break;
      case 'kedit': kontaktSheet(id); break;
      case 'gp': { state.plan = state.plan || {}; if (b.checked) state.plan[b.dataset.v] = true; else delete state.plan[b.dataset.v]; save(); break; }
      case 'plandruck': window.print(); break;
      case 'planteilen': { const { kopfz, teile, notiz } = planText(); const txt = [kopfz, ...teile.map((g) => `\n${g.t}:\n${g.xs.map((x) => '• ' + x).join('\n')}`), ...notiz.map((x) => `\n${x.t}:\n${x.v}`)].join('\n');
        if (navigator.share) { try { await navigator.share({ title: 'Geburtsplan', text: txt }); } catch (e) { /* abgebrochen */ } } else { try { await navigator.clipboard.writeText(txt); toast('Kopiert'); } catch (e) { toast('Teilen geht hier nicht'); } } break; }
      case 'bstart': { const jetzt = Date.now(), a = state.babyAktiv; if (a) babyEintrag({ typ: a.typ, s: a.s, e: jetzt, seite: a.seite || '' }); state.babyAktiv = { typ: b.dataset.t, s: jetzt, seite: b.dataset.v || '' }; save(); render(); break; }
      case 'bseite': if (state.babyAktiv) { state.babyAktiv.seite = b.dataset.v; save(); render(); } break;
      case 'bstop': { const a = state.babyAktiv; if (a) { babyEintrag({ typ: a.typ, s: a.s, e: Math.max(Date.now(), a.s + 60000), seite: a.seite || '' }); state.babyAktiv = null; save(); render(); toast(Date.now() - a.s > TAG_MAX ? 'Timer lief über 24 Stunden, auf 24 gekürzt. Vergessen? Dann Eintrag löschen.' : BT[a.typ] + ' gespeichert'); } break; }
      case 'babbruch': if (confirm('Laufenden Eintrag verwerfen?')) { state.babyAktiv = null; save(); render(); } break;
      case 'bflasche': { const ml = Math.round(Number($('#b-ml').value)); if (!(ml >= 5 && ml <= 500)) { toast('Bitte Menge in ml eingeben (5 bis 500).'); break; } babyEintrag({ typ: 'flasche', s: Date.now(), ml }); save(); render(); toast(ml + ' ml gespeichert'); break; }
      case 'bwindel': babyEintrag({ typ: 'windel', s: Date.now(), w: b.dataset.v }); save(); render(); toast('Windel gespeichert'); break;
      case 'bdel': if (confirm('Eintrag löschen?')) { state.babylog = state.babylog.filter((x) => x.id !== id); save(); neuMitEntwurf(); } break;
      case 'essenset': state.settings[b.dataset.k] = b.dataset.v; save(); neuMitEntwurf(); break;
      case 'einnahme': { const t = L.todayStr(); if (!state.einnahme || state.einnahme.d !== t) state.einnahme = { d: t, ok: {} }; state.einnahme.ok[b.dataset.v] = b.checked; save(); neuMitEntwurf(); break; }
      case 'botneu': chat = []; render(); break;
      case 'botask': { const f = $('#botf').value.trim(); if (f) botFrage(f); break; }
      case 'botid': { const e = W.find((x) => x.id === b.dataset.v); if (e) botFrage(e.f, e); break; }
      case 'botwoche': wocheSel = Math.max(4, Math.min(42, +b.dataset.v)); zuReiter('woche'); break;
      case 'botnotiz': state.fragen.push({ id: uid(), t: b.dataset.v, done: false }); save(); toast('Notiert unter „Arzttermin“'); break;
      case 'back': if (weg.length) history.back(); else { tool = null; render(); } break;
      case 'wo': { const cur = Math.max(4, Math.min(42, st().weeks)); if (b.dataset.set) wocheSel = +b.dataset.set; else if (b.dataset.v === '0') wocheSel = null; else wocheSel = Math.max(4, Math.min(42, (wocheSel || cur) + +b.dataset.v)); render(); break; }
      case 'ekpdone': state.ekp[id] = Object.assign({}, state.ekp[id], { done: b.checked }); save(); neuMitEntwurf(); break;
      case 'ekpalle': { const xs = ekpFrueher(); if (xs.length && confirm(`${xs.length} frühere Untersuchungen als erledigt abhaken?\n\n${xs.map((x) => '• ' + x.t).join('\n')}`)) { xs.forEach((x) => { state.ekp[x.id] = Object.assign({}, state.ekp[x.id], { done: true }); }); save(); neuMitEntwurf(); toast('Abgehakt, zu finden unter „erledigt“'); } break; }
      case 'ekpdatum': ekpSheet(id); break;
      case 'fristdone': state.fristen[id] = b.checked; save(); neuMitEntwurf(); break;
      case 'termin': terminSheet(id); break;
      case 'ics': ics(); break;
      case 'senden': { const pk = L.paket(state, L.todayStr()); delete pk.werte['gn|push']; delete pk.zeit['gn|push'];   // Anmeldung nie in die unverschlüsselte Datei
        download(`babybauch-abgleich-${papa() ? 'papa' : 'mama'}-${L.todayStr()}.txt`, JSON.stringify(pk), 'text/plain'); break; }
      case 'trittstart': state.trittAktiv = { s: now, n: 0 }; save(); render(); break;
      case 'tritt': state.trittAktiv.n++; if (navigator.vibrate) navigator.vibrate(30);
        if (state.trittAktiv.n >= 10) { state.tritte.push(Object.assign({ e: now }, state.trittAktiv)); const d = (now - state.trittAktiv.s) / 1000; state.trittAktiv = null; toast(`10 Bewegungen in ${L.fmtDauer(d)} geschafft.`); }
        save(); render(); break;
      case 'trittminus': state.trittAktiv.n = Math.max(0, state.trittAktiv.n - 1); save(); render(); break;
      case 'trittstop': if (state.trittAktiv.n > 0) state.tritte.push(Object.assign({ e: now }, state.trittAktiv)); state.trittAktiv = null; save(); render(); break;
      case 'wehe': { const a = state.wehen.find((w) => !w.e); if (a) a.e = now; else state.wehen.push({ s: now }); if (navigator.vibrate) navigator.vibrate(40); save(); render(); break; }
      case 'wehenreset': if (confirm('Wehen-Protokoll leeren?')) { state.wehen = []; save(); render(); } break;
      case 'gstart': state.settings.startKg = Number($('#g-s').value) || null; state.settings.cm = Number($('#g-c').value) || null; save(); render(); break;
      case 'gadd': { const kg = Number(String($('#g-k').value).replace(',', '.')), d = $('#g-d').value; if (!kg || !d) { toast('Bitte Gewicht eingeben.'); break; } state.gewicht = state.gewicht.filter((p) => p.d !== d).concat({ d, kg }); save(); render(); break; }
      case 'gdel': state.gewicht = state.gewicht.filter((p) => p.d !== b.dataset.d); save(); neuMitEntwurf(); break;
      case 'tbsave': {
        const mood = $('#tb-m .on'), sym = [...document.querySelectorAll('#tb-s .on')].map((c) => c.dataset.v), notiz = $('#tb-n').value.trim();
        const t = L.todayStr(); if (!mood && !sym.length && !notiz) delete state.tagebuch[t]; else state.tagebuch[t] = { mood: mood ? mood.dataset.v : null, sym, notiz };
        save(); toast('Gespeichert'); render(); break;
      }
      case 'nmadd': { const n = $('#nm').value.trim(); if (!n) break; state.namen.push({ id: uid(), n, g: $('#nm-g .on') ? $('#nm-g .on').dataset.v : '?', a: 0, b: 0 }); save(); render(); break; }
      case 'vote': { const n = state.namen.find((x) => x.id === id); n[b.dataset.k] = ((n[b.dataset.k] || 0) + 1) % 4; save(); neuMitEntwurf(); break; }
      case 'nmdel': state.namen = state.namen.filter((x) => x.id !== id); save(); neuMitEntwurf(); break;
      case 'wneu': wunschSheet(); break;
      case 'wok': { const x = wunsch(); if (x) { state.planNotiz.wunschok = String(x.s); save(); neuMitEntwurf(); toast(SY && SY.code() ? 'Sie sieht, dass du es machst' : 'Gespeichert, geht beim Abgleich mit'); } break; }
      case 'pu-an': b.disabled = true; try { pushMerken(await BabyPush.einschalten((state.planNotiz || {}).push)); toast('Eingeschaltet'); } catch (e) { toast('Nicht geklappt: ' + e.message); } neuMitEntwurf(); break;
      case 'pu-aus': b.disabled = true; await pushAus(); save(); neuMitEntwurf(); toast('Ausgeschaltet'); break;
      case 'wfertig': wunschWeg(); save(); neuMitEntwurf(); break;
      case 'aneu': aufgabeSheet(); break;
      case 'adone': { const x = (state.aufgaben || []).find((y) => y.id === id); if (x) x.done = b.checked; save(); neuMitEntwurf(); break; }
      case 'adel': state.aufgaben = (state.aufgaben || []).filter((x) => x.id !== id); save(); neuMitEntwurf(); break;
      case 'moneu': momentSheet(); break;
      case 'model': if (confirm('Diesen Moment löschen?')) { state.momente = (state.momente || []).filter((x) => x.id !== id); save(); neuMitEntwurf(); } break;
      case 'fqadd': { const t = $('#fq').value.trim(); if (!t) break; state.fragen.push({ id: uid(), t, done: false }); save(); render(); break; }
      case 'fqdone': state.fragen.find((x) => x.id === id).done = b.checked; save(); neuMitEntwurf(); break;
      case 'fqdel': if ((state.fragen.find((x) => x.id === id) || {}).a && !confirm('Frage samt Antwort löschen?')) break; state.fragen = state.fragen.filter((x) => x.id !== id); save(); neuMitEntwurf(); break;
      case 'haken': { const l = b.dataset.l; state.haken[l] = state.haken[l] || {}; if (b.checked) state.haken[l][b.dataset.v] = true; else delete state.haken[l][b.dataset.v]; save(); neuMitEntwurf(); break; }
      case 'itemadd': { const l = b.dataset.l, t = $('#itemneu').value.trim(); if (!t) break; const da = (D.listen[l] ? Object.values(D.listen[l].gruppen).flat() : ZWEISAM).concat(state.eigeneItems[l] || []);
        if (da.some((x) => x.toLowerCase() === t.toLowerCase())) { toast('Steht schon auf der Liste.'); break; } state.eigeneItems[l] = (state.eigeneItems[l] || []).concat(t); save(); render(); break; }
      case 'itemdel': { const l = b.dataset.l; state.eigeneItems[l] = (state.eigeneItems[l] || []).filter((x) => x !== b.dataset.v); save(); neuMitEntwurf(); break; }
      case 'fotodel': if (confirm('Foto löschen?')) { await fotoDel(id); ladeFotos(); } break;
      case 'ssave': { const et = $('#s-et').value; if (!et || !L.status(et).valid) { toast('Ungültiger Termin.'); break; } Object.assign(state.settings, { et, baby: $('#s-n').value.trim(), zwillinge: $('#s-z').checked }); save(); toast('Gespeichert'); render(); break; }
      case 'gsave': state.settings.geboren = $('#s-g').value || null; state.settings.lang = $('#s-l').checked; save(); toast(state.settings.geboren ? 'Herzlichen Glückwunsch!' : 'Gespeichert'); zuReiter('heute'); break;
      case 'pinOn': pinSheet(async (pin) => { cryptoSalt = crypto.getRandomValues(new Uint8Array(16)); cryptoKey = await deriveKey(pin, cryptoSalt); await save(); toast('PIN aktiv'); render(); }); break;
      case 'pinOff': if (confirm('PIN entfernen? Die Daten liegen dann unverschlüsselt im Browser.')) { cryptoKey = null; cryptoSalt = null; await save(); render(); } break;
      case 'lockNow': notizRaus(); await saveChain; cryptoKey = null; state = fresh(); showLock(); break;
      case 'backup': {
        let fotos = []; try { fotos = await fotosAlle(); } catch (e) { /* ohne Fotos */ }
        download(`babybauch-backup-${L.todayStr()}.json`, JSON.stringify({ app: 'babybauch', state, fotos }), 'application/json'); break;
      }
      case 'sy-neu': if (!confirm('Neuen Familien-Code erstellen? Nur auf EINEM Handy machen, am anderen dann eingeben.')) break;
        b.disabled = true; try { await SY.neu(); toast('Code erstellt. Jetzt am anderen Handy eingeben.'); } catch (e) { toast('Nicht geklappt: ' + e.message); } render(); break;
      case 'sy-join': syJoinSheet(); break;
      case 'sy-teilen': { const c = SY.code(), txt = `Babybauch Familien-Code: ${c}\nIn der App unter Mehr → Abgleich → Code eingeben.`;
        if (navigator.share) navigator.share({ text: txt }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(c).then(() => toast('Code kopiert'), () => {}); break; }
      case 'sy-jetzt': { b.disabled = true; const n = await SY.runde(), s = SY.status();
        toast(s.art === 'ok' ? (n ? `${n} Änderung${n === 1 ? '' : 'en'} übernommen` : 'Alles aktuell') : 'Nicht geklappt: ' + (s.text || 'keine Verbindung')); render(); break; }
      case 'sy-ersetzen': if (confirm('Die Daten am Server passen nicht zu eurem Code (beschädigt oder überschrieben). Mit dem Stand von diesem Handy ersetzen?')) { b.disabled = true; await SY.ersetzen(); toast(SY.status().art === 'ok' ? 'Server-Stand ersetzt' : 'Nicht geklappt: ' + (SY.status().text || 'keine Verbindung')); render(); } break;
      case 'sy-aus': if (confirm('Live-Abgleich auf diesem Handy beenden? Die Daten bleiben hier, sie werden nur nicht mehr abgeglichen.')) { if (papa()) pushAus(); SY.trennen(); render(); } break;
      case 'wipe': if (confirm('Wirklich ALLES löschen (inkl. Fotos)? Das geht nicht rückgängig.')) await allesLoeschen(); break;
    }
  });
  $('#view').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const map = { botf: 'botask', nm: 'nmadd', fq: 'fqadd', itemneu: 'itemadd', 'g-k': 'gadd' };
    const act = map[e.target.id]; if (act) { const b = $(`[data-act="${act}"]`); if (b) b.click(); }
  });
  // Notizfelder speichern schon beim Tippen, sonst geht der Text verloren, wenn man die App ohne „Fertig“ verlässt
  let notizUhr = null;
  const istNotiz = (el) => !!(el.dataset && (el.dataset.gn || el.dataset.fa));
  function notiz(el) {
    const v = el.value.trim().slice(0, 1000);
    if (el.dataset.fa) { const f = state.fragen.find((x) => x.id === el.dataset.fa); if (f) f.a = v; return; }
    state.planNotiz = state.planNotiz || {}; if (v) state.planNotiz[el.dataset.gn] = v; else delete state.planNotiz[el.dataset.gn];
  }
  function notizFertig() { clearTimeout(notizUhr); notizUhr = null; if ($('#lock').hidden) save(); }
  $('#view').addEventListener('input', (e) => { if (!istNotiz(e.target)) return; notiz(e.target); clearTimeout(notizUhr); notizUhr = setTimeout(notizFertig, 700); });
  const notizRaus = () => { if (notizUhr) notizFertig(); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') notizRaus(); });   // vor dem Zuhörer in sync.js, der dann gleich hochlädt
  window.addEventListener('pagehide', notizRaus);
  $('#view').addEventListener('change', async (e) => {
    if (e.target.id === 'praepsel') { state.settings.praep = e.target.value; save(); neuMitEntwurf(); return; }
    const pe = e.target.dataset && e.target.dataset.pe;
    if (pe) { const x = state.settings.praepEigen = state.settings.praepEigen || { w: {} }; x.w = x.w || {}; if (pe === 'name') x.name = e.target.value.trim().slice(0, 60); else { const v = parseFloat(String(e.target.value).replace(',', '.')); if (isFinite(v) && v >= 0) x.w[pe] = v; else delete x.w[pe]; } save(); neuMitEntwurf(); return; }
    if (istNotiz(e.target)) { notiz(e.target); notizFertig(); return; }
    if (e.target.id === 'fotoin' && e.target.files[0]) {
      try {
        const src = await bildVerkleinern(e.target.files[0]), t = L.todayStr();
        await fotoPut({ id: uid(), d: t, ssw: L.status(state.settings.et, t).label, src }); toast('Foto gespeichert'); ladeFotos();
      } catch (err) { toast('Foto konnte nicht gespeichert werden.'); }
    }
    if (e.target.classList.contains('abgleich-in') && e.target.files[0]) {
      const input = e.target;
      try {
        let o; try { o = JSON.parse(await input.files[0].text()); } catch (err) { throw new Error('Keine Abgleich-Datei von Babybauch'); }
        const fremd = L.paketLesen(o), erst = !state.settings.et;
        if (erst && !fremd.werte['s|et']) throw new Error('In der Datei fehlt der Geburtstermin');
        const gleicheRolle = fremd.von === state.settings.rolle;
        if (gleicheRolle && !confirm(`Die Datei kommt auch von „${papa() ? 'Papa' : 'Mama'}“. Rolle unter Mehr prüfen. Trotzdem laden?`)) { input.value = ''; return; }
        const r = L.abgleichen(state, fremd);
        state = r.state; state.abgleich = L.todayStr(); merken(); await save();
        input.value = '';
        toast(r.neu ? `Abgeglichen: ${r.neu} Änderung${r.neu === 1 ? '' : 'en'} übernommen.` : 'Alles war schon aktuell.');
        render();
      } catch (err) { input.value = ''; toast('Nicht geladen: ' + err.message); }
    }
    if (e.target.id === 'restore' && e.target.files[0]) {
      try {
        const o = JSON.parse(await e.target.files[0].text());
        if (o.app !== 'babybauch' || !o.state) throw new Error('Kein Babybauch-Backup');
        if (!confirm('Backup laden? Die aktuellen Daten werden ersetzt.' + (SY && SY.code() ? ' Gemeinsame Daten, die das andere Handy inzwischen geändert hat, kommen danach wieder vom Live-Abgleich.' : ''))) return;
        state = normalize(o.state); merken(); await save();
        for (const f of o.fotos || []) await fotoPut(f);
        toast('Backup geladen'); render();
      } catch (err) { toast('Backup ungültig: ' + err.message); }
    }
  });

  /* ---------- Start ---------- */
  // Live-Abgleich: fremde Änderungen einarbeiten; Neuzeichnen wartet, solange jemand tippt oder ein Fenster offen ist
  const tippt = () => { const a = document.activeElement; return !$('#sheet').hidden || !!(a && a.closest && a.closest('#view') && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !/^(checkbox|radio|button|file)$/.test(a.type)); };
  function sanft() { if (tippt()) { spaeter = true; return; } spaeter = false; const y = window.scrollY; neuMitEntwurf(); window.scrollTo(0, y); }
  setInterval(() => { if (spaeter && !tippt() && $('#lock').hidden) sanft(); }, 1500);
  if (window.BabySync) SY = BabySync.create({
    bereit: () => $('#lock').hidden,
    lokal: () => ($('#lock').hidden ? L.paket(state, L.todayStr()) : null),
    lesen: (o) => L.paketLesen(o),
    rolle: () => state.settings.rolle || 'mama',
    mischen: (o) => {
      if (!$('#lock').hidden) return 0;
      const r = L.abgleichen(state, L.paketLesen(o)); if (!r.neu) return 0;
      state = r.state; state.abgleich = L.todayStr(); merken(); save(true); sanft(); return r.neu;
    },
    melde: () => { const el = $('#sy-st'); if (el) el.innerHTML = syStatus(); },
  });
  const benennen = new MutationObserver(beschriften); ['#view', '#sheet'].forEach((x) => benennen.observe($(x), { childList: true, subtree: true })); beschriften();
  let lastDay = L.todayStr();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && L.todayStr() !== lastDay && $('#lock').hidden) { lastDay = L.todayStr(); neuMitEntwurf(); } });
  // Neue Fassung: beim Öffnen und Zurückkommen nachsehen, dann neu laden, aber nie beim Tippen oder in einem offenen Werkzeug.
  // Wer schon tippt oder scrollt, wird nicht gestört: dann erst beim nächsten Zurückkommen. Reiter und Stelle bleiben erhalten.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const hatte = !!navigator.serviceWorker.controller; let neueFassung = false, beruehrt = false;
    ['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach((x) => document.addEventListener(x, () => { beruehrt = true; }, { capture: true, passive: true }));
    const neuLaden = () => { if (!neueFassung || beruehrt || tool || !state.settings.et || tippt() || document.visibilityState !== 'visible') return; neueFassung = false; try { sessionStorage.setItem('babybauch-stelle', JSON.stringify(Object.assign({ tab }, stelle()))); } catch (e) { /* dann eben Heute */ } location.reload(); };
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
      document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return; beruehrt = false; neuLaden(); reg.update().catch(() => {}); });
    }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { neueFassung = hatte; });
    setInterval(neuLaden, 1000);
  }
  if (localStorage.getItem(ENC)) showLock();
  else { try { state = normalize(JSON.parse(localStorage.getItem(PLAIN))); } catch (e) { state = fresh(); } merken(); let vor = null; try { vor = JSON.parse(sessionStorage.getItem('babybauch-stelle')); } catch (e) { /* normaler Start */ } if (vor && ['heute', 'woche', 'wir', 'ueben', 'tools', 'mehr'].includes(vor.tab)) tab = vor.tab; render(); zurStelle(vor); }
  try { sessionStorage.removeItem('babybauch-stelle'); } catch (e) { /* egal */ }
  if (SY) SY.starten();
  pushFrisch();
})();
