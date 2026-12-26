// Fotinha e animação de cada peça: uma cena curta mostra para que ela serve, sem precisar ler.
const Cenas = (() => {
  const G = {}, tris = g => { const P = g.attributes.position, N = g.attributes.normal, C = g.attributes.col, o = []; for (let i = 0; i < P.count; i += 3) { const q = []; for (let k = 0; k < 3; k++) q.push(P.getX(i + k), P.getY(i + k), P.getZ(i + k)); o.push([q, N.getX(i), N.getY(i), N.getZ(i), C.getX(i), C.getY(i), C.getZ(i)]); } return o; };
  const get = (k, f) => G[k] || (G[k] = tris(f()));
  const body = (skin, shirt, legs, z) => () => { const p = [part(Sph(0.24, 10, 8), skin, { p: [0, 1.62, 0] }), part(Box(0.56, 0.7, 0.32), shirt, { p: [0, 1.05, 0] })]; for (const s of [1, -1]) p.push(part(Box(0.2, 0.7, 0.24), legs, { p: [s * 0.15, 0.35, 0] }), z ? part(Box(0.15, 0.15, 0.72), skin, { p: [s * 0.32, 1.28, -0.42] }) : part(Box(0.15, 0.62, 0.17), skin, { p: [s * 0.36, 1.05, 0] })); return merge(p); };
  const YOU = body('#a8683f', '#e2301c', '#2f4a6b'), ZUM = body('#79a35c', '#5a4a3c', '#33363c', 1), piece = k => get(k, PIECE[k]);
  const BALL = () => merge([part(Sph(1, 8, 6), '#ffb02e')]), BULL = () => merge([part(Box(0.09, 0.09, 0.8), '#ffe08a')]), KIT = () => merge([part(Box(0.55, 0.38, 0.4), '#fff4e4'), part(Box(0.34, 0.1, 0.42), '#e2301c', { p: [0, 0, 0.01] }), part(Box(0.1, 0.28, 0.42), '#e2301c', { p: [0, 0, 0.01] })]);
  const you = (x, z, o = {}) => ({ g: get('you', YOU), x, z, y: 0, ...o }), zum = (x, z, o = {}) => ({ g: get('zum', ZUM), x, z, y: 0, ...o }), wob = t => Math.sin(t * 40) * 0.05, cl = (t, a, b) => clamp((t - a) / (b - a), 0, 1), grow = t => { const u = cl(t, 0, 0.12); return u < 1 ? 0.5 + u * 0.55 : 1; };
  // o zumbi vem do fundo, da direita da imagem, e anda no sentido -x
  const stop = (k, d) => t => [{ g: piece(k), r: 1.5708, s: grow(t) }, you(-1.7, 0.2, { r: -1.5708 }), zum(3.4 - cl(t, 0.1, 0.45) * (3.4 - d) + (t > 0.45 ? Math.abs(Math.sin(t * 28)) * 0.22 : 0), 0, { r: 1.5708, y: Math.abs(wob(t)) })];
  const house = () => { const o = []; for (const x of [-1.5, 1.5]) for (const z of [-1.5, 1.5]) { o.push({ g: piece('floor'), x, z, y: 0.05 }); if (z < 0) o.push({ g: piece('floor'), x, z, y: 3 }); o.push({ g: piece(x < 0 && z > 0 ? 'door' : 'wall'), x, z: z * 2 }, { g: piece('wall'), x: x * 2, z, r: 1.5708 }); } return o; };
  const S = {
    wall: stop('wall', 0.75), barri: stop('barri', 1.25),
    door: t => [{ g: piece('door'), s: grow(t) }, you(0, 2.6 - cl(t, 0.15, 0.85) * 5, { y: Math.abs(wob(t)) })],
    floor: t => { const u = cl(t, 0.15, 0.4); return [{ g: piece('floor'), y: 0.15, z: 0 }, { g: piece('wall'), z: -1.5 }, { g: piece('floor'), y: 3 + (1 - u) ** 2 * 1.6 }, ...(t > 0.5 ? [you(-0.9 + cl(t, 0.5, 0.95) * 1.8, 0.3, { y: 3, r: -1.5708 })] : [you(0, 0.6, { y: 0.15 })])]; },
    ramp: t => { const u = cl(t, 0.12, 0.8); return [{ g: piece('ramp'), s: grow(t) }, you(0, 2.5 - u * 3.7, { y: clamp((u * 3.7 - 1) * 1, 0, 3) + Math.abs(wob(t)) })]; },
    spike: t => { const u = cl(t, 0.05, 0.42), f = cl(t, 0.5, 0.66); return [{ g: piece('spike') }, zum(3.3 - u * 3.3, 0, { r: 1.5708, y: f * 0.45, f: f * 1.5, red: t > 0.42 && t < 0.66 })]; },
    turret: t => { const u = cl(t, 0, 0.6), f = cl(t, 0.62, 0.78), z = 3.6 - u * 1.4, o = [{ g: piece('turret'), x: -1.9, r: -1.5708 }, zum(z, 0, { r: 1.5708, f: f * -1.5, y: f * 0.2, red: t > 0.2 && t < 0.64 && (t * 30 | 0) % 2 })]; if (t > 0.15 && t < 0.62) for (let i = 0; i < 2; i++) o.push({ g: get('bull', BULL), x: -1.1 + ((t * 9 + i * 0.5) % 1) * (z + 0.8), y: 1.24, z: 0, r: 1.5708, lit: 1 }); return o; },
    mine: t => { const u = cl(t, 0, 0.46), b = cl(t, 0.46, 0.72), o = []; if (!b) o.push({ g: piece('mine') }, zum(3.2 - u * 3, 0, { r: 1.5708 })); else if (b < 1) for (let i = 0; i < 9; i++) o.push({ g: get('ball', BALL), x: Math.sin(i * 2.4) * b * 1.5, y: 0.5 + b * (1 + i % 3), z: Math.cos(i * 2.4) * b * 1.5, s: (0.35 + b * 0.75) * (1 - b * 0.75), lit: 1 }); if (b) o.push(zum(b * 2.4, 0, { r: 1.5708, f: -1.5 * b, y: Math.sin(Math.min(b, 1) * 3.14) * 1.8 + 0.2 })); return o; },
    bau: t => { const o = [{ g: piece('bau'), s: 1.9, r: 0.3 }], u = (t * 2) % 1; if (t < 0.92) o.push({ g: t < 0.5 ? get('kit', KIT) : get('pist', () => GM.pistola()), y: 3.4 - u * u * 2.2, s: (t < 0.5 ? 1.3 : 4) * (u > 0.85 ? (1 - u) / 0.15 : 1), r: 1.2, z: 0.2 }); return o; },
    casa: t => [...house(), you(-1.5, 5.2 - cl(t, 0.1, 0.75) * 4, { y: Math.abs(wob(t)) })],
  };
  const VIEW = { casa: [0, 1.5, 9.6], floor: [0, 2.4, 6.6], ramp: [0, 2.1, 7], spike: [0.8, 0.9, 5.6], mine: [0.8, 1.2, 5.6], turret: [0.8, 1, 5.8], bau: [0, 1.5, 4.8], door: [0, 1.4, 5.8], wall: [0.6, 1.4, 6.2], barri: [0.6, 1.1, 5.6] }, SHOT = { wall: 0.47, door: 0.42, floor: 0.75, ramp: 0.55, barri: 0.47, spike: 0.4, turret: 0.31, mine: 0.56, bau: 0.2, casa: 0.3 };
  const ca = Math.cos(0.62), sa = Math.sin(0.62), cb = Math.cos(0.42), sb = Math.sin(0.42);
  function draw(cv, k, t) {
    const x = cv.getContext('2d'), w = cv.width, h = cv.height, [vx, vy, vw] = VIEW[k], s = Math.min(w / vw, h / vw * 1.35), L = []; x.clearRect(0, 0, w, h);
    const P = (X, Y, Z) => { const a = (X - vx) * ca - Z * sa, d = (X - vx) * sa + Z * ca, y = (Y - vy) * cb - d * sb; return [w / 2 + a * s, h / 2 - y * s, d * cb + (Y - vy) * sb]; };
    x.fillStyle = '#e3c489'; x.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = P(vx + a * vw * 0.42, -0.02, b * vw * 0.36); x.lineTo(q[0], q[1]); } x.fill();
    for (const o of S[k](t)) { const c = Math.cos(o.r || 0), d = Math.sin(o.r || 0), e = o.s === undefined ? 1 : o.s, fc = Math.cos(o.f || 0), fs = Math.sin(o.f || 0); for (const [q, n0, n1, n2, r, g, b] of o.g) { const v = []; let m = 0; for (let i = 0; i < 9; i += 3) { const y0 = q[i + 1], z0 = q[i + 2], Y = (y0 * fc - z0 * fs) * e, Z = (y0 * fs + z0 * fc) * e, X = q[i] * e, p = P(X * c + Z * d + (o.x || 0), Math.max(Y + (o.y || 0), 0), -X * d + Z * c + (o.z || 0)); v.push(p); m += p[2]; } const l = o.lit ? 1.15 : 0.62 + 0.4 * Math.max(n1, 0) + 0.24 * Math.max(-n0 * d + n2 * c, 0); L.push([m, v, o.red ? 0.95 : r * l + 0.08, o.red ? 0.2 : g * l + 0.08, o.red ? 0.15 : b * l + 0.08]); } }
    L.sort((a, b) => a[0] - b[0]); const f = v => Math.min(255, v * 255) | 0; x.lineWidth = 0.7; for (const [, v, r, g, b] of L) { x.fillStyle = x.strokeStyle = `rgb(${f(r)},${f(g)},${f(b)})`; x.beginPath(); for (const p of v) x.lineTo(p[0], p[1]); x.closePath(); x.fill(); x.stroke(); }
  }
  return { draw, foto(k) { const c = document.createElement('canvas'); c.width = 168; c.height = 132; draw(c, k, SHOT[k]); return c.toDataURL(); }, SHOT, S, VIEW, piece, you, zum, cl, grow, stop };
})();
{
  const xinit = Z.xinit, hud = Z.hud;
  Object.assign(Z, {
    xinit(im) { xinit.call(this, im); for (const q of PLANS) ICON['p_' + q[1]] = Cenas.foto(q[1]); },
    hud() {
      hud.call(this); if (!this.build || mode !== 'zplay') return; const k = PLANS[this.plan][1], now = performance.now(), c = this.cn || (this.cn = { k: '', t: 0, n: 0 }); if (c.k !== k) { c.k = k; c.t = now; c.n = 0; } if (now < c.n) return; c.n = now + 55;
      Cenas.draw($('zcena'), k, calm ? Cenas.SHOT[k] : ((now - c.t) / 3000) % 1);
    },
  });
}
