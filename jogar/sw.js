// Guarda o jogo no aparelho. A página vem sempre da internet quando dá; os arquivos com versão (?v=) e as vozes vêm do que já foi baixado.
const C = 'guara-1';
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('guara-') && k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));
const poe = async (c, req, r) => { if (!r || !(r.ok || r.type === 'opaque')) return r; const u = new URL(req.url); if (u.search.startsWith('?v=')) for (const k of await c.keys()) { const o = new URL(k.url); if (o.pathname === u.pathname && o.search !== u.search) await c.delete(k); } await c.put(req, r.clone()); return r; };
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || !/^https?:$/.test(u.protocol)) return; const meu = u.origin === location.origin, fonte = /(^|\.)(googleapis|gstatic|jsdelivr|cloudflare|unpkg)\.com$|jsdelivr\.net$/.test(u.hostname); if (!meu && !fonte) return;
  const fixo = fonte || u.search.startsWith('?v=') || u.pathname.includes('/voz/') || /\.png$/.test(u.pathname);
  e.respondWith((async () => { const c = await caches.open(C), nav = q.mode === 'navigate', ch = nav ? new Request(new URL('index.html', registration.scope)) : q; if (fixo) { const r = await c.match(q); if (r) return r; return poe(c, q, await fetch(q)); } try { return await poe(c, ch, await fetch(q)); } catch (x) { const r = await c.match(ch); if (r) return r; throw x; } })());
});
addEventListener('message', e => { const L = [...(e.data.guarda || []), ...(e.data.voz || [])]; if (L.length) e.waitUntil((async () => { const c = await caches.open(C); for (const u of L) { const q = new Request(new URL(u, registration.scope)); if (!await c.match(q)) try { await poe(c, q, await fetch(q)); } catch (x) {} } })()); });