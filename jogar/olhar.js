// O que você está olhando no chão: nome e desenho em cima da barra de itens. O E pega o que está na mira, não o que está mais perto.
{
  const { near, hud, xbind } = Z, F = '"Barlow Semi Condensed",Figtree,sans-serif', st = document.createElement('style'), ANDA = 3.2, VE = 9; let cx = null, tl = 0, alvo = null, ch = '';
  st.textContent = `#zolha{position:absolute;left:50%;bottom:126px;transform:translateX(-50%);display:flex;align-items:center;gap:12px;padding:6px 16px 6px 10px;border-radius:12px;background:rgba(14,18,22,.82);color:#fff;font:700 18px/1.15 ${F};pointer-events:none;max-width:min(420px,80vw);border-left:4px solid var(--q,#fff6e4);text-align:left}#zolha[hidden]{display:none}#zolha img{width:74px;height:34px;object-fit:contain;filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px rgba(255,255,255,.7))}#zolha span{display:grid}#zolha small{font:600 15px/1.2 ${F};opacity:.9}#zhud:has(#zolha:not([hidden])) #ztip{display:none!important}#zhud:has(#zradio:not([hidden])) #zolha{bottom:256px}#zhud.cel #zolha{bottom:auto;top:calc(var(--t,8px) + 62px);font-size:15px;padding:4px 10px 4px 8px;gap:8px}#zhud.cel #zolha img{width:50px;height:24px}#zhud.cel #zolha small{font-size:13px}`;
  document.head.append(st);
  // o item mais perto do centro da tela, até a distância m
  const mira = (m, so) => {
    const p = Z.p, oy = p.y + (Z.eh || 1.68), c = Math.cos(p.pit), dx = -Math.sin(p.yaw) * c, dy = Math.sin(p.pit), dz = -Math.cos(p.yaw) * c; let b = null, n = 1;
    for (const e of Z.items) { if (so && e.it.n) continue; const x = e.x - p.x, y = e.y + 0.08 - oy, z = e.z - p.z; if (x * x + z * z > m * m) continue; const t = x * dx + y * dy + z * dz; if (t < 0.2) continue; const f = Math.hypot(x - dx * t, y - dy * t, z - dz * t) / (0.42 + t * 0.045); if (f < n) { n = f; b = e; } } return b;
  };
  const texto = e => { const it = e.it, p = Z.p; if (Math.hypot(e.x - p.x, e.z - p.z) > ANDA) return 'Chegue mais perto'; if (it.n) return 'Passe por cima para pegar'; const cur = Z.guns[p.w], t = (Z.touch ? 'Toque para ' : kn('KeyE') + ' para '); return Z.slots.some(s => !s) ? t + 'pegar' : it.k === 'gun' && Z.slots.includes(cur) ? t + 'trocar pela sua ' + nameOf(cur) : 'Inventário cheio'; };
  Object.assign(Z, {
    near() { const n = near.call(this); if (this.demo || this.car || this.fly || this.climb || n && !/^(item|nowolf)$/.test(n.k)) return n; const e = mira(ANDA, 1); return e ? { k: 'item', o: e, b: 'Pegar', t: 'pegar: ' + nameOf(e.it) } : n; },
    hud() {
      hud.call(this); if (!cx) return; if (time - tl > 0.08 || time < tl) { tl = time; const ok = mode === 'zplay' && !this.demo && !this.car && !this.fly && !this.build && !this.climb; let e = ok ? mira(VE) : null; if (e) { const p = this.p, y = p.y + (this.eh || 1.68), x = e.x - p.x, h = e.y + 0.15 - y, z = e.z - p.z, l = Math.hypot(x, h, z); if (this.hray && this.hray(p.x, y, p.z, x / l, h / l, z / l, l) < l - 0.5) e = null; } if (!e && ok) { const n = this.near(); if (n && n.k === 'item') e = n.o; } alvo = e && this.items.includes(e) ? e : null; }
      if (!alvo) { if (!cx.hidden) cx.hidden = true; return; } const it = alvo.it, r = it.k === 'gun' && it.m && it.m.rar || 0, nm = nameOf(it), s = texto(alvo), k = nm + r + s; if (k !== ch) { ch = k; cx.children[0].src = iconOf(it) || ''; cx.children[1].firstChild.textContent = nm + (r ? ', ' + RAR[r].toLowerCase() : ''); cx.children[1].lastChild.textContent = s; cx.style.setProperty('--q', RCOR[r]); } if (cx.hidden) cx.hidden = false;
    },
    xbind() { xbind.call(this); cx = document.createElement('div'); cx.id = 'zolha'; cx.hidden = true; cx.innerHTML = '<img alt=""><span><b></b><small></small></span>'; $('zhud').append(cx); },
  });
  Z.olhado = () => alvo;
}