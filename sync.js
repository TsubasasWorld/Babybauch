/* Babybauch – Live-Abgleich über Firebase (optional, gratis Spark-Tarif).
   Ende-zu-Ende verschlüsselt: Aus dem Familien-Code entstehen Speicherort und AES-256-Schlüssel.
   Firebase/Google sieht nur verschlüsselten Text, nie Termine, Namen oder Notizen.
   Geteilt wird dasselbe Paket wie beim Datei-Abgleich (L.paket), private Daten bleiben am Handy. */
(function (root) {
  'use strict';
  // Aus der Firebase-Konsole (Projekteinstellungen → Web-App). Der apiKey ist kein Geheimnis, Schutz kommt aus den Regeln + Verschlüsselung.
  const CONFIG = { apiKey: 'AIzaSyCQwuVN4SC-PDfDJWYbhIeBpb6ybDkno3w', projectId: 'babybauch-9425c' };

  const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // 32 Zeichen, ohne 0/O und 1/I
  const SPEICHER = 'babybauch_sync_v1';
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');

  function neuerCode() {
    const r = crypto.getRandomValues(new Uint8Array(16)); let s = '';
    r.forEach((b, i) => { s += ABC[b % 32]; if (i % 4 === 3 && i < 15) s += '-'; });   // 256 ist durch 32 teilbar: kein Bias
    return s;
  }
  const norm = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const gueltig = (c) => { const n = norm(c); return n.length === 16 && [...n].every((z) => ABC.includes(z)); };
  const schoen = (c) => norm(c).replace(/(.{4})(?=.)/g, '$1-');
  function codeFehler(c) {
    const n = norm(c);
    if (/[01OI]/.test(n)) return 'Im Code kommen 0, O, 1 und I nicht vor. Bitte nochmal genau abschreiben.';
    if (n.length !== 16) return `Der Code hat 16 Zeichen, eingegeben sind ${n.length}.`;
    return gueltig(n) ? '' : 'Der Code enthält ungültige Zeichen.';
  }

  async function schluessel(code) {
    const n = norm(code), te = new TextEncoder();
    const id = hex(await crypto.subtle.digest('SHA-256', te.encode('babybauch-id|' + n)));
    const base = await crypto.subtle.importKey('raw', te.encode(n), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: te.encode('babybauch-sync-v1'), iterations: 200000, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    return { id, key };
  }
  async function verschluesseln(key, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
    return JSON.stringify({ v: 1, iv: b64(iv), ct: b64(new Uint8Array(ct)) });
  }
  async function entschluesseln(key, txt) {
    let pt;
    try { const o = JSON.parse(txt); pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, key, unb64(o.ct)); }
    catch (e) { const err = new Error('Die Daten am Server passen nicht zu eurem Code'); err.kaputt = true; throw err; }
    return JSON.parse(new TextDecoder().decode(pt));
  }
  // Stabiler Vergleich (Schlüsselreihenfolge egal)
  const stabil = (v) => (v && typeof v === 'object' ? (Array.isArray(v) ? '[' + v.map(stabil).join(',') + ']'
    : '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + stabil(v[k])).join(',') + '}') : JSON.stringify(v));
  const gleich = (a, b) => !!a && !!b && stabil(a.werte) === stabil(b.werte) && stabil(a.zeit) === stabil(b.zeit);
  // Verständliche Fehlertexte statt „Load failed“ & Co.
  function klartext(e) {
    const m = (e && e.message) || String(e);
    if (/load failed|failed to fetch|networkerror|network request failed/i.test(m)) return 'Keine Verbindung zum Server';
    return m;
  }

  /* opts: lokal() → Paket oder null · mischen(paket) → Anzahl Änderungen · lesen(paket) → geprüftes Paket (optional)
     rolle() · bereit() · melde(status). Optional für Tests: config, fetch, store {get,set}, intervall, ohneEvents */
  function create(opts) {
    const cfg = opts.config || CONFIG;
    const f = opts.fetch || ((...a) => root.fetch(...a));
    const store = opts.store || {
      get: () => { try { return JSON.parse(root.localStorage.getItem(SPEICHER)) || {}; } catch (e) { return {}; } },
      set: (o) => root.localStorage.setItem(SPEICHER, JSON.stringify(o)),
    };
    let s = store.get(), tok = null, k = null, laeuft = null, nochmal = false, timer = null, deb = null;
    let epoche = 0, verbindet = false;   // epoche: wird bei Trennen/Neu erhöht, alte Runden verwerfen ihr Ergebnis
    let status = { art: s.code ? 'bereit' : 'aus', zuletzt: s.zuletzt || null, text: '', kaputt: false };
    const melde = (art, text, kaputt) => { status = { art, zuletzt: s.zuletzt || null, text: text || '', kaputt: !!kaputt }; if (opts.melde) opts.melde(status); };
    const eingerichtet = () => !!(cfg.apiKey && cfg.projectId);
    const aktiv = () => eingerichtet() && !!s.code && !verbindet;
    const docUrl = (kk) => `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents/familien/${kk.id}`;
    const ohneCode = () => { s = { refresh: s.refresh }; k = null; epoche++; store.set(s); };
    const fehlerAus = async (r) => { try { const j = await r.json(); return (j && j.error && (j.error.status || j.error.message)) || ''; } catch (e) { return ''; } };

    async function token() {
      if (tok && tok.ablauf > Date.now() + 60000) return tok.id;
      if (s.refresh) {
        const r = await f(`https://securetoken.googleapis.com/v1/token?key=${cfg.apiKey}`, {
          method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(s.refresh),
        });
        if (r.ok) { const j = await r.json(); tok = { id: j.id_token, ablauf: Date.now() + Number(j.expires_in) * 1000 }; s.refresh = j.refresh_token; store.set(s); return tok.id; }
        if (r.status >= 500) throw new Error('Firebase antwortet gerade nicht (' + r.status + ')');   // nicht gleich neuen Nutzer anlegen
      }
      const r = await f(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${cfg.apiKey}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }),
      });
      if (!r.ok) {
        const st = await fehlerAus(r);
        throw new Error(/ADMIN_ONLY|OPERATION_NOT_ALLOWED/.test(st) ? 'Anonyme Anmeldung ist in Firebase nicht eingeschaltet' : 'Anmeldung bei Firebase fehlgeschlagen (' + r.status + ')');
      }
      const j = await r.json(); tok = { id: j.idToken, ablauf: Date.now() + Number(j.expiresIn) * 1000 }; s.refresh = j.refreshToken; store.set(s);
      return tok.id;
    }
    async function lesen(kk) {
      const r = await f(docUrl(kk), { headers: { Authorization: 'Bearer ' + await token() } });
      if (r.status === 404) return null;
      if (r.status === 403) throw new Error('Zugriff verweigert, Firebase-Regeln prüfen');
      if (!r.ok) throw new Error('Lesen fehlgeschlagen (' + r.status + ')');
      const j = await r.json();
      return { d: j.fields && j.fields.d && j.fields.d.stringValue, zeit: j.updateTime };
    }
    async function schreiben(kk, d, vorher) {
      const pre = vorher ? 'currentDocument.updateTime=' + encodeURIComponent(vorher) : 'currentDocument.exists=false';
      const r = await f(docUrl(kk) + '?' + pre, {
        method: 'PATCH', headers: { Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: { d: { stringValue: d }, t: { integerValue: String(Date.now()) }, von: { stringValue: opts.rolle ? opts.rolle() : 'mama' } } }),
      });
      if (r.ok) return 'ok';
      if (r.status === 404) return 'konflikt';   // Dokument zwischendurch weg: nächste Runde legt es neu an
      const st = await fehlerAus(r);
      if (/FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED/.test(st) || r.status === 409 || r.status === 412) return 'konflikt';   // das andere Handy war schneller
      if (r.status === 403) throw new Error('Zugriff verweigert, Firebase-Regeln prüfen');
      throw new Error('Speichern fehlgeschlagen (' + r.status + (st ? ', ' + st : '') + ')');
    }

    /* Eine Runde: holen → zusammenführen → (falls nötig) hochladen. Hat das andere Handy gleichzeitig geschrieben: nochmal. */
    async function eineRunde(ersetzen) {
      let neu = 0; const ep = epoche;
      try {
        if (!k) k = await schluessel(s.code);
        const kk = k;
        melde('laeuft');
        let fertig = false;
        for (let i = 0; i < 5 && !fertig; i++) {
          const doc = await lesen(kk);
          if (ep !== epoche) return 0;   // inzwischen getrennt oder neuer Code
          let fremd = null;
          if (doc && doc.d && !ersetzen) {
            fremd = await entschluesseln(kk.key, doc.d);
            if (ep !== epoche) return 0;
            neu += opts.mischen(fremd) || 0;
          }
          const p = opts.lokal();
          const vergleich = fremd && opts.lesen ? opts.lesen(fremd) : fremd;
          if (!p || gleich(vergleich, p)) fertig = true;
          else fertig = (await schreiben(kk, await verschluesseln(kk.key, p), doc && doc.zeit)) === 'ok';
        }
        if (ep !== epoche) return 0;
        if (!fertig) throw new Error('Das andere Handy schreibt gerade, gleich nochmal');
        s.zuletzt = Date.now(); store.set(s); melde('ok');
      } catch (e) {
        if (ep !== epoche) return 0;
        const offline = root.navigator && root.navigator.onLine === false;
        melde(offline ? 'offline' : 'fehler', offline ? '' : klartext(e), !!(e && e.kaputt));
      }
      return neu;
    }
    // Läuft schon eine Runde: danach noch eine anhängen und auf das Ganze warten
    let ersetzenWunsch = false;
    function runde(ersetzen) {
      if (!aktiv() || (opts.bereit && !opts.bereit())) return Promise.resolve(0);
      if (ersetzen) ersetzenWunsch = true;
      if (laeuft) { nochmal = true; return laeuft; }
      laeuft = (async () => {
        let n = 0;
        do { nochmal = false; const e = ersetzenWunsch; ersetzenWunsch = false; n += await eineRunde(e); } while (nochmal && aktiv());
        return n;
      })().finally(() => { laeuft = null; });
      return laeuft;
    }

    function starten() {
      clearInterval(timer);
      if (!aktiv()) return;
      timer = setInterval(() => { if (!root.document || root.document.visibilityState === 'visible') runde(); }, opts.intervall || 20000);
      runde();
    }
    // Neue Familie: Code erzeugen, eigenen Stand hochladen
    async function neu() {
      if (!eingerichtet()) throw new Error('Firebase ist noch nicht eingerichtet');
      epoche++; s = { code: norm(neuerCode()), refresh: s.refresh }; k = null; store.set(s);
      await runde();
      if (status.art !== 'ok') { const t = status.text; ohneCode(); melde('aus'); throw new Error(t || 'Keine Verbindung'); }
      starten(); return schoen(s.code);
    }
    // Code vom anderen Handy: erst prüfen (Daten da und entschlüsselbar), dann übernehmen. Während der Prüfung läuft keine Runde.
    async function verbinden(code) {
      if (!eingerichtet()) throw new Error('Firebase ist noch nicht eingerichtet');
      const fehler = codeFehler(code); if (fehler) throw new Error(fehler);
      verbindet = true;
      try {
        const kk = await schluessel(code);
        const doc = await lesen(kk);
        if (!doc || !doc.d) throw new Error('Unter diesem Code gibt es noch nichts. Tippfehler?');
        try { await entschluesseln(kk.key, doc.d); } catch (e) { throw new Error('Code passt nicht'); }
        epoche++; s = { code: norm(code), refresh: s.refresh, zuletzt: null }; k = kk; store.set(s);
      } catch (e) { throw new Error(klartext(e)); }
      finally { verbindet = false; }
      const n = await runde(); starten(); return n;
    }
    function trennen() { clearInterval(timer); clearTimeout(deb); deb = null; ohneCode(); melde('aus'); }
    // Server-Stand kaputt oder fremd überschrieben: eigenen Stand drüberschreiben
    async function ersetzen() { const n = await runde(true); return n; }
    // Nach jeder lokalen Änderung kurz warten, dann hochladen
    function geaendert() { if (!aktiv()) return; clearTimeout(deb); deb = setTimeout(() => { deb = null; runde(); }, 1200); }

    if (!opts.ohneEvents && root.addEventListener) {
      root.addEventListener('online', () => runde());
      if (root.document) root.document.addEventListener('visibilitychange', () => {
        if (root.document.visibilityState === 'visible') runde();
        else if (deb) { clearTimeout(deb); deb = null; runde(); }   // App wird verlassen: Ausstehendes sofort hochladen
      });
    }
    return { eingerichtet, aktiv, code: () => (s.code ? schoen(s.code) : null), status: () => status, runde, starten, neu, verbinden, trennen, ersetzen, geaendert, stop: () => { clearInterval(timer); clearTimeout(deb); } };
  }

  const api = { create, neuerCode, gueltig, codeFehler, norm, schoen, schluessel, verschluesseln, entschluesseln, CONFIG };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BabySync = api;
})(typeof window !== 'undefined' ? window : globalThis);
