/* Babybauch – Benachrichtigung aufs Papa-Handy (Web Push), sobald sie was braucht.
   Das Papa-Handy erzeugt ein Schlüsselpaar und meldet sich beim Push-Dienst an. Diese Angaben („Paket“) kommen über den verschlüsselten
   Live-Abgleich zu ihr. Ihr Handy verschlüsselt den Wunsch (RFC 8291) und schickt ihn über den Boten (bote/worker.js) hin.
   Ohne Adresse in BOTE ist die Funktion unsichtbar. */
(function (root) {
  'use strict';
  const BOTE = '';   // Adresse des Cloudflare Workers, z. B. https://babybauch-bote.NAME.workers.dev
  const ABSENDER = 'https://tsubasasworld.github.io/Babybauch/', MERKER = 'babybauch_push_v1';
  const te = new TextEncoder(), S = () => root.crypto.subtle;
  const roh = (u8) => { let s = ''; u8.forEach((b) => { s += String.fromCharCode(b); }); return btoa(s); };
  const b64u = (x) => roh(x instanceof Uint8Array ? x : new Uint8Array(x)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const un = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const kette = (...xs) => { const o = new Uint8Array(xs.reduce((n, x) => n + x.length, 0)); let i = 0; xs.forEach((x) => { o.set(x, i); i += x.length; }); return o; };
  const EC = (name) => ({ name, namedCurve: 'P-256' });

  async function neueSchluessel() {
    const k = await S().generateKey(EC('ECDSA'), true, ['sign', 'verify']);
    return { o: b64u(await S().exportKey('raw', k.publicKey)), d: (await S().exportKey('jwk', k.privateKey)).d };
  }
  // Paket: e Adresse beim Push-Dienst, p/a Schlüssel des Handys, o/d Absender-Schlüssel
  function lesen(txt) {
    try { const x = JSON.parse(txt); return x && /^https:\/\//.test(x.e) && ['p', 'a', 'o', 'd'].every((k) => /^[\w-]{16,100}$/.test(x[k])) ? x : null; } catch (e) { return null; }
  }
  async function hkdf(salz, ikm, info, n) {
    const k = await S().importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
    return new Uint8Array(await S().deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: salz, info }, k, n * 8));
  }
  async function verschluesseln(text, p, a) {
    const ua = un(p), eigen = await S().generateKey(EC('ECDH'), true, ['deriveBits']), pub = new Uint8Array(await S().exportKey('raw', eigen.publicKey));
    const geheim = new Uint8Array(await S().deriveBits({ name: 'ECDH', public: await S().importKey('raw', ua, EC('ECDH'), false, []) }, eigen.privateKey, 256));
    const ikm = await hkdf(un(a), geheim, kette(te.encode('WebPush: info\0'), ua, pub), 32), salz = root.crypto.getRandomValues(new Uint8Array(16));
    const key = await S().importKey('raw', await hkdf(salz, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
    const ct = new Uint8Array(await S().encrypt({ name: 'AES-GCM', iv: await hkdf(salz, ikm, te.encode('Content-Encoding: nonce\0'), 12) }, key, kette(te.encode(text), new Uint8Array([2]))));
    return kette(salz, new Uint8Array([0, 0, 16, 0, pub.length]), pub, ct);
  }
  async function ausweis(x) {
    const teil = (o) => b64u(te.encode(JSON.stringify(o))), pub = un(x.o);
    const satz = teil({ typ: 'JWT', alg: 'ES256' }) + '.' + teil({ aud: new URL(x.e).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: ABSENDER });
    const key = await S().importKey('jwk', { kty: 'EC', crv: 'P-256', d: x.d, x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)) }, EC('ECDSA'), false, ['sign']);
    return `vapid t=${satz}.${b64u(await S().sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(satz)))}, k=${x.o}`;
  }
  /* Ergebnis: 'ok' angenommen · 'weg' Handy ist nicht mehr angemeldet · 'fehler' */
  async function senden(paket, text, opts) {
    const x = lesen(paket), o = opts || {}, ziel = o.bote || BOTE; if (!x || !ziel) return 'fehler';
    try {
      const body = JSON.stringify({ ziel: x.e, auth: await ausweis(x), daten: roh(await verschluesseln(JSON.stringify({ t: String(text).slice(0, 200) }), x.p, x.a)) });
      const r = await (o.fetch || root.fetch)(ziel, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true });
      const s = r.ok ? (await r.json()).status : 0;
      return s >= 200 && s < 300 ? 'ok' : s === 404 || s === 410 ? 'weg' : 'fehler';
    } catch (e) { return 'fehler'; }
  }

  /* ---------- Papa-Handy ---------- */
  const an = () => { try { return root.localStorage.getItem(MERKER) === '1'; } catch (e) { return false; } };
  const kann = () => !!(root.navigator && root.navigator.serviceWorker && root.PushManager && root.Notification);
  // Anmelden oder Anmeldung auffrischen; gibt das Paket für den Abgleich zurück
  async function anmelden(altesPaket) {
    const reg = await root.navigator.serviceWorker.ready, alt = lesen(altesPaket || ''), da = await reg.pushManager.getSubscription();
    if (da && alt && da.endpoint === alt.e) return altesPaket;
    if (da) await da.unsubscribe();
    const k = alt ? { o: alt.o, d: alt.d } : await neueSchluessel();
    const s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: un(k.o) });
    const paket = JSON.stringify({ e: s.endpoint, p: b64u(s.getKey('p256dh')), a: b64u(s.getKey('auth')), o: k.o, d: k.d });
    if (paket.length > 1000 || !lesen(paket)) { await s.unsubscribe(); throw new Error('Dieser Browser wird nicht unterstützt'); }
    return paket;
  }
  async function einschalten(altesPaket) {
    if (await root.Notification.requestPermission() !== 'granted') throw new Error('Benachrichtigungen sind für Babybauch nicht erlaubt');
    const p = await anmelden(altesPaket); root.localStorage.setItem(MERKER, '1'); return p;
  }
  async function auffrischen(altesPaket) { return an() && kann() && root.Notification.permission === 'granted' ? anmelden(altesPaket) : null; }
  async function ausschalten() {
    if (!an()) return; root.localStorage.removeItem(MERKER);
    try { const s = await (await root.navigator.serviceWorker.ready).pushManager.getSubscription(); if (s) await s.unsubscribe(); } catch (e) { /* schon weg */ }
  }
  const api = { eingerichtet: () => !!BOTE, kann, an, einschalten, auffrischen, ausschalten, senden, lesen, neueSchluessel, verschluesseln, ausweis, b64u, un };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BabyPush = api;
})(typeof window !== 'undefined' ? window : globalThis);
