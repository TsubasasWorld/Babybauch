/* Babybauch – Oberfläche. Alle Daten bleiben auf diesem Gerät (localStorage, Fotos in IndexedDB). */
(function () {
  'use strict';
  const L = window.Logik, D = window.Daten;
  const PLAIN = 'babybauch_v1', ENC = 'babybauch_enc_v1';
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const MONATE = ['Jänner', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const WT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

  const fresh = () => ({
    version: 1,
    settings: { et: null, baby: '', startKg: null, cm: null, zwillinge: false, geboren: null, lang: false },
    termine: [], ekp: {}, fristen: {}, haken: {}, eigeneItems: {}, gewicht: [], tagebuch: {},
    tritte: [], trittAktiv: null, wehen: [], namen: [], fragen: [],
  });
  let state = fresh();
  let cryptoKey = null, cryptoSalt = null;
  let tab = 'heute', tool = null, wocheSel = null, tick = null;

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
  function save() {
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
    if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|Android/i.test(navigator.userAgent)) { navigator.share({ files: [file], title: name }).catch(() => {}); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const babyName = () => esc(state.settings.baby || 'Baby');
  const st = () => L.status(state.settings.et);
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

  /* ---------- Ansichten ---------- */
  function render() {
    clearInterval(tick); tick = null;
    document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    const v = $('#view');
    if (!state.settings.et) { $('#tabs').hidden = true; v.innerHTML = vOnboarding(); return bindOnboarding(); }
    $('#tabs').hidden = false;
    if (tab === 'heute') v.innerHTML = vHeute();
    else if (tab === 'woche') v.innerHTML = vWoche();
    else if (tab === 'tools') v.innerHTML = tool ? vTool(tool) : vTools();
    else v.innerHTML = vMehr();
    if (tab === 'tools' && tool === 'wehen' && state.wehen.some((w) => !w.e)) tick = setInterval(() => { const el = $('#wlive'); if (el) { const a = state.wehen.find((w) => !w.e); el.textContent = a ? L.fmtDauer((Date.now() - a.s) / 1000) : ''; } }, 500);
    if (tab === 'tools' && tool === 'tritte' && state.trittAktiv) tick = setInterval(() => { const el = $('#tlive'); if (el) el.textContent = L.fmtDauer((Date.now() - state.trittAktiv.s) / 1000); }, 1000);
    if (tab === 'tools' && tool === 'fotos') ladeFotos();
    window.scrollTo(0, 0);
  }

  function vOnboarding() {
    return `<div class="hero"><div style="font-size:3.4rem">🤰</div><h1 style="margin-bottom:4px">Babybauch</h1>
      <p class="muted">Eure Schwangerschaft Woche für Woche. Ohne Konto, ohne Werbung, alles bleibt auf diesem Handy.</p></div>
      <div class="card"><h2>Wann kommt das Baby?</h2>
      <div class="chips" id="ob-m">
        <button class="chip on" data-v="et">Ich kenne den Geburtstermin</button>
        <button class="chip" data-v="lmp">Erster Tag der letzten Periode</button>
        <button class="chip" data-v="ivf">Kinderwunschbehandlung (Transfer)</button></div>
      <div id="ob-f"></div>
      <div class="field"><span class="fl">Spitzname fürs Baby (optional)</span><input type="text" id="ob-n" placeholder="z. B. Krümel" maxlength="24"></div>
      <div id="ob-r" class="tip card" hidden></div>
      <button class="btn full" id="ob-go">Los geht's</button></div>
      <p class="small muted center">Kein Medizinprodukt. Den Termin aus dem Eltern-Kind-Pass kannst du später jederzeit eintragen.</p>`;
  }
  function bindOnboarding() {
    let m = 'et';
    const felder = {
      et: `<div class="field"><span class="fl">Errechneter Geburtstermin</span><input type="date" id="ob-et"></div>`,
      lmp: `<div class="field"><span class="fl">Erster Tag der letzten Periode</span><input type="date" id="ob-lmp" max="${L.todayStr()}"></div>
        <div class="field"><span class="fl">Übliche Zykluslänge (Tage)</span><input type="number" id="ob-cl" value="28" min="20" max="45"></div>`,
      ivf: `<div class="field"><span class="fl">Tag des Embryotransfers</span><input type="date" id="ob-tr" max="${L.todayStr()}"></div>
        <div class="field"><span class="fl">Embryo-Alter beim Transfer</span><div class="chips" id="ob-ed"><button class="chip" data-v="3">Tag 3</button><button class="chip on" data-v="5">Tag 5 (Blastozyste)</button></div></div>`,
    };
    const calc = () => {
      let et = null;
      if (m === 'et') et = $('#ob-et').value || null;
      if (m === 'lmp' && $('#ob-lmp').value) et = L.etFromLmp($('#ob-lmp').value, Number($('#ob-cl').value) || 28);
      if (m === 'ivf' && $('#ob-tr').value) et = L.etFromTransfer($('#ob-tr').value, Number($('#ob-ed .on').dataset.v));
      const r = $('#ob-r');
      if (et) { const s = L.status(et); r.hidden = false; r.innerHTML = s.valid ? `Geburtstermin <b>${fmt(et, 'jahr')}</b><br>Heute: <b>SSW ${s.label}</b> (${s.ssw}. Woche)` : `<b>Bitte Datum prüfen</b>: daraus ergibt sich keine laufende Schwangerschaft.`; }
      else r.hidden = true;
      return et;
    };
    const showF = () => { $('#ob-f').innerHTML = felder[m]; $('#ob-f').oninput = calc; $('#ob-f').onclick = (e) => { const c = e.target.closest('#ob-ed .chip'); if (c) { document.querySelectorAll('#ob-ed .chip').forEach((x) => x.classList.toggle('on', x === c)); calc(); } }; calc(); };
    $('#ob-m').onclick = (e) => { const c = e.target.closest('.chip'); if (!c) return; m = c.dataset.v; document.querySelectorAll('#ob-m .chip').forEach((x) => x.classList.toggle('on', x === c)); showF(); };
    $('#ob-go').onclick = () => {
      const et = calc();
      if (!et || !L.status(et).valid) { toast('Bitte ein gültiges Datum eingeben.'); return; }
      state.settings.et = et; state.settings.baby = $('#ob-n').value.trim(); save(); tab = 'heute'; render();
    };
    showF();
  }

  function ring(pct) {
    const r = 92, c = 2 * Math.PI * r;
    return `<svg viewBox="0 0 210 210"><circle cx="105" cy="105" r="${r}" fill="none" stroke="var(--line)" stroke-width="12"/>
      <circle cx="105" cy="105" r="${r}" fill="none" stroke="var(--accent)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}"/></svg>`;
  }

  function vGeboren() {
    const g = state.settings.geboren, alt = L.diff(g, L.todayStr());
    const ms = L.mutterschutz(state.settings.et, g, state.settings.lang);
    const w = Math.floor(alt / 7), d = alt % 7;
    return `<div class="card hero"><div style="font-size:3rem">👶</div><div class="status">${babyName()} ist da!</div>
      <div class="sub">geboren am ${fmt(g, 'jahr')} · ${alt === 0 ? 'heute' : `${w ? w + ' Wo. ' : ''}${d} Tag${d === 1 ? '' : 'e'} alt`}</div></div>
      <div class="card"><h2>Schutzfrist</h2><p>Mutterschutz bis <b>${fmt(ms.ende, 'jahr')}</b> ${ms.ende >= L.todayStr() ? `(${rel(L.diff(L.todayStr(), ms.ende))})` : ''}</p>
      <p class="small muted">${state.settings.lang ? '12 Wochen (Früh-, Mehrlings- oder Kaiserschnittgeburt).' : '8 Wochen. Bei Früh-, Mehrlings- oder Kaiserschnittgeburt 12 Wochen: unter Mehr umstellen.'}</p></div>
      ${vNaechste()}`;
  }

  function vNaechste() {
    const n = naechste(4);
    if (!n.length) return '';
    return `<h3>Als Nächstes</h3><div class="card">${n.map((x) => `<div class="row" data-act="goto" data-v="termine"><div><b>${x.ekp ? '📘 ' : x.frist ? '📋 ' : '📅 '}${esc(x.txt)}</b><div class="small muted">${x.sub}</div></div><span class="muted">›</span></div>`).join('')}</div>`;
  }

  function vHeute() {
    if (state.settings.geboren) return vGeboren();
    const s = st(), w = s.weeks >= 4 ? D.woche(s.weeks) : null, et = state.settings.et;
    const ms = L.mutterschutz(et), t = L.todayStr();
    const tri = ['erstes', 'zweites', 'drittes'][s.tri - 1];
    const leftTxt = s.left > 0 ? `noch ${s.left} Tage` : s.left === 0 ? 'Geburtstermin ist heute!' : `${-s.left} Tage über dem Termin`;
    const tb = state.tagebuch[t];
    return `<div class="card hero"><div class="ring">${ring(s.pct)}<div class="c"><div class="lbl">SSW</div><div class="big">${s.label}</div><div class="lbl">${s.ssw}. Woche</div></div></div>
      <div class="status">${leftTxt}</div><div class="sub">${tri} Drittel · ${s.monat}. Monat · Termin ${fmt(et, 'jahr')}</div></div>
      ${w ? `<div class="card size" data-act="goto" data-v="woche"><div class="fruit">${w.emoji}</div><div><div class="kpi-l">${babyName()} ist so groß wie</div><div class="kpi">${esc(w.vgl)}</div>
        <div class="small muted">ca. ${laengeStr(w.cm)} · ${gewichtStr(w.g)}</div></div></div>
        <div class="card"><h2>Diese Woche</h2><p>${esc(w.baby)}</p><p class="small muted" style="margin:0">Mehr unter „Woche“ ›</p></div>` :
        `<div class="card"><h2>Ganz am Anfang</h2><p>${esc(D.fruehe.baby)}</p><p class="small">${esc(D.fruehe.tipp)}</p></div>`}
      <div class="quick">
        <button class="btn sec" data-act="tool" data-v="tagebuch">${tb ? '✓ Tagebuch heute' : '✎ Wie geht\'s dir heute?'}</button>
        <button class="btn sec" data-act="tool" data-v="${s.weeks >= 36 ? 'wehen' : 'tritte'}">${s.weeks >= 36 ? '⏱️ Wehen-Timer' : '👣 Tritte zählen'}</button></div>
      ${vNaechste()}
      ${t < ms.start ? `<div class="card"><div class="kpi-l">Mutterschutz ab</div><div class="kpi">${fmt(ms.start, 'jahr')}</div><div class="small muted">${rel(L.diff(t, ms.start))}</div></div>` :
        `<div class="card tip"><b>Mutterschutz läuft</b> seit ${fmt(ms.start, 'jahr')}. Jetzt zählt nur noch Ausruhen.</div>`}
      ${s.left <= 0 ? '' : `<div class="card small muted center" data-act="goto" data-v="mehr">⚠️ Warnzeichen kennen: unter Mehr</div>`}`;
  }

  function vWoche() {
    const s = st(), cur = Math.max(4, Math.min(42, s.weeks));
    const k = wocheSel || cur, w = D.woche(k);
    const von = L.dateAt(state.settings.et, k, 0), bis = L.addDays(von, 6);
    return `<h1>Woche für Woche</h1>
      <div class="calnav"><button data-act="wo" data-v="-1" aria-label="Woche zurück">‹</button><div class="m center">Woche ${k}+${k === cur ? ' <span class="badge">jetzt</span>' : ''}<div class="small muted" style="font-weight:400">${k + 1}. SSW · ${k}+0 bis ${k}+6 · ${fmt(von, 'kurz')} – ${fmt(bis, 'kurz')}</div></div><button data-act="wo" data-v="1" aria-label="Woche vor">›</button></div>
      <div class="card size"><div class="fruit">${w.emoji}</div><div><div class="kpi-l">so groß wie</div><div class="kpi">${esc(w.vgl)}</div><div class="small muted">ca. ${laengeStr(w.cm)} · ${gewichtStr(w.g)}</div></div></div>
      <div class="card"><h2>👶 ${babyName()}</h2><p>${esc(w.baby)}</p></div>
      <div class="card"><h2>🤰 Mama</h2><p>${esc(w.mama)}</p></div>
      <div class="card tip"><h2>💡 Tipp der Woche</h2><p>${esc(w.tipp)}</p></div>
      <div class="card"><h2>🧔 Für den Partner</h2><p>${esc(w.partner)}</p></div>
      ${k !== cur ? `<button class="btn ghost full" data-act="wo" data-v="0">Zur aktuellen Woche</button>` : ''}
      <h3>Alle Wochen</h3><div class="weeks">${Object.keys(D.wochen).map((n) => `<button class="wk${+n === k ? ' on' : ''}${+n === cur ? ' cur' : ''}" data-act="wo" data-set="${n}">${n}<span>${D.wochen[n].emoji}</span></button>`).join('')}</div>`;
  }

  const TOOLS = [
    ['termine', '📅', 'Termine & Fristen', 'Eltern-Kind-Pass, Behördenwege'],
    ['tritte', '👣', 'Tritte zählen', 'Bis 10 Bewegungen'],
    ['wehen', '⏱️', 'Wehen-Timer', 'Dauer und Abstand'],
    ['gewicht', '⚖️', 'Gewicht', 'Kurve mit Empfehlung'],
    ['tagebuch', '📓', 'Tagebuch', 'Beschwerden, Stimmung'],
    ['fotos', '📸', 'Bauchfotos', 'Woche für Woche'],
    ['namen', '✨', 'Namensliste', 'Gemeinsam bewerten'],
    ['tasche', '🧳', 'Kliniktasche', 'Checkliste'],
    ['erst', '🧸', 'Erstausstattung', 'Checkliste'],
    ['fragen', '❓', 'Fragen an die Ärztin', 'Für den nächsten Termin'],
  ];
  function vTools() {
    return `<h1>Werkzeuge</h1><div class="tiles">${TOOLS.map(([id, ic, t, sub]) => `<button class="tile" data-act="tool" data-v="${id}"><span class="ic">${ic}</span><b>${t}</b><span class="small muted">${sub}</span></button>`).join('')}</div>`;
  }
  function kopf(t) { return `<div class="back"><button data-act="back" aria-label="Zurück">‹</button><h1>${t}</h1></div>`; }

  function vTool(id) {
    if (id === 'termine') return vTermine();
    if (id === 'tritte') return vTritte();
    if (id === 'wehen') return vWehen();
    if (id === 'gewicht') return vGewicht();
    if (id === 'tagebuch') return vTagebuch();
    if (id === 'fotos') return kopf('Bauchfotos') + `<label class="btn full"><input type="file" accept="image/*" id="fotoin" hidden>📸 Foto hinzufügen</label>
      <p class="small muted center" style="margin-top:8px">Tipp: jede Woche gleiche Pose, gleicher Ort, gleiches Licht. Fotos bleiben nur auf diesem Handy (nicht PIN-verschlüsselt).</p><div id="fotos" class="fotos"></div>`;
    if (id === 'namen') return vNamen();
    if (id === 'fragen') return vFragen();
    if (D.listen[id]) return vListe(id);
    return '';
  }

  function vTermine() {
    const t = L.todayStr();
    const e = ekpListe().map((x) => {
      const now = x.from <= t && x.to >= t, vorbei = x.to < t;
      return `<div class="row check"><input type="checkbox" data-act="ekpdone" data-id="${x.id}" ${x.done ? 'checked' : ''} aria-label="erledigt">
        <span data-act="ekpdatum" data-id="${x.id}"><b>${esc(x.t)}</b> ${now && !x.done ? '<span class="badge ok">jetzt</span>' : vorbei && !x.done ? '<span class="badge">schon gemacht? abhaken</span>' : ''}
        <div class="small muted">SSW ${x.von}–${x.bis} · ${fmt(x.from, 'kurz')} – ${fmt(x.to, 'kurz')}${x.datum ? ` · <b>Termin ${fmt(x.datum)}</b>` : ' · Datum antippen'}</div></span></div>`;
    }).join('');
    const own = state.termine.slice().sort((a, b) => (a.datum < b.datum ? -1 : 1)).map((x) => `<div class="row"><div data-act="termin" data-id="${x.id}" style="flex:1"><b>${esc(x.t)}</b><div class="small muted">${fmt(x.datum)}${x.zeit ? ', ' + x.zeit : ''}${x.notiz ? ' · ' + esc(x.notiz) : ''}</div></div>${x.datum < t ? '<span class="badge">vorbei</span>' : `<span class="small muted">${rel(L.diff(t, x.datum))}</span>`}</div>`).join('');
    const fr = D.fristen.map((f) => { const d = fristDatum(f); const done = !!state.fristen[f.id];
      return `<div class="row check"><input type="checkbox" data-act="fristdone" data-id="${f.id}" ${done ? 'checked' : ''} aria-label="erledigt"><span><b>${esc(f.t)}</b> ${!done && d < t ? '<span class="badge w">fällig</span>' : ''}<div class="small muted">${f.nach != null ? 'nach der Geburt, ca. ' : 'bis '}${fmt(d, 'kurz')}: ${esc(f.txt)}</div></span></div>`; }).join('');
    return kopf('Termine & Fristen') + `
      <button class="btn full" data-act="termin">+ Eigener Termin</button>
      ${own ? `<h3>Eure Termine</h3><div class="card">${own}</div>` : ''}
      <h3>Eltern-Kind-Pass</h3><div class="card">${e}<p class="small muted" style="margin-top:10px">Zeitfenster nach dem neuen Programm ab 1.10.2026. Genaue Termine legt eure Ärztin fest. Offizieller Rechner: sozialministerium.gv.at/ekp</p></div>
      <h3>Fristen & Behördenwege (Österreich)</h3><div class="card">${fr}<p class="small muted" style="margin-top:10px">Angaben laut oesterreich.gv.at, Stand Dezember 2026. Fristen im Einzelfall bei Krankenkasse oder Arbeiterkammer prüfen.</p></div>
      <button class="btn sec full" data-act="ics">📆 Alle Termine in den Kalender (auch für den Partner)</button>`;
  }

  function vTritte() {
    const a = state.trittAktiv;
    const hist = state.tritte.slice(-10).reverse().map((x) => `<tr><td>${fmt(new Date(x.s).toISOString().slice(0, 10), 'kurz')} ${uhr(x.s)}</td><td>${x.n}</td><td>${L.fmtDauer((x.e - x.s) / 1000)}</td></tr>`).join('');
    return kopf('Tritte zählen') + `<div class="card center">
      ${a ? `<div class="kpi-l">Bewegungen</div><div class="huge">${a.n}<span class="muted" style="font-size:1.4rem"> / 10</span></div><div class="muted">seit <span id="tlive">${L.fmtDauer((Date.now() - a.s) / 1000)}</span></div>
        <button class="bigbtn" data-act="tritt">👣<br>Bewegung</button><div class="quick" style="margin-top:12px"><button class="btn ghost" data-act="trittminus">− 1</button><button class="btn ghost" data-act="trittstop">Beenden</button></div>`
      : `<p>Leg dich auf die Seite, wenn das Baby meist aktiv ist, und tippe bei jeder Bewegung (Tritt, Drehen, Stupsen). Schluckauf zählt nicht.</p><button class="bigbtn" data-act="trittstart">▶<br>Start</button>`}
      </div>
      <div class="card hint small"><b>Wichtig:</b> Es gibt keine feste Zahl, die für jedes Baby passt. Entscheidend ist <b>dein</b> Baby: Bewegt es sich weniger als gewohnt oder hat sich das Muster verändert, ruf noch am selben Tag im Kreißsaal an. Nicht bis zum nächsten Tag warten.</div>
      ${hist ? `<h3>Letzte Zählungen</h3><div class="card"><table><tr><th>Start</th><th>Anzahl</th><th>Dauer</th></tr>${hist}</table></div>` : ''}`;
  }

  function vWehen() {
    const a = state.wehen.find((w) => !w.e), r = L.wehenAuswertung(state.wehen);
    const rows = r.liste.slice(-12).reverse().map((x) => `<tr><td>${uhr(x.s)}</td><td>${L.fmtDauer(x.dauer)}</td><td>${x.abstand == null ? '–' : L.fmtDauer(x.abstand)}</td></tr>`).join('');
    return kopf('Wehen-Timer') + `<div class="card center">
      ${a ? `<div class="kpi-l">Wehe läuft</div><div class="huge" id="wlive">${L.fmtDauer((Date.now() - a.s) / 1000)}</div><button class="bigbtn stop" data-act="wehe">■<br>Wehe vorbei</button>`
        : `<div class="kpi-l">${r.liste.length ? 'seit der letzten Wehe' : 'Tippe, wenn eine Wehe beginnt'}</div><div class="huge" style="font-size:1.6rem">${r.liste.length ? rel0(r.liste[r.liste.length - 1].s) : '&nbsp;'}</div><button class="bigbtn" data-act="wehe">▶<br>Wehe beginnt</button>`}
      </div>
      <div class="grid2"><div class="card"><div class="kpi-l">Ø Abstand (1 h)</div><div class="kpi">${L.fmtDauer(r.abstandAvg)}</div></div><div class="card"><div class="kpi-l">Ø Dauer (1 h)</div><div class="kpi">${L.fmtDauer(r.dauerAvg)}</div></div></div>
      ${r.regel511 ? `<div class="card hint" style="margin-top:12px"><b>5-1-1 erreicht:</b> seit etwa einer Stunde Wehen alle 5 Minuten, je rund 1 Minute. Jetzt im Kreißsaal anrufen.</div>` : ''}
      <div class="card hint small" style="margin-top:12px"><b>Sofort ins Spital bzw. anrufen</b> bei Blasensprung, Blutung, Fieber, weniger Kindsbewegungen oder Wehen vor SSW 37. Beim ersten Kind gilt oft: Wehen alle 5 Minuten, je 1 Minute, seit 1 Stunde. Beim zweiten Kind früher. Im Zweifel immer anrufen.</div>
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
      ${pts.length ? `<div class="card">${gewichtChart(pts, r)}</div><h3>Einträge</h3><div class="card">${pts.slice().reverse().map((p) => `<div class="row"><span>${fmt(p.d)} <span class="small muted">SSW ${L.status(s.et, p.d).label}</span></span><span><b>${zahl(p.kg)} kg</b> <button class="x-sm" data-act="gdel" data-d="${p.d}" aria-label="löschen">✕</button></span></div>`).join('')}</div>` : ''}`;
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
      <div class="field"><span class="fl">Stimmung</span><div class="chips" id="tb-m">${D.stimmung.map((m) => `<button class="chip emo${e.mood === m ? ' on' : ''}" data-v="${m}">${m}</button>`).join('')}</div></div>
      <div class="field"><span class="fl">Beschwerden</span><div class="chips" id="tb-s">${D.symptome.map((m) => `<button class="chip${(e.sym || []).includes(m) ? ' on' : ''}" data-v="${m}">${m}</button>`).join('')}</div></div>
      <div class="field"><span class="fl">Notiz (Gedanken, erste Tritte, Heißhunger …)</span><textarea id="tb-n">${esc(e.notiz || '')}</textarea></div>
      <button class="btn full" data-act="tbsave">Speichern</button></div>
      ${alt.length ? `<h3>Frühere Einträge</h3>${alt.map((d) => { const x = state.tagebuch[d]; return `<div class="card"><div class="small muted">${fmt(d)} · SSW ${L.status(state.settings.et, d).label}</div><div>${x.mood || ''} ${(x.sym || []).map((s) => `<span class="badge">${esc(s)}</span>`).join(' ')}</div>${x.notiz ? `<p style="margin:6px 0 0">${esc(x.notiz)}</p>` : ''}</div>`; }).join('')}` : ''}`;
  }

  function vNamen() {
    const herz = (v) => '♥'.repeat(v || 0) + '♡'.repeat(3 - (v || 0));
    const list = state.namen.slice().sort((a, b) => (b.a || 0) + (b.b || 0) - (a.a || 0) - (a.b || 0));
    return kopf('Namensliste') + `<div class="card"><div class="grid2" style="grid-template-columns:1fr auto;align-items:end"><div class="field" style="margin:0"><span class="fl">Name</span><input type="text" id="nm" maxlength="40"></div>
      <div class="chips" id="nm-g"><button class="chip on" data-v="?">⚪</button><button class="chip" data-v="w">♀</button><button class="chip" data-v="m">♂</button></div></div>
      <button class="btn full" data-act="nmadd" style="margin-top:12px">Hinzufügen</button></div>
      <p class="small muted">Jeder vergibt 0–3 Herzen (antippen). Oben stehen eure gemeinsamen Favoriten.</p>
      ${list.map((n) => `<div class="card name"><div><b>${esc(n.n)}</b> <span class="muted">${n.g === 'w' ? '♀' : n.g === 'm' ? '♂' : ''}</span></div>
        <div class="votes"><button data-act="vote" data-id="${n.id}" data-k="a">Mama <span>${herz(n.a)}</span></button><button data-act="vote" data-id="${n.id}" data-k="b">Papa <span>${herz(n.b)}</span></button><button class="x-sm" data-act="nmdel" data-id="${n.id}" aria-label="löschen">✕</button></div></div>`).join('')}`;
  }

  function vFragen() {
    return kopf('Fragen an die Ärztin') + `<div class="card"><div class="field" style="margin-top:0"><input type="text" id="fq" placeholder="Was willst du beim nächsten Termin fragen?"></div><button class="btn full" data-act="fqadd">Notieren</button></div>
      <div class="card">${state.fragen.length ? state.fragen.map((f) => `<div class="row check"><input type="checkbox" data-act="fqdone" data-id="${f.id}" ${f.done ? 'checked' : ''}><span class="${f.done ? 'done' : ''}">${esc(f.t)}</span><button class="x-sm" data-act="fqdel" data-id="${f.id}" aria-label="löschen">✕</button></div>`).join('') : '<p class="muted small">Noch keine Fragen.</p>'}</div>`;
  }

  function vListe(id) {
    const L2 = D.listen[id], h = state.haken[id] || {}, eig = state.eigeneItems[id] || [];
    const alle = Object.values(L2.gruppen).flat().concat(eig);
    const n = alle.filter((x) => h[x]).length;
    const item = (x, own) => `<div class="row check"><input type="checkbox" data-act="haken" data-l="${id}" data-v="${esc(x)}" ${h[x] ? 'checked' : ''}><span class="${h[x] ? 'done' : ''}">${esc(x)}</span>${own ? `<button class="x-sm" data-act="itemdel" data-l="${id}" data-v="${esc(x)}">✕</button>` : ''}</div>`;
    return kopf(L2.t) + `<div class="card"><div class="kpi-l">Erledigt</div><div class="kpi">${n} / ${alle.length}</div><div class="bar"><i style="width:${(n / alle.length) * 100}%"></i></div></div>
      ${Object.entries(L2.gruppen).map(([g, xs]) => `<h3>${g}</h3><div class="card">${xs.map((x) => item(x)).join('')}</div>`).join('')}
      <h3>Eigene</h3><div class="card">${eig.map((x) => item(x, true)).join('')}<div class="grid2" style="grid-template-columns:1fr auto;margin-top:8px"><input type="text" id="itemneu" placeholder="Eigener Punkt"><button class="btn" data-act="itemadd" data-l="${id}">+</button></div></div>`;
  }

  function vMehr() {
    const s = state.settings;
    return `<h1>Mehr</h1>
      <h3>Warnzeichen: sofort Ärztin oder Kreißsaal anrufen</h3><div class="card">${D.warnzeichen.map(([i, t, sub]) => `<div class="row" style="justify-content:flex-start"><span style="font-size:1.3rem">${i}</span><div><b>${t}</b>${sub ? `<div class="small muted">${sub}</div>` : ''}</div></div>`).join('')}
        <div class="quick" style="margin:12px 0 0"><a class="btn p" href="tel:144">📞 Notruf 144</a><a class="btn sec" href="tel:1450">📞 Gesundheitsnummer 1450</a></div></div>
      <h3>Schwangerschaft</h3><div class="card">
        <div class="field" style="margin-top:0"><span class="fl">Geburtstermin (laut Eltern-Kind-Pass)</span><input type="date" id="s-et" value="${s.et}"></div>
        <div class="field"><span class="fl">Spitzname fürs Baby</span><input type="text" id="s-n" value="${esc(s.baby)}" maxlength="24"></div>
        <div class="row"><label for="s-z">Zwillinge</label><input type="checkbox" class="switch" id="s-z" ${s.zwillinge ? 'checked' : ''}></div>
        <button class="btn full" data-act="ssave">Speichern</button></div>
      <h3>Baby ist da</h3><div class="card">
        <div class="field" style="margin-top:0"><span class="fl">Geburtsdatum</span><input type="date" id="s-g" value="${s.geboren || ''}" max="${L.todayStr()}"></div>
        <div class="row"><label for="s-l">Früh-, Mehrlings- oder Kaiserschnittgeburt (12 Wochen Schutzfrist)</label><input type="checkbox" class="switch" id="s-l" ${s.lang ? 'checked' : ''}></div>
        <button class="btn sec full" data-act="gsave">${s.geboren ? 'Ändern' : 'Geburt eintragen'}</button></div>
      <h3>Für den Partner</h3><div class="card"><p class="small">Kalenderdatei mit allen Eltern-Kind-Pass-Fenstern, eigenen Terminen, Fristen und dem Geburtstermin. Einfach am zweiten Handy öffnen.</p>
        <button class="btn sec full" data-act="ics">📆 Kalender exportieren (.ics)</button></div>
      <h3>Daten & Datenschutz</h3><div class="card">
        ${hasCrypto ? (cryptoKey ? `<p class="small">🔒 PIN aktiv, Daten sind verschlüsselt (AES-256). Fotos sind davon ausgenommen.</p><div class="quick" style="margin:0"><button class="btn sec" data-act="lockNow">Jetzt sperren</button><button class="btn ghost" data-act="pinOff">PIN entfernen</button></div>`
          : `<button class="btn sec full" data-act="pinOn">🔒 PIN festlegen</button>`) : ''}
        <div class="quick" style="margin:12px 0 0"><button class="btn ghost" data-act="backup">Backup speichern</button><label class="btn ghost"><input type="file" accept=".json,application/json" id="restore" hidden>Backup laden</label></div>
        <button class="btn danger full" data-act="wipe" style="margin-top:12px">Alles löschen</button>
        <p class="small muted" style="margin-top:12px">Kein Konto, kein Server, keine Werbung. Alles liegt nur in diesem Browser. Beim Handywechsel: Backup speichern und am neuen Handy laden.</p></div>
      <p class="small muted center">Babybauch ist kein Medizinprodukt und ersetzt keine Beratung durch Ärztin oder Hebamme. Größen sind Durchschnittswerte.</p>`;
  }

  /* ---------- Fotos ---------- */
  async function ladeFotos() {
    const el = $('#fotos'); if (!el) return;
    try {
      const f = (await fotosAlle()).sort((a, b) => (a.d < b.d ? 1 : -1));
      el.innerHTML = f.length ? f.map((x) => `<figure><img src="${x.src}" alt="Bauchfoto SSW ${x.ssw}"><figcaption>SSW ${esc(x.ssw)} · ${fmt(x.d, 'kurz')}<button class="x-sm" data-act="fotodel" data-id="${x.id}" aria-label="löschen">✕</button></figcaption></figure>`).join('') : '<p class="muted center small">Noch keine Fotos.</p>';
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
    add('et', et, null, `👶 Geburtstermin ${state.settings.baby || ''}`.trim());
    const ms = L.mutterschutz(et); add('ms', ms.start, null, 'Mutterschutz beginnt');
    ekpListe().filter((e) => !e.done).forEach((e) => (e.datum ? add('ekp-' + e.id, e.datum, null, e.t, e.txt) : add('ekp-' + e.id, e.from, e.to, `Zeitraum: ${e.t}`, e.txt)));
    state.termine.forEach((x) => add('t-' + x.id, x.datum, null, x.t, x.notiz, x.zeit));
    D.fristen.filter((f) => !state.fristen[f.id] && f.id !== 'ms').forEach((f) => add('f-' + f.id, fristDatum(f), null, f.t, f.txt));
    const cal = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Babybauch//DE', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Schwangerschaft'].concat(ev, ['END:VCALENDAR']).join('\r\n');
    download('schwangerschaft.ics', cal, 'text/calendar');
  }

  /* ---------- Sheets ---------- */
  function sheet(title, html) {
    const s = $('#sheet'); s.innerHTML = `<div class="in"><div class="hd"><h2>${title}</h2><button class="x" data-close aria-label="Schließen">✕</button></div>${html}</div>`; s.hidden = false;
    s.onclick = (e) => { if (e.target === s || e.target.closest('[data-close]')) closeSheet(); };
  }
  function closeSheet() { const s = $('#sheet'); s.hidden = true; s.innerHTML = ''; }
  function terminSheet(id) {
    const x = state.termine.find((t) => t.id === id) || { t: '', datum: L.todayStr(), zeit: '', notiz: '' };
    sheet(id ? 'Termin bearbeiten' : 'Neuer Termin', `<div class="field"><span class="fl">Was?</span><input type="text" id="tm-t" value="${esc(x.t)}" placeholder="z. B. Hebamme, Geburtsvorbereitung"></div>
      <div class="grid2"><div class="field"><span class="fl">Datum</span><input type="date" id="tm-d" value="${x.datum}"></div><div class="field"><span class="fl">Uhrzeit</span><input type="time" id="tm-z" value="${x.zeit || ''}"></div></div>
      <div class="field"><span class="fl">Notiz</span><input type="text" id="tm-n" value="${esc(x.notiz || '')}"></div>
      <button class="btn full" id="tm-ok">Speichern</button>${id ? '<button class="btn danger full" id="tm-del" style="margin-top:10px">Löschen</button>' : ''}`);
    $('#tm-ok').onclick = () => {
      const t = $('#tm-t').value.trim(), d = $('#tm-d').value; if (!t || !d) { toast('Bitte Titel und Datum angeben.'); return; }
      const neu = { id: id || uid(), t, datum: d, zeit: $('#tm-z').value, notiz: $('#tm-n').value.trim() };
      state.termine = state.termine.filter((y) => y.id !== neu.id).concat(neu); save(); closeSheet(); render();
    };
    if (id) $('#tm-del').onclick = () => { state.termine = state.termine.filter((y) => y.id !== id); save(); closeSheet(); render(); };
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
    lk.innerHTML = `<div class="box"><div style="font-size:2.4rem">🔒</div><h2>Babybauch ist gesperrt</h2>
      <input type="password" inputmode="numeric" id="unpin" autocomplete="current-password" aria-label="PIN">
      <div class="err" id="unerr"></div><button class="btn full" id="unok">Entsperren</button>
      <button class="btn ghost full" id="unreset" style="margin-top:28px">PIN vergessen? Alles zurücksetzen</button></div>`;
    lk.hidden = false; $('#view').innerHTML = ''; $('#tabs').hidden = true;
    const go = async () => {
      $('#unok').disabled = true;
      try { state = normalize(await decrypt(localStorage.getItem(ENC), $('#unpin').value)); lk.hidden = true; lk.innerHTML = ''; render(); }
      catch (e) { $('#unerr').textContent = 'Falsche PIN.'; $('#unok').disabled = false; $('#unpin').select(); }
    };
    $('#unok').onclick = go; $('#unpin').onkeydown = (e) => { if (e.key === 'Enter') go(); };
    $('#unreset').onclick = () => { if (confirm('Alle Daten auf diesem Gerät endgültig löschen? Das geht nicht rückgängig.')) { localStorage.removeItem(ENC); localStorage.removeItem(PLAIN); location.reload(); } };
    setTimeout(() => $('#unpin').focus(), 50);
  }

  /* ---------- Ereignisse ---------- */
  $('#tabs').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; tab = b.dataset.tab; tool = null; wocheSel = null; render(); };
  $('#view').addEventListener('click', async (ev) => {
    const chip = ev.target.closest('#tb-m .chip, #tb-s .chip, #nm-g .chip');
    if (chip) {
      if (chip.closest('#tb-s')) chip.classList.toggle('on');
      else { const was = chip.classList.contains('on'); chip.parentElement.querySelectorAll('.chip').forEach((c) => c.classList.remove('on')); if (!was || chip.closest('#nm-g')) chip.classList.add('on'); }
      return;
    }
    const b = ev.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act, id = b.dataset.id;
    const now = Date.now();
    switch (act) {
      case 'goto': tab = b.dataset.v === 'termine' ? 'tools' : b.dataset.v; tool = b.dataset.v === 'termine' ? 'termine' : null; render(); break;
      case 'tool': tab = 'tools'; tool = b.dataset.v; render(); break;
      case 'back': tool = null; render(); break;
      case 'wo': { const cur = Math.max(4, Math.min(42, st().weeks)); if (b.dataset.set) wocheSel = +b.dataset.set; else if (b.dataset.v === '0') wocheSel = null; else wocheSel = Math.max(4, Math.min(42, (wocheSel || cur) + +b.dataset.v)); render(); break; }
      case 'ekpdone': state.ekp[id] = Object.assign({}, state.ekp[id], { done: b.checked }); save(); render(); break;
      case 'ekpdatum': ekpSheet(id); break;
      case 'fristdone': state.fristen[id] = b.checked; save(); render(); break;
      case 'termin': terminSheet(id); break;
      case 'ics': ics(); break;
      case 'trittstart': state.trittAktiv = { s: now, n: 0 }; save(); render(); break;
      case 'tritt': state.trittAktiv.n++; if (navigator.vibrate) navigator.vibrate(30);
        if (state.trittAktiv.n >= 10) { state.tritte.push(Object.assign({ e: now }, state.trittAktiv)); const d = (now - state.trittAktiv.s) / 1000; state.trittAktiv = null; toast(`10 Bewegungen in ${L.fmtDauer(d)} 💛`); }
        save(); render(); break;
      case 'trittminus': state.trittAktiv.n = Math.max(0, state.trittAktiv.n - 1); save(); render(); break;
      case 'trittstop': if (state.trittAktiv.n > 0) state.tritte.push(Object.assign({ e: now }, state.trittAktiv)); state.trittAktiv = null; save(); render(); break;
      case 'wehe': { const a = state.wehen.find((w) => !w.e); if (a) a.e = now; else state.wehen.push({ s: now }); if (navigator.vibrate) navigator.vibrate(40); save(); render(); break; }
      case 'wehenreset': if (confirm('Wehen-Protokoll leeren?')) { state.wehen = []; save(); render(); } break;
      case 'gstart': state.settings.startKg = Number($('#g-s').value) || null; state.settings.cm = Number($('#g-c').value) || null; save(); render(); break;
      case 'gadd': { const kg = Number(String($('#g-k').value).replace(',', '.')), d = $('#g-d').value; if (!kg || !d) { toast('Bitte Gewicht eingeben.'); break; } state.gewicht = state.gewicht.filter((p) => p.d !== d).concat({ d, kg }); save(); render(); break; }
      case 'gdel': state.gewicht = state.gewicht.filter((p) => p.d !== b.dataset.d); save(); render(); break;
      case 'tbsave': {
        const mood = $('#tb-m .on'), sym = [...document.querySelectorAll('#tb-s .on')].map((c) => c.dataset.v), notiz = $('#tb-n').value.trim();
        const t = L.todayStr(); if (!mood && !sym.length && !notiz) delete state.tagebuch[t]; else state.tagebuch[t] = { mood: mood ? mood.dataset.v : null, sym, notiz };
        save(); toast('Gespeichert'); render(); break;
      }
      case 'nmadd': { const n = $('#nm').value.trim(); if (!n) break; state.namen.push({ id: uid(), n, g: $('#nm-g .on') ? $('#nm-g .on').dataset.v : '?', a: 0, b: 0 }); save(); render(); break; }
      case 'vote': { const n = state.namen.find((x) => x.id === id); n[b.dataset.k] = ((n[b.dataset.k] || 0) + 1) % 4; save(); render(); break; }
      case 'nmdel': state.namen = state.namen.filter((x) => x.id !== id); save(); render(); break;
      case 'fqadd': { const t = $('#fq').value.trim(); if (!t) break; state.fragen.push({ id: uid(), t, done: false }); save(); render(); break; }
      case 'fqdone': state.fragen.find((x) => x.id === id).done = b.checked; save(); render(); break;
      case 'fqdel': state.fragen = state.fragen.filter((x) => x.id !== id); save(); render(); break;
      case 'haken': { const l = b.dataset.l; state.haken[l] = state.haken[l] || {}; if (b.checked) state.haken[l][b.dataset.v] = true; else delete state.haken[l][b.dataset.v]; save(); render(); break; }
      case 'itemadd': { const l = b.dataset.l, t = $('#itemneu').value.trim(); if (!t) break; state.eigeneItems[l] = (state.eigeneItems[l] || []).concat(t); save(); render(); break; }
      case 'itemdel': { const l = b.dataset.l; state.eigeneItems[l] = (state.eigeneItems[l] || []).filter((x) => x !== b.dataset.v); save(); render(); break; }
      case 'fotodel': if (confirm('Foto löschen?')) { await fotoDel(id); ladeFotos(); } break;
      case 'ssave': { const et = $('#s-et').value; if (!et || !L.status(et).valid) { toast('Ungültiger Termin.'); break; } Object.assign(state.settings, { et, baby: $('#s-n').value.trim(), zwillinge: $('#s-z').checked }); save(); toast('Gespeichert'); render(); break; }
      case 'gsave': state.settings.geboren = $('#s-g').value || null; state.settings.lang = $('#s-l').checked; save(); toast(state.settings.geboren ? 'Herzlichen Glückwunsch! 💛' : 'Gespeichert'); tab = 'heute'; render(); break;
      case 'pinOn': pinSheet(async (pin) => { cryptoSalt = crypto.getRandomValues(new Uint8Array(16)); cryptoKey = await deriveKey(pin, cryptoSalt); await save(); toast('PIN aktiv'); render(); }); break;
      case 'pinOff': if (confirm('PIN entfernen? Die Daten liegen dann unverschlüsselt im Browser.')) { cryptoKey = null; cryptoSalt = null; await save(); render(); } break;
      case 'lockNow': cryptoKey = null; state = fresh(); showLock(); break;
      case 'backup': {
        let fotos = []; try { fotos = await fotosAlle(); } catch (e) { /* ohne Fotos */ }
        download(`babybauch-backup-${L.todayStr()}.json`, JSON.stringify({ app: 'babybauch', state, fotos }), 'application/json'); break;
      }
      case 'wipe': if (confirm('Wirklich ALLES löschen (inkl. Fotos)? Das geht nicht rückgängig.')) { localStorage.removeItem(ENC); localStorage.removeItem(PLAIN); try { indexedDB.deleteDatabase('babybauch'); } catch (e) { /* egal */ } location.reload(); } break;
    }
  });
  $('#view').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const map = { nm: 'nmadd', fq: 'fqadd', itemneu: 'itemadd', 'g-k': 'gadd' };
    const act = map[e.target.id]; if (act) { const b = $(`[data-act="${act}"]`); if (b) b.click(); }
  });
  $('#view').addEventListener('change', async (e) => {
    if (e.target.id === 'fotoin' && e.target.files[0]) {
      try {
        const src = await bildVerkleinern(e.target.files[0]), t = L.todayStr();
        await fotoPut({ id: uid(), d: t, ssw: L.status(state.settings.et, t).label, src }); toast('Foto gespeichert'); ladeFotos();
      } catch (err) { toast('Foto konnte nicht gespeichert werden.'); }
    }
    if (e.target.id === 'restore' && e.target.files[0]) {
      try {
        const o = JSON.parse(await e.target.files[0].text());
        if (o.app !== 'babybauch' || !o.state) throw new Error('Kein Babybauch-Backup');
        if (!confirm('Backup laden? Die aktuellen Daten werden ersetzt.')) return;
        state = normalize(o.state); await save();
        for (const f of o.fotos || []) await fotoPut(f);
        toast('Backup geladen'); render();
      } catch (err) { toast('Backup ungültig: ' + err.message); }
    }
  });

  /* ---------- Start ---------- */
  let lastDay = L.todayStr();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && L.todayStr() !== lastDay && $('#lock').hidden) { lastDay = L.todayStr(); render(); } });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  if (localStorage.getItem(ENC)) showLock();
  else { try { state = normalize(JSON.parse(localStorage.getItem(PLAIN))); } catch (e) { state = fresh(); } render(); }
})();
