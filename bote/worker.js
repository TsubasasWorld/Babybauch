/* Babybauch – Bote für Benachrichtigungen (Cloudflare Worker, Gratis-Tarif).
   Nimmt ein fertig verschlüsseltes Päckchen aus der App und gibt es an den Push-Dienst von Apple, Google, Mozilla oder Microsoft weiter.
   Speichert nichts, kennt keine Schlüssel und kann den Inhalt nicht lesen. */
const ERLAUBT = ['https://tsubasasworld.github.io'];
const ZIELE = ['web.push.apple.com', 'fcm.googleapis.com', 'jmt17.google.com', 'updates.push.services.mozilla.com'];
const zielOk = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && !x.port && !x.username && (ZIELE.includes(x.hostname) || x.hostname.endsWith('.notify.windows.com')); } catch (e) { return false; } };

export default {
  async fetch(req) {
    const von = req.headers.get('Origin') || '', ok = ERLAUBT.includes(von);
    const kopf = { 'Access-Control-Allow-Origin': ok ? von : ERLAUBT[0], 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Max-Age': '86400', Vary: 'Origin', 'Content-Type': 'application/json' };
    const antwort = (code, o) => new Response(JSON.stringify(o), { status: code, headers: kopf });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: kopf });
    if (req.method !== 'POST') return antwort(405, { fehler: 'nur POST' });
    if (!ok) return antwort(403, { fehler: 'fremde Seite' });
    const roh = await req.text();
    if (roh.length > 8000) return antwort(413, { fehler: 'zu groß' });
    let o; try { o = JSON.parse(roh); } catch (e) { return antwort(400, { fehler: 'kein JSON' }); }
    if (!o || !zielOk(o.ziel) || typeof o.auth !== 'string' || !/^vapid t=[\w.-]+, k=[\w-]+$/.test(o.auth) || typeof o.daten !== 'string') return antwort(400, { fehler: 'ungültig' });
    let daten; try { daten = Uint8Array.from(atob(o.daten), (c) => c.charCodeAt(0)); } catch (e) { return antwort(400, { fehler: 'ungültig' }); }
    try {
      const r = await fetch(o.ziel, { method: 'POST', redirect: 'manual', body: daten, headers: { Authorization: o.auth, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '43200', Urgency: 'high' } });
      return antwort(200, { status: r.status });   // 201 = angenommen, 404/410 = Anmeldung am Handy gibt es nicht mehr
    } catch (e) { return antwort(502, { fehler: 'Push-Dienst nicht erreichbar' }); }
  },
};
