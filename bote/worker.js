/* Bote für Benachrichtigungen aus Babybauch, Ideal und Arbeitszeit (Cloudflare Worker „app-bote“, Gratis-Tarif).
   POST /      sofort schicken: { ziel, auth, daten }                        (Babybauch, nichts wird gespeichert)
   POST /plan  Zeitplan ablegen: { id, ziel, o, d, liste: [{ t, daten }] }   (Ideal, Arbeitszeit; ersetzt den alten, leere Liste löscht)
   Jede Minute (Cron „* * * * *“) geht Fälliges raus. Texte sind schon am Handy verschlüsselt, der Bote kann sie nicht lesen.
   Braucht die D1-Datenbank als Bindung DB. Tabelle legt sich selbst an. */
const ERLAUBT = ['https://tsubasasworld.github.io'];
const ZIELE = ['web.push.apple.com', 'fcm.googleapis.com', 'jmt17.google.com', 'updates.push.services.mozilla.com'];
const MAX_LISTE = 80, MAX_GERAETE = 200, ZU_SPAET = 30 * 60000;
const zielOk = (u) => { try { const x = new URL(u); return u.length < 1000 && x.protocol === 'https:' && !x.port && !x.username && (ZIELE.includes(x.hostname) || x.hostname.endsWith('.notify.windows.com')); } catch (e) { return false; } };
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64u = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un = (s) => bytes(s.replace(/-/g, '+').replace(/_/g, '/'));

const schicken = (ziel, auth, daten) => fetch(ziel, { method: 'POST', redirect: 'manual', body: daten, headers: { Authorization: auth, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '43200', Urgency: 'high' } });
async function ausweis(ziel, o, d) {
  const teil = (x) => b64u(new TextEncoder().encode(JSON.stringify(x))), pub = un(o);
  const satz = teil({ typ: 'JWT', alg: 'ES256' }) + '.' + teil({ aud: new URL(ziel).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: ERLAUBT[0] + '/' });
  const key = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', d, x: b64u(pub.slice(1, 33)), y: b64u(pub.slice(33, 65)) }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  return `vapid t=${satz}.${b64u(new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(satz))))}, k=${o}`;
}
const tabelle = (db) => db.prepare('CREATE TABLE IF NOT EXISTS geraet (id TEXT PRIMARY KEY, ziel TEXT NOT NULL, o TEXT NOT NULL, d TEXT NOT NULL, liste TEXT NOT NULL, naechste INTEGER NOT NULL)').run();

async function plan(o, db) {
  if (!o || !/^[a-f0-9]{32}$/.test(o.id) || !Array.isArray(o.liste) || o.liste.length > MAX_LISTE) return [400, { fehler: 'ungültig' }];
  await tabelle(db);
  if (!o.liste.length) { await db.prepare('DELETE FROM geraet WHERE id = ?').bind(o.id).run(); return [200, { ok: 0 }]; }
  const jetzt = Date.now(), gut = o.liste.every((x) => x && Number.isInteger(x.t) && x.t < jetzt + 60 * 864e5 && typeof x.daten === 'string' && /^[A-Za-z0-9+/=]{40,1500}$/.test(x.daten));
  if (!gut || !zielOk(o.ziel) || !/^[\w-]{87}$/.test(o.o) || !/^[\w-]{43}$/.test(o.d)) return [400, { fehler: 'ungültig' }];
  const liste = o.liste.filter((x) => x.t > jetzt).map(({ t, daten }) => ({ t, daten })).sort((a, b) => a.t - b.t);
  if (!liste.length) { await db.prepare('DELETE FROM geraet WHERE id = ?').bind(o.id).run(); return [200, { ok: 0 }]; }
  const da = await db.prepare('SELECT COUNT(*) AS n FROM geraet WHERE id <> ?').bind(o.id).first();
  if (da.n >= MAX_GERAETE) return [429, { fehler: 'voll' }];
  await db.prepare('INSERT INTO geraet (id, ziel, o, d, liste, naechste) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET ziel = excluded.ziel, o = excluded.o, d = excluded.d, liste = excluded.liste, naechste = excluded.naechste')
    .bind(o.id, o.ziel, o.o, o.d, JSON.stringify(liste), liste[0].t).run();
  return [200, { ok: liste.length }];
}

async function faellig(db) {
  await tabelle(db);
  const jetzt = Date.now(), { results } = await db.prepare('SELECT * FROM geraet WHERE naechste <= ? LIMIT 40').bind(jetzt).all();
  await Promise.all(results.map(async (g) => {
    try {
      const alle = JSON.parse(g.liste), dran = alle.filter((x) => x.t <= jetzt && x.t > jetzt - ZU_SPAET), rest = alle.filter((x) => x.t > jetzt);
      // Zuerst austragen, dann schicken: nie doppelt. Hat das Handy inzwischen einen neuen Plan geschickt, gilt der.
      const r = rest.length ? await db.prepare('UPDATE geraet SET liste = ?, naechste = ? WHERE id = ? AND liste = ?').bind(JSON.stringify(rest), rest[0].t, g.id, g.liste).run()
        : await db.prepare('DELETE FROM geraet WHERE id = ? AND liste = ?').bind(g.id, g.liste).run();
      if (!r.meta.changes || !dran.length) return;
      const auth = await ausweis(g.ziel, g.o, g.d);
      for (const x of dran) {
        const a = await schicken(g.ziel, auth, bytes(x.daten));
        if (a.status === 404 || a.status === 410) { await db.prepare('DELETE FROM geraet WHERE id = ? AND ziel = ?').bind(g.id, g.ziel).run(); break; }
        if (a.status >= 300) console.log('Push-Dienst antwortet', a.status);
      }
    } catch (e) { console.log('Fehler', e.message); }
  }));
}

export default {
  async fetch(req, env) {
    const von = req.headers.get('Origin') || '', ok = ERLAUBT.includes(von);
    const kopf = { 'Access-Control-Allow-Origin': ok ? von : ERLAUBT[0], 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Max-Age': '86400', Vary: 'Origin', 'Content-Type': 'application/json' };
    const antwort = (code, o) => new Response(JSON.stringify(o), { status: code, headers: kopf });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: kopf });
    if (req.method !== 'POST') return antwort(405, { fehler: 'nur POST' });
    if (!ok) return antwort(403, { fehler: 'fremde Seite' });
    const istPlan = new URL(req.url).pathname === '/plan', roh = await req.text();
    if (roh.length > (istPlan ? 130000 : 8000)) return antwort(413, { fehler: 'zu groß' });
    let o; try { o = JSON.parse(roh); } catch (e) { return antwort(400, { fehler: 'kein JSON' }); }
    if (istPlan) { try { return antwort(...await plan(o, env.DB)); } catch (e) { console.log('Plan', e.message); return antwort(500, { fehler: 'Speicher' }); } }
    if (!o || !zielOk(o.ziel) || typeof o.auth !== 'string' || !/^vapid t=[\w.-]+, k=[\w-]+$/.test(o.auth) || typeof o.daten !== 'string') return antwort(400, { fehler: 'ungültig' });
    let daten; try { daten = bytes(o.daten); } catch (e) { return antwort(400, { fehler: 'ungültig' }); }
    try { return antwort(200, { status: (await schicken(o.ziel, o.auth, daten)).status }); }   // 201 = angenommen, 404/410 = Anmeldung am Handy gibt es nicht mehr
    catch (e) { return antwort(502, { fehler: 'Push-Dienst nicht erreichbar' }); }
  },
  async scheduled(ereignis, env) { await faellig(env.DB); },
};
