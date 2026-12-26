// Jogo online: salas com senha e código, até quatro pessoas no mesmo mundo.
// Quem abre a sala simula os zumbis e o relógio; os outros mandam tiros, construções e recebem o resultado.
// Tudo que chega dos outros é conferido antes de usar.
const REDE = { max: 4, hz: 14, cores: ['#ffb03a', '#5fd0ff', '#ff8ad0', '#8fe07a'], abc: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', cod: 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' };
{
  const O = {}; for (const k of ['xinit', 'xbind', 'start', 'frame', 'draw', 'hud', 'hurt', 'perna', 'queima', 'waves', 'nextWave', 'spawn', 'cards', 'over', 'keep', 'pause', 'blast', 'near', 'xdraw', 'openBox', 'useSlow', 'step', 'mord', 'foe', 'shoot', 'choose', 'toss1', 'bite']) O[k] = Z[k];
  const num = (v, a, b, d = 0) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : d, nome = s => String(s || '').replace(/[^\p{L}\p{N} _.!-]/gu, '').trim().slice(0, 14) || 'Jogador', titulo = s => String(s || '').replace(/[^\p{L}\p{N} _.!-]/gu, '').trim().slice(0, 22) || 'Sala';
  const c64 = v => REDE.abc[clamp(Math.round(v), 0, 63)], d64 = c => Math.max(REDE.abc.indexOf(c), 0), p3 = v => { const n = clamp(Math.round(v * 20) + 131072, 0, 262143); return REDE.abc[n >> 12] + REDE.abc[n >> 6 & 63] + REDE.abc[n & 63]; }, u3 = s => ((d64(s[0]) << 12 | d64(s[1]) << 6 | d64(s[2])) - 131072) / 20;
  const r2 = v => Math.round(v * 100) / 100, r1 = v => Math.round(v * 10) / 10, TIPOS = () => Object.keys(KIND), chaveB = b => b.k + Math.round(b.x * 2) + '_' + Math.round(b.y * 2) + '_' + Math.round(b.z * 2) + '_' + b.r, ECH = /^[a-z0-9]{2,12}?-?\d{1,7},-?\d{1,7}$/i;
  const giraP = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k, agora = () => performance.now() / 1000;
  const resumo = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
  const nomeSala = async (c, senha) => 'g-' + c.toLowerCase() + '-' + (await resumo('guara|' + c + '|' + senha));
  const msg = t => { $('zonmsg').textContent = t || ''; };

  // ---------- conexão e lista de salas ----------
  const L = { room: null, fase: 0, vez: 0 };
  const estado = () => { const e = $('zonst'), on = L.room && L.room.connected(); e.className = on ? 'on' : L.fase === 2 ? 'no' : ''; e.textContent = on ? 'Conectado' : L.fase === 2 ? 'Fora do ar' : 'Conectando'; $('zonoff').hidden = L.fase !== 2; };
  const fora = t => { L.fase = 2; $('zonoff').firstElementChild.textContent = t; estado(); };
  const conecta = async () => {
    if (L.room || L.fase === 1) return; L.fase = 1; estado(); const vez = ++L.vez, SEM = 'Não deu para conectar. O online funciona no link do jogo, com você logado na sua conta. O resto do jogo continua funcionando sozinho.';
    if (!window.claude || !window.claude.use) return fora(SEM); setTimeout(() => { if (vez === L.vez && !L.room) $('zonst').textContent = 'Ainda conectando'; }, 9000);
    let r = null; try { r = await window.claude.use('room'); } catch (e) {} if (vez !== L.vez) return; if (!r) return fora(SEM); L.room = r; L.fase = 3; const cai = () => { L.room = null; fora(SEM); if (Z.rd) Z.fecha('A conexão caiu.'); }; r.onPeers(() => lista(), cai); r.onConnection(() => { estado(); lista(); }, () => {}); estado(); lista();
  };
  const salas = () => { if (!L.room) return []; const M = new Map(); for (const q of L.room.peers()) { const s = q.presence && q.presence.sala; if (!s || typeof s !== 'object' || q.sameTab) continue; const c = String(s.c || '').toUpperCase(); if (!/^[A-Z2-9]{5}$/.test(c)) continue; M.set(c, { c, n: titulo(s.n), d: nome(s.d), q: num(s.q, 1, REDE.max, 1), t: !!s.t, w: num(s.w, 0, 9999) }); } return [...M.values()].slice(0, 30); };
  const lista = () => {
    if ($('zon').hidden) return; const S = salas(), E = $('zonl'); E.textContent = ''; if (!S.length) { const p = document.createElement('p'); p.textContent = L.room ? 'Nenhuma sala aberta. Abra a sua e mande o código.' : 'As salas aparecem aqui quando conectar.'; E.append(p); return; }
    for (const s of S) { const b = document.createElement('button'), a = document.createElement('span'), i = document.createElement('small'); a.textContent = s.n + (s.t ? ', com senha' : ''); i.textContent = `${s.d}, ${s.q} de ${REDE.max}${s.w ? ', dia ' + s.w : ', esperando'}`; b.append(a, i); b.onclick = () => { $('zonc').value = s.c; if (s.t && !$('zoncs').value) { msg('Essa sala tem senha. Digite a senha e clique em Entrar.'); $('zoncs').focus(); } else entra(s.c, s.t ? $('zoncs').value : ''); }; E.append(b); }
  };
  const euNome = () => { const n = nome($('zonnome').value); save.nome = n; $('zonnome').value = n; store(); return n; };
  const novo = o => Object.assign({ slot: -1, pl: new Map(), fx: [], fs: 1 + (Date.now() % 1e6), ops: [], os: 1, acc: {}, hit: new Map(), tiros: 0, env: 0, wv: 0, blk: {}, jogo: 0, t0: agora(), sg: new Set(), so: new Set(), sb: new Set(), pa: new Map(), pr: new Map(), lev: {}, dn: 0, ck: 0, sup: 0, supx: 0, visto: agora() }, o);
  const eu = R => R.peers().find(q => q.sameTab);

  const abre = async () => {
    if (!L.room || Z.rd || L.ocup) return msg(L.room ? '' : 'Ainda não conectou.'); L.ocup = 1; msg('Abrindo a sala...');
    try { const c = Array.from(crypto.getRandomValues(new Uint8Array(5)), b => REDE.cod[b % REDE.cod.length]).join(''), senha = $('zonsen').value.trim(), n = euNome(), R = await L.room.join(await nomeSala(c, senha)); Z.rd = novo({ R, host: true, slot: 0, c, sala: titulo($('zonsala').value || 'Sala de ' + n), nome: n, tr: !!senha, ok: [null] }); msg(''); R.onPeers(() => {}, () => Z.rd && Z.rd.R === R && Z.fecha('A sala caiu.')); espera(); } catch (e) { msg('Não deu para abrir a sala agora. Tente de novo.'); } L.ocup = 0;
  };
  const entra = async (cod, senha) => {
    const c = String(cod || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!L.room) return msg('Ainda não conectou.'); if (c.length !== 5) return msg('O código tem 5 letras e números.'); if (Z.rd || L.ocup) return; L.ocup = 1; msg('Entrando...'); const s = salas().find(s => s.c === c); let R;
    try {
      R = await L.room.join(await nomeSala(c, String(senha || '').trim())); const n = euNome(), t = agora(); R.presence({ v: 1, n }); let h = null; while (agora() - t < 6 && !(h = R.peers().find(q => !q.sameTab && q.presence.h === 1))) await new Promise(r => setTimeout(r, 150));
      if (!h) { R.leave(); msg(!s ? 'Não achei sala com esse código. Confira se a pessoa está com a sala aberta.' : s.t ? 'Senha errada.' : 'A sala não respondeu. Tente de novo.'); L.ocup = 0; return; }
      const m = eu(R), meu = m && m.peer; let ok = -1; while (agora() - t < 12) { const q = R.peers().find(q => q.peer === h.peer); ok = q && Array.isArray(q.presence.ok) ? q.presence.ok.indexOf(meu) : -1; if (ok > 0) break; await new Promise(r => setTimeout(r, 150)); }
      if (ok < 1) { R.leave(); msg('Essa sala está cheia.'); L.ocup = 0; return; } Z.rd = novo({ R, host: false, slot: ok, c, sala: s ? s.n : 'Sala ' + c, nome: n, hp: h.peer }); R.onPeers(() => {}, () => Z.rd && Z.rd.R === R && Z.fecha('A sala caiu.')); msg(''); espera();
    } catch (e) { if (R) R.leave().catch(() => {}); msg('Não deu para entrar agora. Tente de novo.'); } L.ocup = 0;
  };
  const espera = () => { const r = Z.rd; $('zonin').hidden = !!r; $('zonsl').hidden = !r; if (!r) return lista(); $('zonsn').textContent = r.sala; $('zoncg').querySelector('b').textContent = r.c; $('zongo').hidden = !r.host; $('zoncont').hidden = !r.host || !save.online; if (save.online) $('zoncont').textContent = 'Continuar do dia ' + save.online.wave; $('zoncont').classList.add('go'); $('zongo').classList.toggle('go', !save.online); $('zongo').textContent = save.online ? 'Começar do zero' : 'Começar'; $('zonav').textContent = r.host ? (r.tr ? 'Mande o código e a senha. ' : 'Mande o código. ') + 'Você pode começar sozinho: quem chegar depois entra no meio do jogo.' : 'Esperando quem abriu a sala começar.'; nomes(); };
  const nomes = () => { const r = Z.rd, E = $('zonp'); if (!r) return; const N = [[r.slot, r.nome + ' (você)'], ...[...r.pl.values()].map(q => [q.slot, q.nome])].sort((a, b) => a[0] - b[0]), k = JSON.stringify(N); if (r.nk === k) return; r.nk = k; E.textContent = ''; for (const [s, n] of N) { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('small'); a.textContent = n; a.style.color = ['#b05f00', '#0b6f8a', '#a8307a', '#2f7a2a'][s] || ''; b.textContent = s ? 'Convidado' : 'Abriu a sala'; li.append(a, b); E.append(li); } };

  // ---------- empacotar a horda ----------
  const pacote = () => { const K = TIPOS(); let s = '', n = 0; for (const q of Z.zs) { if (q.dead > 1.2 || n >= 46) continue; n++; if (q.id === undefined) q.id = (Z.zid = ((Z.zid || 0) + 1) % 4096); const f = (q.dead ? 1 : 0) | (q.atk > 0 ? 2 : 0) | (q.crawl ? 4 : 0) | (q.hd ? 0 : 8) | (q.fuse > 0 || q.gri > 0 ? 16 : 0) | (q.fogo > 0 ? 32 : 0), a = ((q.yaw % 6.2832) + 6.2832) % 6.2832; s += REDE.abc[q.id >> 6] + REDE.abc[q.id & 63] + c64(K.indexOf(q.k)) + p3(q.x) + p3(q.z) + c64(Math.floor(a * 10.18) % 64) + c64(f) + c64((q.y - Z.g(q.x, q.z)) * 4) + c64(Math.round(clamp(q.rise, 0, 1) * 15) | (q.hop > 0 ? 32 : 0)) + c64(q.hp / (q.mx || q.hp || 1) * 63); } return s; };
  const abreH = s => {
    const K = TIPOS(), M = new Map(Z.zs.filter(q => q.id !== undefined).map(q => [q.id, q])), V = new Set(); if (typeof s !== 'string') return;
    for (let i = 0; i + 14 <= s.length && i < 14 * 60; i += 14) {
      const t = s.slice(i, i + 14), id = d64(t[0]) << 6 | d64(t[1]), k = K[d64(t[2])]; if (!k) continue; V.add(id); let q = M.get(id); const x = u3(t.slice(3, 6)), z = u3(t.slice(6, 9)), yaw = d64(t[9]) / 10.18, f = d64(t[10]), oy = d64(t[11]) / 4, r = d64(t[12]), hp = d64(t[13]);
      if (!q || q.k !== k && q.k !== 'armor' || q.dead && !(f & 1)) { if (q) Z.zs.splice(Z.zs.indexOf(q), 1); if (f & 1) continue; q = { id, k, x, z, y: Z.g(x, z) + oy, s: KIND[k].s, sp: KIND[k].sp, ph: Math.random() * 6, rise: (r & 15) / 15, atk: 0, cd: 0, st: 0, yaw, dead: 0, hd: true, side: rnd(2), th: 3, gr: Math.random() * 5, mx: 1000, hp: 1000, px: 1, t1: 9 }; Z.zs.push(q); }
      q.k = k; q.s = KIND[k].s; q.tx = x; q.tz = z; q.tw = yaw; q.oy = oy; q.tr = (r & 15) / 15; q.hp = Math.max(hp / 63 * 1000, 1); q.crawl = f & 4 ? 1 : 0; if (f & 2 && !q.atk) { q.atk = 0.001; Z.voz(q, 'atk'); } q.gri = f & 16 ? 0.3 : 0; if (f & 32) q.fogo = 0.4; if (r & 32 && !(q.hop > 0)) q.hop = 0.5;
      if (f & 1 && !q.dead) { q.dead = 0.001; q.fd = f & 8 ? 0 : Math.random() * 3 | 0; q.fx = 0; if (f & 8) { q.hd = false; for (let j = 0; j < 16; j++) puff(q.x, q.y + 1.8 * q.s, q.z, rnd(5), 1 + Math.random() * 4, rnd(5), (0.07 + Math.random() * 0.13) * q.s, 0.7, 4, 14, 0.95); } Z.mancha(q.x + rnd(0.3), Math.max(Z.g(q.x, q.z), Z.hfl(q.x, q.z, q.y + 0.5)), q.z + rnd(0.3), 0.9 * Math.min(q.s, 2.2), 1); Z.voz(q, 'die'); }
    }
    Z.zs = Z.zs.filter(q => q.dead || V.has(q.id));
  };

  // ---------- mundo: peças, árvores derrubadas, baús abertos ----------
  const mundo = () => Z.builds.slice(0, 150).map(b => [b.k, r2(b.cx), r2(b.cz), r2(b.by), r2(b.y), b.r, r2(b.x), r2(b.z), bitsB(b)].join(',')).join(';') + '#' + [...Z.mem.gone].join('|') + '#' + [...Z.mem.open].join('|');
  const peca = a => { const k = String(a[0]); if (!BHP[k] || !PIECE[k]) return null; const n = a.slice(1, 9).map(Number); if (n.some(v => !isFinite(v) || Math.abs(v) > 1e5)) return null; const b = { k, cx: n[0], cz: n[1], by: n[2], y: n[3], r: ((n[4] | 0) % 4 + 4) % 4, x: n[5], z: n[6], mt: n[7] & 2 ? 1 : 0, ab: n[7] & 4 ? 1 : 0, sf: n[7] & 6 }; b.max = maxB(b); b.hp = n[7] & 1 ? b.max * 0.4 : b.max; return b; };
  const some = k => { if (Z.mem.gone.has(k)) return; Z.mem.gone.add(k); const e = World.ents.find(e => !e.gone && ekey(e) === k); if (!e) return; e.gone = 1; Z.obs = Z.obs.filter(o => o.e !== e); Z.hs = Z.homes(); if (WOODY[e.t]) { Z.falls.push({ e, t: 0, r: Math.random() * 6 }); if (Z.p && Math.hypot(e.x - Z.p.x, -e.d - Z.p.z) < 40) Snd.play('chop', 1); } };
  const abriu = k => { if (Z.mem.open.has(k)) return; Z.mem.open.add(k); const e = World.ents.find(e => ekey(e) === k); if (e) e.open = 1; };
  const recebeMundo = s => {
    const r = Z.rd, [B, G, A] = s.split('#'), H = new Map(), t = agora(); for (const l of (B || '').split(';')) { if (!l) continue; const b = peca(l.split(',')); if (b) H.set(chaveB(b), b); if (H.size >= 150) break; }
    for (const M of [r.pa, r.pr]) for (const [k, v] of M) if (t - v > 6) M.delete(k); const meus = new Map(Z.builds.map(b => [chaveB(b), b])), out = []; for (const [k, b] of meus) if (H.has(k)) { const h = H.get(k); if (Math.abs(performance.now() - (b.tm || -9e3)) > 4000) poeB(b, bitsB(h)); b.hp = h.hp < h.max * 0.45 ? h.hp : Math.max(b.hp, h.max * 0.5); out.push(b); } else if (r.pa.has(k)) out.push(b); for (const [k, b] of H) if (!meus.has(k) && !r.pr.has(k)) { out.push(b); if (r.pronto) Z.bpop.push({ b, t: 0 }); }
    Z.builds = out; r.sb = new Set(out.map(chaveB)); for (const k of (G || '').split('|')) if (ECH.test(k)) { r.sg.add(k); some(k); } for (const k of (A || '').split('|')) if (ECH.test(k)) { r.so.add(k); abriu(k); } Z.region(); r.pronto = 1;
  };
  const difere = () => { const r = Z.rd, t = agora(); if (!r.pronto) return; const op = (...a) => r.ops.push([r.os++, ...a]); for (const k of Z.mem.gone) if (!r.sg.has(k)) { r.sg.add(k); op('f', k); } for (const k of Z.mem.open) if (!r.so.has(k)) { r.so.add(k); op('o', k); } const N = new Set(); for (const b of Z.builds) { const k = chaveB(b); N.add(k); if (!r.sb.has(k)) { r.pa.set(k, t); b.sf = bitsB(b) & 6; op('b', b.k, r2(b.cx), r2(b.cz), r2(b.by), r2(b.y), b.r, r2(b.x), r2(b.z), b.sf); } else if ((bitsB(b) & 6) !== (b.sf || 0)) { b.sf = bitsB(b) & 6; op('u', k, b.sf); } } for (const k of r.sb) if (!N.has(k)) { r.pr.set(k, t); op('x', k); } r.sb = N; };

  // ---------- o que aconteceu agora: ácido, pedra, explosão, mordida, prêmio ----------
  const fx = (...a) => { const r = Z.rd; r.fx.push([r.fs++, ...a]); r.fx.forEach((f, i) => { if (i === r.fx.length - 1) f.t = agora(); }); if (r.fx.length > 40) r.fx.shift(); };
  const noFx = (q, f) => {
    const r = Z.rd, t = f[1], n = f.slice(2), N = (i, a = 1e5) => num(n[i], -a, a), daSala = q.slot === 0;
    if (t === 'a' && daSala) Z.acid.push({ x: N(0), y: N(1), z: N(2), vx: N(3, 80), vy: N(4, 80), vz: N(5, 80), l: 4, px: 1 }); else if (t === 'r' && daSala) Z.rocks.push({ x: N(0), y: N(1), z: N(2), vx: N(3, 80), vy: N(4, 80), vz: N(5, 80), r: 0, px: 1 });
    else if (t === 'e') { const x = N(0), y = N(1), z = N(2), R = num(n[3], 1, 12, 5), k = num(n[4], 0.3, 2, 1), d = Math.hypot(x - Z.p.x, z - Z.p.z); if (d > 160) return; Z.fireball(x, y, z, R, k); shake = Math.max(shake, clamp(1.4 * k - d * 0.04, 0, 1)); Snd.play('boom', k * clamp(1.2 - d / 120, 0.15, 1)); if (n[5] && d < 4) Z.bite(20 * (1 - d / 6), x, z); }
    else if (t === 'd' && daSala && n[0] === r.slot) Z.bite(num(n[1], 0, 90), N(2), N(3)); else if (t === 'k' && daSala && n[0] === r.slot) premio(String(n[1]), !!n[2], N(3), N(4)); else if (t === 'L' && n[0] === r.slot && mode === 'zdown' && q.vivo) levanta(q.nome + ' te levantou', 50);
    else if (t === 'i') { const it = item(n[1]); if (it && typeof n[0] === 'string' && n[0].length < 24 && Z.items.length < 60) Z.items.push({ it, uid: n[0], x: N(2), y: N(3), z: N(4), vx: N(5, 20), vy: 3.2, vz: N(6, 20) }); } else if (t === 'o') { if (Z.fogs && Z.fogs.length < 12) Z.fogs.push({ x: N(0), y: N(1), z: N(2), n: 0, ok: 0, t: 0, l: 0, px: 1 }); } else if (t === 'g') Z.items = Z.items.filter(e => !e.uid || e.uid !== n[0]);
    else if (t === 'F' && daSala) acaba(); else if (t === 'm') { const x = N(0), z = N(2); Z.mls.push({ x, y: N(1), z, vx: N(3, 60), vy: N(4, 60), vz: N(5, 60), l: 5, px: 1 }); }
  };
  // arma largada no chão: confere tudo antes de criar
  const item = o => { if (!o || typeof o !== 'object') return null; const n = Math.round(num(o.n, 1, 500, 1)); if (o.k === 'gun') { const g = gunBy(String(o.id)); if (!g || !ARMA[g.id]) return null; const m = {}, M = o.m && typeof o.m === 'object' ? o.m : {}; for (const s in MSLOT) if (typeof M[s] === 'string' && MODS[M[s]] && MODS[M[s]].s === s && fits(M[s], g.id)) m[s] = M[s]; if (M.rar) m.rar = num(M.rar, 0, 3) | 0; return { k: 'gun', id: g.id, a: Math.round(num(o.a, 0, 400)), m }; } if (o.k === 'am' && AMMO[o.t]) return { k: 'am', t: o.t, n }; if (o.k === 'mod' && MODS[o.id]) return { k: 'mod', id: o.id }; if (/^(kit|nade|slow)$/.test(o.k)) return { k: o.k, n: Math.min(n, 10) }; return null; };
  const premio = (k, head, x, z) => {
    const K = KIND[k], p = Z.p; if (!K) return; Z.kills++; if (head) Z.heads++; Z.combo++; Z.comboT = 2.6; const m = Math.min(1 + Math.floor(Z.combo / 5), 8), v = Math.round(K.pts * (head ? 1.5 : 1) * m); Z.score += v; if (head) toast('Na cabeça', v, 'good'); else if (k !== 'walk') toast(K.n, v, k === 'boss' ? 'big' : 'good');
    Z.ev('kill'); if (head) Z.ev('head'); Z.gxp(K.pts / 10); p.hp = Math.min(p.max, p.hp + p.leech); const g = K.pts > 2000; if (g) Z.ev('boss'); const mt = g ? 40 : k === 'brute' ? 6 : Math.random() < 0.3 ? 2 : 0; p.metal += mt; const r = Math.random(), q = { x, z }; if (g) { Z.drop('kit', q); Z.drop('crate', { x: x + 1.5, z }); } else if (r < 0.05) Z.drop('kit', q); else if (r < 0.085) Z.drop('crate', q);
    for (let i = g ? 5 : k === 'brute' || Math.random() < 0.16 ? 1 : 0; i > 0; i--) Z.spill(Z.pack(Z.myAmmo(), g ? 1.5 : 0.5), x, Z.g(x, z) + 1, z, rnd(3), rnd(3), 60);
  };
  const levanta = (t, hp) => { const r = Z.rd; r.dn = 0; mode = 'zplay'; Z.p.hp = Math.min(hp, Z.p.max); Z.lastHit = Z.t; r.salvo = Z.t + 4; show(null); $('zhud').hidden = false; toast(t, 0, 'big'); Snd.play('perfect'); Z.grab(); };
  const acaba = () => { const r = Z.rd; if (!r || r.fim) return; r.fim = 1; O.over.call(Z); $('zcont').hidden = true; $('zagain').textContent = r.host ? 'Jogar de novo' : 'Esperar a próxima'; };

  // quem abriu a sala aplica o tiro de outra pessoa sem dar o prêmio para si
  const bate = (slot, id, dmg, head, dx, dz) => {
    const q = Z.zs.find(q => q.id === id); if (!q || q.dead) return; const p = Z.p, S = [Z.kills, Z.heads, Z.score, Z.combo, Z.comboT, Z.seqn, Z.seqt, Z.fimT, Z.drops, p.hp, p.metal, p.boom, p.xp], g = Z.gxp, ev = Z.ev, k = q.k, x = q.x, z = q.z; Z.gxp = Z.ev = () => {}; Z.guest = true; Z.drops = []; Z.seqt = 0; p.boom = 0; if (k === 'armor' && !head) dmg *= 0.62;
    try { O.hurt.call(Z, q, dmg, head, dx, dz, true); } finally { Z.gxp = g; Z.ev = ev; Z.guest = false; [Z.kills, Z.heads, Z.score, Z.combo, Z.comboT, Z.seqn, Z.seqt, Z.fimT, Z.drops, p.hp, p.metal, p.boom, p.xp] = S; } if (q.dead) fx('k', slot, k, head ? 1 : 0, r1(x), r1(z));
  };
  const faz = (q, o) => {
    const t = o[1], a = o.slice(2); if (t === 'h') bate(q.slot, num(a[0], 0, 4095, -1), num(a[1], 0, 9000), !!a[2], num(a[3], -14, 14), num(a[4], -14, 14)); else if (t === 'q') { const z = Z.zs.find(z => z.id === a[0]); if (z) O.queima.call(Z, z, num(a[1], 0, 5)); } else if (t === 'p') { const z = Z.zs.find(z => z.id === a[0]); if (z) O.perna.call(Z, z, z.y + 0.3, num(a[1], 0, 999)); }
    else if (t === 'b') { const b = peca([...a.slice(0, 8), a[8] & 6]); if (b && Z.builds.length < 150 && !Z.builds.some(e => chaveB(e) === chaveB(b))) { Z.builds.push(b); Z.bpop.push({ b, t: 0 }); } } else if (t === 'u') { const b = Z.builds.find(b => chaveB(b) === a[0]); if (b) poeB(b, a[1] & 6); } else if (t === 'x') { const b = Z.builds.find(b => chaveB(b) === a[0]); if (b && !(b.k === 'bau' && (b.items || []).some(s => s))) Z.builds = Z.builds.filter(e => e !== b); }
    else if (t === 'f' && ECH.test(a[0])) some(a[0]); else if (t === 'o' && ECH.test(a[0])) abriu(a[0]); else if (t === 'n' && Z.prep) Z.spawnT = 0; else if (t === 's' && Z.sup && Z.rd.sup === a[0]) Z.sup = null; else if (t === 't') Z.slowT = 9;
  };

  // ---------- receber ----------
  const recebe = () => {
    const r = Z.rd, R = r.R, T = R.peers(), t = agora(), vivos = new Set(); if (r.host) { const m = eu(R); if (m) r.ok[0] = m.peer; for (let i = 1; i < r.ok.length; i++) if (r.ok[i] && !T.some(q => q.peer === r.ok[i])) { r.sai = r.sai || {}; r.sai[r.ok[i]] = r.sai[r.ok[i]] || t; if (t - r.sai[r.ok[i]] > 4) { delete r.sai[r.ok[i]]; r.ok[i] = null; } } else if (r.sai) delete r.sai[r.ok[i]]; for (const q of T) if (!q.sameTab && q.kind !== 'agent' && q.presence.v === 1 && !r.ok.includes(q.peer)) for (let i = 1; i < REDE.max; i++) if (!r.ok[i]) { r.ok[i] = q.peer; break; } }
    const hp = !r.host && T.find(q => q.peer === r.hp), ok = r.host ? r.ok : hp && Array.isArray(hp.presence.ok) ? hp.presence.ok : null; if (!r.host) { if (hp) r.visto = t; else if (t - r.visto > 6) return Z.fecha('Quem abriu a sala saiu.'); }
    if (ok) for (const q of T) { if (q.sameTab) continue; const s = ok.indexOf(q.peer); if (s < 0 || s >= REDE.max) continue; vivos.add(q.peer); let P = r.pl.get(q.peer); const D = q.presence; if (!P) { P = { peer: q.peer, slot: s, nome: nome(D.n), x: 0, y: 0, z: 0, vx: 0, vz: 0, yaw: 0, pit: 0, ph: 0, hp: 100, max: 100, vivo: false, ult: t, fxs: Array.isArray(D.fx) && D.fx.length ? num(D.fx[D.fx.length - 1][0], 0, 1e12) : 0, os: 0, tn: 0, nv: 1 }; r.pl.set(q.peer, P); if (Z.net) toast(P.nome + ' entrou', 0, 'good'); } P.slot = s; if (P.ref !== D) { P.ref = D; P.ult = t; P.nome = nome(D.n); dados(P, D); if (Z.rd !== r) return; } }
    for (const [k, P] of r.pl) if (!vivos.has(k) && t - (P.fui = P.fui || t) > 3) { r.pl.delete(k); if (P.tag) P.tag.remove(); if (Z.net) toast(P.nome + ' saiu', 0, ''); } else if (vivos.has(k)) P.fui = 0; nomes();
  };
  const dados = (P, D) => {
    const r = Z.rd, s = D.s; if (P.slot === 0 && !r.host) { const m = D.mi; if (Array.isArray(m) && m[0] !== r.jogo && num(m[0], 1, 1e12)) { r.jogo = m[0]; return comecaG(P, m, D); } } if (!Z.net) return;
    if (Array.isArray(s) && D.j === r.jogo) { const o = P.vivo; P.tx = num(s[0], -1e5, 1e5); P.ty = num(s[1], -100, 1e3); P.tz = num(s[2], -1e5, 1e5); P.tw = num(s[3], -1e4, 1e4); P.pit = num(s[4], -1.5, 1.5); P.vx = num(s[5], -60, 60); P.vz = num(s[6], -60, 60); const g = GUNS[num(s[7], 0, GUNS.length - 1) | 0]; P.arma = g ? g.id : 'pistola'; const f = num(s[8], 0, 255) | 0; P.caido = !!(f & 1); P.mira = !!(f & 2); P.duck = f & 4 ? 1 : 0; P.rel = !!(f & 8); P.voa = !!(f & 16); P.menu = !!(f & 32); P.hp = num(s[9], 0, 9999); P.max = num(s[10], 1, 9999, 100); P.vivo = !P.caido && !(f & 64); P.on = 1; if (P.nv || Math.hypot(P.x - P.tx, P.z - P.tz) > 25) { P.x = P.tx; P.y = P.ty; P.z = P.tz; P.yaw = P.tw; P.nv = 0; } const n = num(s[11], 0, 1e9); if (P.tn && n > P.tn) P.fogo = Math.min(n - P.tn, 6); P.tn = n; if (o && P.caido) toast(P.nome + ' caiu! Chegue perto para levantar', 0, 'bad');
      const c = D.c; P.car = null; if (Array.isArray(c) && typeof c[0] === 'string' && c[0].length < 40) { let q = Z.cars.find(q => q.id === c[0]); const x = num(c[1], -1e5, 1e5), z = num(c[2], -1e5, 1e5); if (!q) { q = { id: c[0], x, z, y: Z.g(x, z), yaw: 0, v: 0 }; if (Z.cars.length < 11) Z.cars.push(q); } if (q !== Z.car) { q.nx = x; q.nz = z; q.nw = num(c[3], -1e4, 1e4); q.m = num(c[4], 0, CARROS.length - 1) | 0; q.p = num(c[5], 0, PAINT.length - 1) | 0; q.ny = c[6] === null || c[6] === undefined ? null : num(c[6], -5, 2e3); q.pt = num(c[7], -2, 2); q.rl = num(c[8], -2, 2); q.remoto = 1; P.car = q; } } }
    if (Array.isArray(D.fx)) for (const f of D.fx.slice(-40)) if (Array.isArray(f) && num(f[0], 0, 1e12) > P.fxs) { P.fxs = f[0]; noFx(P, f); if (Z.rd !== r) return; }
    if (r.host) { if (Array.isArray(D.op) && D.j === r.jogo) for (const o of D.op.slice(0, 60)) if (Array.isArray(o) && num(o[0], 0, 1e12) > P.os) { P.os = o[0]; try { faz(P, o); } catch (e) {} } P.wv = num(D.wv, 0, 1e9); return; } if (P.slot !== 0) return;
    if (D.a && typeof D.a === 'object') { const n = num(D.a[r.slot], 0, 1e12); r.ops = r.ops.filter(o => o[0] > n); } abreH(D.z); const w = D.w; if (Array.isArray(w)) relogio(w);
    const b = D.b; if (Array.isArray(b) && num(b[0], 1, 1e9) && b[0] !== r.wv && typeof b[3] === 'string') { if (r.blk.v !== b[0]) r.blk = { v: b[0], n: num(b[2], 1, 40, 1), p: {} }; r.blk.p[num(b[1], 0, 39)] = b[3].slice(0, 2000); if (Object.keys(r.blk.p).length >= r.blk.n) { let s = ''; for (let i = 0; i < r.blk.n; i++) s += r.blk.p[i] || ''; r.wv = b[0]; r.blk = {}; recebeMundo(s); } }
  };
  const relogio = w => {
    const r = Z.rd, W = num(w[0], 1, 9999, 1) | 0, pr = !!w[1]; if (Z.prep && !pr && W === Z.wave) { toast(w[4] ? 'O gigante acordou' : 'Noite ' + W, 0, 'big'); Snd.play('horn'); } if (W !== Z.wave) { Z.wave = W; toast('Dia ' + W, 0, 'big'); if (r.pronto) Z.p.nades += Z.p.nwave; } Z.prep = pr; Z.spawnT = num(w[2], 0, 9999); if (Z.spawnT > 1) r.cha = 0; Z.left = num(w[3], 0, 9999); Z.boss = !!w[4]; const c = num(w[5], 0, 1e6); if (r.ck === null) r.ck = c; if (c > r.ck) { r.ck = c; if (mode === 'zdown') levanta('A noite acabou', 40); if (mode === 'zinv') Z.inv(false); if (mode !== 'zover') { Z.wv0 = 1; O.cards.call(Z); } } Z.slowT = num(w[6], 0, 9);
    const id = num(w[9], 0, 1e9); if (!id || id === r.supx) { if (!id) Z.sup = null; } else if (!Z.sup || r.sup !== id) { r.sup = id; Z.sup = { x: num(w[7], -1e5, 1e5), z: num(w[8], -1e5, 1e5), px: 1 }; if (Z.aviao && r.pronto) Z.aviao(Z.sup); else toast('Airdrop: siga o feixe de luz', 0, ''); }
  };

  // ---------- mandar ----------
  const envia = () => {
    const r = Z.rd, t = agora(); if (t - r.env < 1 / REDE.hz) return; r.env = t; const M = { v: 1, n: r.nome }; if (r.host) { M.h = 1; M.ok = r.ok.map(x => x || 0); const q = r.pl.size + 1, k = [q, Z.net ? Z.wave : 0, L.room && L.room.connected()].join(); if (L.room && r.lk !== k) { r.lk = k; L.room.presence({ sala: { c: r.c, n: r.sala, d: r.nome, q, t: r.tr ? 1 : 0, w: Z.net ? Z.wave : 0 } }).catch(() => { r.lk = 0; }); } }
    if (Z.net && Z.p) {
      const p = Z.p, c = Z.car; M.j = r.jogo; M.s = [r2(p.x), r2(p.y), r2(p.z), r2(p.yaw % 6.2832), r2(p.pit), r1(p.vx), r1(p.vz), GUNS.indexOf(GUNS.find(g => g.id === Z.G.id)), (mode === 'zdown' ? 1 : 0) | (p.ads > 0.5 ? 2 : 0) | (p.duck > 0.5 ? 4 : 0) | (p.relT > 0 ? 8 : 0) | (Z.fly || Z.asa ? 16 : 0) | (mode !== 'zplay' ? 32 : 0) | (mode === 'zover' ? 64 : 0), Math.ceil(p.hp), p.max, r.tiros]; M.c = c ? [c.id, r2(c.x), r2(c.z), r2(c.yaw % 6.2832), c.m || 0, c.p || 0, c.alt > 0 ? r1(c.y) : null, r2(c.pt || 0), r2(c.rl || 0)] : null;
      for (const [A, k] of [[Z.acid, 'a'], [Z.rocks, 'r']]) if (r.host) for (const a of A) if (!a.px) { a.px = 1; fx(k, r1(a.x), r1(a.y), r1(a.z), r1(a.vx), r1(a.vy), r1(a.vz)); } for (const f of Z.fogs || []) if (!f.px) { f.px = 1; fx('o', r1(f.x), r1(f.y), r1(f.z)); } for (const a of Z.mls) if (!a.px) { a.px = 1; fx('m', r1(a.x), r1(a.y), r1(a.z), r1(a.vx), r1(a.vy), r1(a.vz)); }
      r.fx = r.fx.filter(f => t - (f.t || t) < 1.6); M.fx = r.fx.slice(-24).map(f => [...f]);
      if (r.host) {
        M.mi = [r.jogo, Z.seed, Terrain.mont ? 1 : 0, Z.loffN()]; M.z = pacote(); if (Z.sup && !Z.sup.id) { Z.sup.id = 1 + (Math.random() * 1e8 | 0); r.sup = Z.sup.id; } M.w = [Z.wave, Z.prep ? 1 : 0, r1(Math.max(Z.spawnT, 0)), Math.max(Z.left, 0), Z.boss ? 1 : 0, r.ck || 0, r1(Math.max(Z.slowT, 0)), Z.sup ? r1(Z.sup.x) : 0, Z.sup ? r1(Z.sup.z) : 0, Z.sup ? Z.sup.id : 0]; M.a = {}; for (const P of r.pl.values()) M.a[P.slot] = P.os;
        if (r.pl.size && t - (r.mt || 0) > 0.4) { r.mt = t; const s = mundo(), todos = [...r.pl.values()].every(P => P.wv === r.ver); if (s !== r.txt && (todos || t - (r.vt || 0) > 6 || !r.ver)) { r.txt = s; r.ver = (r.ver || 0) + 1; r.vt = t; r.cam = s.match(/[\s\S]{1,1100}/g) || ['']; r.ci = 0; } } const falta = r.ver && [...r.pl.values()].some(P => P.wv !== r.ver); if (falta) { if (t - (r.ct || 0) > 0.13) { r.ct = t; r.ci = ((r.ci || 0) + 1) % r.cam.length; } M.b = [r.ver, r.ci, r.cam.length, r.cam[r.ci]]; } else M.b = null;
      } else { for (const [id, h] of r.hit) r.ops.push([r.os++, 'h', id, Math.round(h.d * 10) / 10, h.h ? 1 : 0, r1(h.x), r1(h.z)]); r.hit.clear(); if (t - (r.mt || 0) > 0.25) { r.mt = t; difere(); } if (r.ops.length > 400) r.ops.splice(0, r.ops.length - 400); M.op = r.ops.slice(0, 26); M.wv = r.wv; }
    }
    // o limite é de 4 KB por pessoa: se passar, a horda e o jogador vão primeiro
    let n = new TextEncoder().encode(JSON.stringify(M)).length; if (n > 3950 && M.b) { M.b = null; n = new TextEncoder().encode(JSON.stringify(M)).length; } if (n > 3950 && M.fx) M.fx = M.fx.slice(-8); r.tam = Math.max(r.tam || 0, n); r.R.presence(M).catch(() => {});
  };

  // ---------- começar, sair ----------
  const comeca = W => { const r = Z.rd; if (!r || !r.host) return; r.jogo = Date.now() % 1e9; r.fim = 0; r.ck = 0; r.ver = 0; r.txt = null; r.fx = []; r.dn = 0; for (const P of r.pl.values()) { P.nv = 1; P.on = 0; P.vivo = false; } const l = save.livre; save.livre = 1; Z.net = true; Z.guest = false; Z.load = W ? JSON.parse(JSON.stringify(W)) : null; try { Z.play(); } finally { save.livre = l; store(); } if (Z.hist) Z.hist.off = 1; $('zagain').textContent = 'Jogar de novo'; toast('Código da sala: ' + r.c, 0, 'big'); };
  const comecaG = (P, m, D) => {
    const r = Z.rd; Object.assign(r, { fim: 0, ck: null, wv: 0, blk: {}, pronto: 0, ops: [], sg: new Set(), so: new Set(), sb: new Set(), dn: 0, fx: [], supx: 0, sup: 0 }); r.hit.clear(); const l = save.livre; save.livre = 1; Z.net = true; Z.guest = true; Z.load = null; Z.semente = num(m[1], 1, 1e7, 1) | 0; Z.montS = m[2] ? 1 : 0; Z.loffS = num(m[3], 0, 1023, 0) | 0; r.w0 = Array.isArray(D.w) ? D.w : null; try { Z.play(); } finally { save.livre = l; store(); Z.semente = 0; }
    if (Z.hist) Z.hist.off = 1; const s = Array.isArray(D.s) ? D.s : [], p = Z.p; if (typeof s[0] === 'number') { p.x = num(s[0], -1e5, 1e5) + 1.6; p.z = num(s[2], -1e5, 1e5) + 1.6; World.open(-p.z, p.x, true); Z.cars = []; Z.drops = []; Z.region(); p.y = Z.floorY(p.x, p.z, num(s[1], -100, 1e3) + 1); } if (r.w0) { Z.prep = !!r.w0[1]; relogio(r.w0); } Z.zs = []; Z.hour = Z.sunAt();
    if (Z.wave > 2) { Z.spill({ k: 'gun', id: 'metranca', a: 40, m: {} }, p.x, p.y + 1, p.z); Z.spill(Z.pack('leve', 2), p.x, p.y + 1, p.z); } for (const Q of r.pl.values()) Q.nv = 1; toast('Você entrou no mundo de ' + P.nome, 0, 'big');
  };

  Object.assign(Z, {
    rd: null, net: false, guest: false,
    abreOnline(t) { Snd.start(); mode = 'menu'; show('zon'); $('zonnome').value = save.nome || ''; msg(t || ''); conecta(); estado(); espera(); },
    fecha(t) { const r = this.rd; if (!r) return; const jogando = this.net; this.sai(); if (jogando) { $('zhud').hidden = true; menu(); } this.abreOnline(t); },
    sai() { const r = this.rd; if (!r) return; this.rd = null; this.net = this.guest = false; for (const P of r.pl.values()) if (P.tag) P.tag.remove(); if (r.host && L.room) L.room.presence({ sala: null }).catch(() => {}); r.R.leave().catch(() => {}); $('zagain').textContent = 'Jogar de novo'; $('zonh').hidden = true; },
    start(demo) { if (demo && this.rd) this.sai(); O.start.call(this, demo); if (this.guest && this.cars) for (const c of this.cars) c.px = 1; },
    // o mundo online fica guardado separado do seu
    keep() { if (!this.net) return O.keep.call(this); if (this.guest) return; const w = save.world; O.keep.call(this); if (save.world && save.world !== w) save.online = save.world; if (w) save.world = w; else delete save.world; store(); },
    alguem() { const L = []; if (this.rd) for (const P of this.rd.pl.values()) if (P.on && P.vivo) L.push(P); return L; },
    foe(q) { if (!this.net || this.guest || this.demo) return this.p; const A = this.alguem(), me = mode !== 'zdown' && mode !== 'zover'; if (!A.length) return this.p; let b = me ? this.p : A[0], m = me ? Math.hypot(this.p.x - q.x, this.p.z - q.z) * (q.foc === 0 ? 0.8 : 1) : 1e9; for (const P of A) { const l = Math.hypot(P.x - q.x, P.z - q.z) * (q.foc === P.slot ? 0.8 : 1); if (l < m) { m = l; b = P; } } q.foc = b === this.p ? 0 : b.slot; return b; },
    mord(p, n, x, z) { if (p === this.p || !this.rd) return this.bite(n, x, z); fx('d', p.slot, r1(n), r1(x), r1(z)); },
    // zumbis de quem entrou: só seguem o que a sala manda
    segue(dt) {
      for (const q of this.zs) {
        if (q.dead) { q.dead += dt; continue; } const k = 1 - Math.exp(-9 * dt), ox = q.x, oz = q.z; if (q.tx === undefined) continue; if (Math.hypot(q.tx - q.x, q.tz - q.z) > 9) { q.x = q.tx; q.z = q.tz; q.rise = Math.max(q.rise, q.tr); } else { q.x += (q.tx - q.x) * k; q.z += (q.tz - q.z) * k; } q.yaw = giraP(q.yaw, q.tw, k); q.ph += Math.min(Math.hypot(q.x - ox, q.z - oz), 1) * 2.3 / q.s; const y = this.g(q.x, q.z) + q.oy; q.y += (y - q.y) * (1 - Math.exp(-14 * dt)); q.rise = Math.max(Math.min(q.rise, q.tr + 0.15) - dt * 0.6, 0);
        if (q.atk > 0) { q.atk += dt; if (q.atk > 0.85) q.atk = 0; } q.st = Math.max(q.st - dt, 0); q.hit = (q.hit || 0) * Math.exp(-6.5 * dt); q.hh = (q.hh || 0) * Math.exp(-5 * dt); if (q.hop > 0) q.hop -= dt; if ((q.gr -= dt) < 0) { q.gr = 2.5 + Math.random() * 5; this.voz(q, 'groan'); }
      } this.zs = this.zs.filter(q => q.dead < 3);
    },
    hurt(q, dmg, head, dx, dz, quiet) {
      if (!this.guest) return O.hurt.call(this, q, dmg, head, dx, dz, quiet); if (q.dead || this.mudo || q.id === undefined || (quiet && !dx && !dz)) return; const h = this.rd.hit.get(q.id) || { d: 0, h: 0, x: 0, z: 0 }; h.d += dmg; if (head) h.h = 1; h.x = dx; h.z = dz; this.rd.hit.set(q.id, h);
      q.st = 0.2; q.hit = Math.min((q.hit || 0) + (q.s > 1.3 ? 0.3 : 0.75), 1); q.hsd = rnd(2) > 0 ? 1 : -1; if (head) q.hh = 1; q.dn = (q.dn || 0) + dmg; if (head) q.dh = 1; if ((q.vt || 0) < this.t) { q.vt = this.t + 0.45; this.voz(q, 'pain'); const l = Math.hypot(dx, dz) || 1, x = q.x + dx / l * 0.9 + rnd(0.5), z = q.z + dz / l * 0.9 + rnd(0.5); this.mancha(x, Math.max(this.g(x, z), this.hfl(x, z, q.y + 0.5)), z, 0.2 + Math.random() * 0.25); }
    },
    perna(q, y, dmg) { if (!this.guest) return O.perna.call(this, q, y, dmg); if (q.dead || q.crawl || y > q.y + 0.82 * q.s) return; this.rd.ops.push([this.rd.os++, 'p', q.id, Math.round(dmg)]); },
    queima(q, s) { if (this.guest && !q.dead && (q.qt || 0) < this.t) { q.qt = this.t + 0.8; this.rd.ops.push([this.rd.os++, 'q', q.id, s]); } O.queima.call(this, q, s); },
    blast(x, y, z, r, dmg, k = 1) { if (this.net && !this.mudo && k >= 1 && this.rd) fx('e', r1(x), r1(y), r1(z), r1(r), k, dmg === 190 && r === 5.2 ? 1 : 0); O.blast.call(this, x, y, z, r, dmg, k); },
    waves(dt) { if (!this.guest) return O.waves.call(this, dt); const r = this.rd, era = this.spawnT; this.spawnT -= dt; if (this.prep && era <= 0 && !r.cha) { r.cha = 1; r.ops.push([r.os++, 'n']); } if (this.spawnT < 0) this.spawnT = 0.01; },
    nextWave() { if (this.guest) { if (!this.wave) { this.wave = 1; this.prep = true; this.spawnT = 300; this.left = 0; this.total = 1; this.boss = false; } return; } O.nextWave.call(this); if (this.net && this.rd.pl.size) { this.left = Math.round(this.left * (1 + this.rd.pl.size * 0.5)); this.total = this.left + (this.boss ? 1 : 0); } },
    spawn(k, x, z) { const A = this.net && !this.guest && x === undefined ? this.alguem() : [], me = this.p; if (!A.length) return O.spawn.call(this, k, x, z); const i = Math.random() * (A.length + (mode === 'zdown' ? 0 : 1)) | 0; if (i < A.length) { this.p = Object.assign(Object.create(me), { x: A[i].x, z: A[i].z, y: A[i].y }); } try { return O.spawn.call(this, k, x, z); } finally { this.p = me; } },
    cards() { if (this.net && !this.guest) { this.rd.ck = (this.rd.ck || 0) + 1; if (mode === 'zdown') this.p.hp = 40; this.rd.dn = 0; } O.cards.call(this); },
    over() { const r = this.rd; if (!this.net || !r || r.fim || !this.alguem().length) { if (r && this.net) { if (r.host) fx('F'); return acaba(); } return O.over.call(this); } mode = 'zdown'; this.free(); this.car = this.fly = this.climb = this.gan = null; this.asa = false; if (this.toggle && this.build) this.toggle(false); this.p.hp = 0; this.p.vx = this.p.vz = 0; r.dn = 30; $('zhurt').style.opacity = 0.7; Snd.play('over'); },
    toss1(it) { const n = this.items.length; O.toss1.call(this, it); const e = this.items[this.items.length - 1]; if (!this.net || !this.rd || !e || this.items.length < n) return; const c = item(kindOf(e.it) === 'gun' ? { k: 'gun', id: idOf(e.it), a: e.it.a, m: e.it.m } : e.it); if (!c) return; e.uid = this.rd.slot + '_' + (this.rd.fs) + '_' + (Math.random() * 1e4 | 0); fx('i', e.uid, c, r1(e.x), r1(e.y), r1(e.z), r1(e.vx), r1(e.vz)); },
    bite(n, x, z) { if (this.net && this.rd && this.rd.salvo > this.t) return; return O.bite.call(this, n, x, z); },
    pause(v) { if (this.net) $('zpause').querySelector('p').textContent = 'O jogo online não para: seus amigos continuam. Aqui você não leva dano. Código da sala: ' + this.rd.c; else $('zpause').querySelector('p').textContent = 'Seu mundo já foi salvo.'; O.pause.call(this, v); },
    openBox(b) { if (this.guest) return toast('Esse baú é de quem abriu a sala', 0, 'bad'); O.openBox.call(this, b); },
    useSlow() { const a = this.slowT; O.useSlow.call(this); if (this.guest && this.slowT > 0 && a <= 0) this.rd.ops.push([this.rd.os++, 't']); },
    shoot() { const p = this.p, a = p.ammo; O.shoot.call(this); if (this.net && (p.ammo !== a || p.fury > 0) && !this.G.melee) this.rd.tiros++; },
    near() { const n = O.near.call(this); if (n && n.k === 'car' && !this.car && this.net) { const c = this.cars.find(c => Math.hypot(c.x - this.p.x, c.z - this.p.z) < 3.6); if (c && [...this.rd.pl.values()].some(P => P.car === c)) return null; } return n; },
    step(dt) { O.step.call(this, dt); if (mode === 'zdown') this.p.hp = 0; },
    frame(dt) {
      const r = this.rd; if (r) { recebe(); if (this.rd !== r) return; if (this.net) { this.fimT = 0; this.junto(dt); } } O.frame.call(this, dt); if (this.rd) { envia(); L.ult = L.qd = agora(); }
    },
    junto(dt) {
      const r = this.rd, p = this.p, k = 1 - Math.exp(-12 * dt), H = $('zonh'); let txt = '';
      for (const P of r.pl.values()) {
        if (!P.on) continue; const v = Math.hypot(P.vx, P.vz); P.x += (P.tx + P.vx * 0.05 - P.x) * k; P.z += (P.tz + P.vz * 0.05 - P.z) * k; P.y += (P.ty - P.y) * k; P.yaw = giraP(P.yaw, P.tw, k); P.ph += Math.min(v, 12) * dt * 1.05; P.du = lerp(P.du || 0, P.duck, k); P.qd = lerp(P.qd || 0, P.caido ? 1 : 0, 1 - Math.exp(-6 * dt)); const c = P.car; if (c && c !== this.car) { c.x += (c.nx - c.x) * k; c.z += (c.nz - c.z) * k; c.yaw = giraP(c.yaw, c.nw, k); if (c.ny === null || c.ny === undefined) { c.y = this.g(c.x, c.z); c.alt = 0; } else { c.y = c.alt > 0 ? c.y + (c.ny - c.y) * k : c.ny; c.alt = Math.max(c.y - this.g(c.x, c.z), 0.1); } }
        if (P.fogo > 0 && (P.fc = (P.fc || 0) - dt) < 0) { P.fogo--; P.fc = 0.07; tiroDe(P); } if (P.caido && mode === 'zplay' && Math.hypot(P.x - p.x, P.z - p.z) < 2.6) { r.lev[P.slot] = (r.lev[P.slot] || 0) + dt; if (r.lev[P.slot] > 0) txt = `Levantando ${P.nome}: ${Math.min(Math.round(r.lev[P.slot] / 2.5 * 100), 100)}%`; if (r.lev[P.slot] > 2.5) { r.lev[P.slot] = -3; fx('L', P.slot); toast('Você levantou ' + P.nome, 0, 'good'); } } else r.lev[P.slot] = Math.min(r.lev[P.slot] || 0, 0);
        if (agora() - P.ult > 4) txt = txt || (P.slot === 0 ? P.nome + ' saiu da tela: os zumbis estão parados' : '');
      }
      if (mode === 'zdown') { r.dn -= dt; txt = `Você caiu. Alguém chega perto e te levanta, ou você volta em ${Math.max(Math.ceil(r.dn), 0)} s`; const A = this.alguem(); if (r.dn <= 0 && A.length) { const a = A[0]; p.x = a.x + 1.5; p.z = a.z + 1.5; World.open(-p.z, p.x, true); this.region(); p.y = this.floorY(p.x, p.z, a.y + 1); levanta('Você voltou', 40); } else if (!A.length && r.host && !r.fim && [...r.pl.values()].every(P => !P.on || P.caido || P.vivo === false)) { fx('F'); acaba(); } else if (!r.host && !r.pl.size) this.fecha('Quem abriu a sala saiu.'); }
      if (mode === 'zdown') this.hud(); const tem = new Set(this.items.map(e => e.uid)); for (const [u, l] of r.it || []) if (!tem.has(u)) { r.it.delete(u); fx('g', u); } for (const e of this.items) if (e.uid) (r.it || (r.it = new Map())).set(e.uid, 1);
      if (H.textContent !== txt) H.textContent = txt; H.hidden = !txt; if (this.guest) { if (r.sup && !this.sup && r.sup !== r.supx) { r.supx = r.sup; r.ops.push([r.os++, 's', r.sup]); } }
    },
    xinit(im) {
      O.xinit.call(this, im); if (!$('zonh')) { const e = document.createElement('div'); e.id = 'zonh'; e.style.cssText = 'position:fixed;top:92px;z-index:3;pointer-events:none;font-size:17px;width:max-content;max-width:88vw'; e.hidden = true; document.body.append(e); }
    },
    xdraw(o, put, F) {
      O.xdraw.call(this, o, put, F); if (!this.net || !this.rd) return; for (const P of this.rd.pl.values()) if (P.on) this.corpoJ(P, o, put); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0, 'XYZ'); o.scale.setScalar(1);
    },
    draw(dt) {
      O.draw.call(this, dt); const r = this.rd; if (!r || !this.net) return; for (const P of r.pl.values()) {
        if (!P.on) continue; if (!P.tag) { P.tag = document.createElement('div'); P.tag.className = 'ztag'; P.tag.innerHTML = '<span></span><i><u></u></i>'; P.tag.style.zIndex = 2; document.body.append(P.tag); } const v = V3(P.x, P.y + (P.caido ? 1 : 2.15) + (P.car ? 0.7 : 0), P.z).project(cam), l = Math.hypot(P.x - this.p.x, P.z - this.p.z), t = P.tag, on = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 && mode[0] === 'z' && mode !== 'zover' && mode !== 'zmap'; t.hidden = !on; if (!on) continue; t.style.left = (v.x * 0.5 + 0.5) * innerWidth + 'px'; t.style.top = (0.5 - v.y * 0.5) * innerHeight + 'px'; t.classList.toggle('cai', P.caido); const n = P.nome + (P.caido ? ' caiu' : '') + (l > 18 ? ', ' + Math.round(l) + ' m' : ''); if (P.tt !== n) { P.tt = n; t.firstChild.textContent = n; t.firstChild.style.color = P.caido ? '' : REDE.cores[P.slot]; } t.querySelector('u').style.width = clamp(P.hp / P.max, 0, 1) * 100 + '%';
      }
    },
    hud() { O.hud.call(this); if (!this.net) return; const p = this.p, x = $('zradar').getContext('2d'), s = Math.sin(p.yaw), c = Math.cos(p.yaw); for (const P of this.rd.pl.values()) { if (!P.on) continue; const dx = P.x - p.x, dz = P.z - p.z, l = Math.hypot(dx, dz), f = (l > 42 ? 42 / l : 1) * 1.27; x.fillStyle = REDE.cores[P.slot]; x.strokeStyle = '#101c2e'; x.lineWidth = 2; x.beginPath(); x.arc(60 + (dx * c - dz * s) * f, 60 + (dx * s + dz * c) * f, 6, 0, 7); x.fill(); x.stroke(); } },
    xbind() {
      O.xbind.call(this); $('mon').onclick = () => this.abreOnline(); $('zonre').onclick = () => { L.fase = 0; conecta(); }; $('zonabre').onsubmit = e => { e.preventDefault(); abre(); }; $('zoncod').onsubmit = e => { e.preventDefault(); entra($('zonc').value, $('zoncs').value); }; $('zonx').onclick = () => { this.sai(); msg(''); menu(); }; $('zonsai').onclick = () => { this.sai(); espera(); lista(); };
      $('zongo').onclick = () => comeca(null); $('zoncont').onclick = () => comeca(save.online); $('zoncop').onclick = async () => { const r = this.rd; if (!r) return; try { await navigator.clipboard.writeText(`Bora jogar Guará comigo? Abra o link do jogo, clique em Jogar online e use o código ${r.c}${r.tr ? '. A senha eu te passo.' : '.'}`); $('zoncop').textContent = 'Copiado'; } catch (e) { $('zoncop').textContent = 'Não deu para copiar'; } setTimeout(() => $('zoncop').textContent = 'Copiar convite', 1800); };
      const de = $('zagain').onclick; $('zagain').onclick = () => { if (!this.rd) return de(); if (this.rd.host) return comeca(null); show('zon'); espera(); };
      for (const id of ['zonnome', 'zonsala', 'zonsen', 'zonc', 'zoncs']) for (const t of ['keydown', 'keyup']) $(id).addEventListener(t, e => e.stopPropagation());
      // com a aba escondida o navegador para o desenho: a sala continua viva por aqui
      setInterval(() => { const r = this.rd; const t = agora(); if (!r || !(document.hidden || t - (L.qd || 0) > 0.6)) return; const el = Math.min(t - (L.ult || t), 1.5); L.ult = t; recebe(); if (this.rd !== r) return; if (this.net) { this.junto(Math.min(el, 0.2)); for (let i = 0; i < Math.round(el * 30); i++) this.step(1 / 30); } if (this.rd === r) envia(); }, 250);
    },
  });

  // ---------- desenho do outro jogador ----------
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), FR = new THREE.Vector3(0, 0, -1), tiroDe = P => { const G = gunBy(P.arma) || GUNS[0]; if (G.melee) return; const c = Math.cos(P.pit), dx = -Math.sin(P.yaw) * c, dy = Math.sin(P.pit), dz = -Math.cos(P.yaw) * c, m = P.boca || V3(P.x + dx, P.y + 1.4, P.z + dz); for (let i = 0; i < 3; i++) puff(m.x + dx * 0.1 * i, m.y + dy * 0.1 * i, m.z + dz * 0.1 * i, dx * 3, dy * 3, dz * 3, 0.22 + G.kick * 0.2, 0.06, 5, 0, 1); P.rec = 1; const e = Z.hray(P.x, P.y + 1.6, P.z, dx, dy, dz, 90); if (!G.fogo) Z.tr.push({ a: m.clone(), d: V3(P.x + dx * e, P.y + 1.6 + dy * e, P.z + dz * e).sub(m), l: 0.07 }); if (Z.tr.length > 24) Z.tr.shift(); Snd.play('turret', Math.hypot(P.x - Z.p.x, P.z - Z.p.z)); };
}
