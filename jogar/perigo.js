// Noite viva: barulho, mortos que levantam, infecção, sangramento, noites com tema, quatro zumbis e treze habilidades.
KEEP.push('inf', 'anti');
Object.assign(KIND, {
  coveiro: { n: 'Coveiro', hp: 340, sp: 2.4, dmg: 12, s: 1.12, pts: 620 }, capataz: { n: 'Capataz', hp: 520, sp: 2.9, dmg: 18, s: 1.2, pts: 700 },
  agarrao: { n: 'Agarrão', hp: 240, sp: 3.6, dmg: 9, s: 1.08, pts: 380 }, gelado: { n: 'Congelado', hp: 210, sp: 3, dmg: 12, s: 1.05, pts: 380 },
});
if (ATOR.TIPO) Object.assign(ATOR.TIPO, {
  coveiro: v => { v.pele = '#8f86a8'; v.cam = '#2a2036'; v.cam2 = '#4b3a63'; v.manga = 1; v.cal = '#1d1728'; v.gordo = 0; v.forte = 0.3; v.barra = 1; },
  capataz: v => { v.pele = '#8a6a4c'; v.cam = '#d9a441'; v.cam2 = '#7a5216'; v.manga = 0.4; v.cal = '#2b2f38'; v.forte = 2.4; v.gordo = 0.4; },
  agarrao: v => { v.pele = '#a3524a'; v.cam = '#3a2320'; v.manga = 0; v.cal = '#2a2624'; v.forte = 1.6; v.esc = { mao: 2.1 }; },
  gelado: v => { v.pele = '#a9d8ea'; v.cam = '#e6f3f8'; v.cam2 = '#8fbdd2'; v.manga = 1; v.cal = '#5b7f94'; },
});
{
  const { xreset, xstep, step, spawn, hurt, bite, shoot, blast, heal, nextWave, cards, hud, xbind, stop } = Z, T = k => Z.temPoder ? Z.temPoder(k) : 0, da = k => p => { p.pw = p.pw || {}; p.pw[k] = (p.pw[k] || 0) + 1; }, vivo = q => !q.dead && !(q.rise > 0.4);
  CARDS.push(
    ['Golpe de sorte', '10% de chance de um tiro dar 2,5 vezes o dano', da('sorte')], ['Vampiro', 'Cada morte devolve 2 de vida', da('vamp')], ['Mão pesada', '35% mais dano com faca, picareta e machado', da('panc')],
    ['Primeira bala', '40% mais dano em zumbi que ainda não levou tiro', da('prim')], ['Olho de gavião', '25% mais dano em quem está a mais de 25 metros', da('longe')], ['Queima-roupa', '20% mais dano em quem está a menos de 5 metros', da('perto')],
    ['Pé de lã', 'Você faz 35% menos barulho', da('calma')], ['Vacina', 'Pega menos infecção, e ela sobe mais devagar', da('vac')], ['Casca grossa', 'Você não sangra mais', da('coag')],
    ['Adrenalina', 'Depois de levar uma mordida, corre mais por 3 segundos', da('adre')], ['Sete palmos', 'Os mortos levantam bem menos', da('cova')], ['Economia', 'Tiro na cabeça devolve a bala', da('econ')], ['Camelo', 'Fome e sede caem mais devagar', da('camelo')],
  );
  if (typeof RECEITAS !== 'undefined') RECEITAS.push({ id: 'antidoto', n: 'Antídoto', a: 'Sobrevivência', g: '.S..M..S.', img: 'kit', ok: Z => Z.p.milho >= 2 ? '' : 'Precisa também de 2 milhos da horta', f: Z => { Z.p.milho -= 2; Z.p.anti = (Z.p.anti || 0) + 1; } });
  // [nome, o que avisa, quem vem mais, chance]
  const TEMAS = { corre: ['Noite dos corredores', 'Quase todos correm', ['run'], 0.6], mato: ['Noite da matilha', 'Os cães vêm em bando', ['dog'], 0.35], morto: ['Noite dos que voltam', 'Quem cai sem tiro na cabeça levanta', [], 0], aco: ['Noite de aço', 'Muitos blindados', ['armor'], 0.38], cuspe: ['Noite do ácido', 'Muitos cuspidores', ['spit'], 0.36], bruto: ['Noite dos brutos', 'Menos zumbis pequenos, mais brutos', ['brute'], 0.34], frio: ['Noite gelada', 'Os congelados deixam você lento', ['gelado'], 0.36], enterro: ['Noite do enterro', 'Coveiros chamam mais mortos', ['coveiro', 'agarrao'], 0.22], tropa: ['Noite da tropa', 'Capatazes comandam a horda', ['capataz', 'run'], 0.4] };
  const ordem = ['corre', 'mato', 'morto', 'cuspe', 'bruto', 'aco', 'frio', 'enterro', 'tropa'], AVISO = { coveiro: 'Coveiro: ele chama mortos do chão. Mate primeiro', capataz: 'Capataz: deixa os outros mais fortes. Sem ele, todos travam', agarrao: 'Agarrão: segura você no lugar. Atire nele para soltar', gelado: 'Congelado: a batida dele deixa você lento' };
  Object.assign(Z, {
    TEMAS,
    xreset() { xreset.call(this); const p = this.p; if (typeof p.inf !== 'number') p.inf = 0; if (typeof p.anti !== 'number') p.anti = 1; this.san = 0; this.bar = 0; this.barT = 0; this.lev = []; this.viu = {}; this.presoT = this.lentoT = this.adreT = -9; this.capzT = 0; this.kitA = p.kits; this.temaN(); },
    temaN() { const w = this.wave || 0; this.tema = !this.demo && !this.x1 && w >= 3 && w % 2 && !this.boss && !this.guest ? ordem[(w - 3) / 2 % ordem.length] : ''; },
    nextWave() { nextWave.call(this); this.lev = []; this.temaN(); if (this.tema) { const t = TEMAS[this.tema]; toast(`Hoje: ${t[0]}. ${t[1]}`, 0, 'bad'); } },
    cards() { if (this.tema) { const n = 12 + this.wave * 3; this.p.metal += n; this.p.anti = (this.p.anti || 0) + 1; toast(`${TEMAS[this.tema][0]} vencida: +${n} de sucata e +1 antídoto`, 0, 'good'); this.tema = ''; } return cards.call(this); },
    spawn(k, ...a) {
      if (!k && !this.demo && !this.x1 && !this.guest) { const w = this.wave, r = Math.random(), tem = t => this.zs.reduce((n, q) => n + (q.k === t && !q.dead), 0), t = TEMAS[this.tema]; if (t && t[2].length && r < t[3]) k = t[2][Math.random() * t[2].length | 0]; else { const s = Math.random(); if (w >= 4 && s < 0.05) k = 'agarrao'; else if (w >= 6 && s < 0.08) k = 'coveiro'; else if (w >= 7 && s < 0.11) k = 'capataz'; else if (w >= 8 && s < 0.15) k = 'gelado'; } if ((k === 'coveiro' || k === 'capataz') && tem(k) >= 1 + (w >> 3) || k === 'agarrao' && tem(k) >= 4) k = undefined; }
      const r = spawn.call(this, k, ...a); if (AVISO[k] && !this.demo && !this.viu[k]) { this.viu[k] = 1; toast(AVISO[k], 0, 'bad'); } return r;
    },
    faz(n) { if (this.demo || this.x1 || this.prep && this.wave < 2) return; this.bar = Math.min((this.bar || 0) + n * (this.tema === 'corre' ? 1.2 : 1) * Math.pow(0.65, T('calma')), 100); },
    shoot() { const p = this.p, a = p.ammo, r = shoot.call(this); if (p.ammo < a || p.fury > 0) { const G = this.G; this.faz(G.flecha ? 0.3 : (G.sil || G.id === 'tatico' || G.sus || G.mudo ? 0.35 : 1) * clamp(0.7 + (G.dmg || 1) * 0.55, 0.8, 9)); } return r; },
    blast(x, y, z, r, d, k) { blast.call(this, x, y, z, r, d, k); if (this.demo || this.x1) return; if (r > 2 && Math.hypot(x - this.p.x, z - this.p.z) < 70) this.faz(16); if (this.lev && this.lev.length) this.lev = this.lev.filter(q => Math.hypot(q.x - x, q.z - z) > r); },
    hurt(q, d, head, dx, dz, quiet, ...a) {
      if (this.demo || this.x1 || !q || q.alv) return hurt.call(this, q, d, head, dx, dz, quiet, ...a); const p = this.p, ja = q.dead; if (q.cmdT > this.t) d *= 0.7;
      if (!quiet && !this.emPw && p.pw) { const l = Math.hypot(q.x - p.x, q.z - p.z); if (T('panc') && this.G.melee) d *= 1 + 0.35 * T('panc'); if (T('prim') && q.hp >= (q.mx || q.hp)) d *= 1 + 0.4 * T('prim'); if (T('longe') && l > 25) d *= 1 + 0.25 * T('longe'); if (T('perto') && l < 5) d *= 1 + 0.2 * T('perto'); if (T('sorte') && Math.random() < 0.1 * T('sorte')) { d *= 2.5; for (let i = 0; i < 6; i++) puff(q.x + rnd(0.5), q.y + 1.5 * q.s, q.z + rnd(0.5), rnd(3), 2, rnd(3), 0.12, 0.4, 4.3, 0, 1); } }
      const r = hurt.call(this, q, d, head, dx, dz, quiet, ...a); if (ja || !q.dead) return r;
      if (T('vamp')) p.hp = Math.min(p.max, p.hp + 2 * T('vamp')); if (head && T('econ') && !this.G.melee && !quiet) p.ammo += 1;
      if (q.k === 'capataz') { let n = 0; for (const e of this.zs) if (!e.dead && e.cmdT > this.t) { e.st = Math.max(e.st || 0, 2); e.cmdT = 0; n++; } if (n) toast('O capataz caiu: a tropa travou', 0, 'good'); }
      if (!this.guest && !this.prep && this.wave >= 4 && !head && /^(walk|run)$/.test(q.k) && !q.lev && !(q.fg > 0) && this.lev.length < 8 && Math.random() < (this.tema === 'morto' ? 0.5 : 0.13) * Math.pow(0.4, T('cova'))) this.lev.push({ x: q.x, z: q.z, y: q.y, t: 6.5, k: q.k }); return r;
    },
    bite(n, x, z) {
      const p = this.p, h = p.hp, ok = !this.demo && !this.x1 && mode === 'zplay'; const r = bite.call(this, n, x, z); if (!ok || this.car || !(p.hp < h)) return r; const q = this.zs.find(q => !q.dead && Math.hypot(q.x - x, q.z - z) < 0.7); if (T('adre')) this.adreT = this.t + 2 + T('adre'); if (!q || this.wave < 2) return r;
      if (q.k === 'agarrao' && this.t > this.presoT + 3) { this.presoT = this.t + 1.4; this.preso = q; toast('Preso! Atire no Agarrão', 0, 'bad'); } if (q.k === 'gelado') this.lentoT = this.t + 2.6;
      if (this.wave >= 3 && !(p.inf > 0) && Math.random() < 0.07 * Math.pow(0.55, T('vac'))) { p.inf = 1; toast(p.anti > 0 ? `Você foi infectado! ${this.touch ? 'Use o kit' : kn('KeyH')} para tomar o antídoto` : 'Você foi infectado! Faça um antídoto na bancada', 0, 'bad'); }
      if (n >= 13 && !T('coag') && !(this.san > 0) && Math.random() < 0.3) { this.san = 12; toast('Você está sangrando. Um kit estanca', 0, 'bad'); } return r;
    },
    heal() { const p = this.p; if (!this.x1 && p.inf > 0 && p.anti > 0 && mode === 'zplay' && !this.cura) { p.anti--; p.inf = 0; this.bv++; Snd.play('cura'); this.keep(); return toast('Antídoto tomado: você está limpo', 0, 'good'); } return heal.call(this); },
    step(dt) { const p = this.p, t = this.t; if (this.demo || this.x1 || mode !== 'zplay' || this.car || this.fly) return step.call(this, dt); if (this.presoT > t && this.preso && this.preso.dead) this.presoT = 0; const f = (this.presoT > t ? 0.08 : this.lentoT > t ? 0.55 : 1) * (this.adreT > t ? 1.25 : 1); if (f === 1) return step.call(this, dt); const s = p.spd, v = p.spd = s * f; step.call(this, dt); if (p.spd === v) p.spd = s; },
    xstep(dt) {
      xstep.call(this, dt); if (this.demo || this.x1 || !(dt > 0) || mode !== 'zplay') return; const p = this.p; this.bar = Math.max((this.bar || 0) - dt * 4.5, 0); if (p.sprint > 0.6 && !this.car) this.bar = Math.min(this.bar + dt * 0.8, 100); this.barT -= dt;
      if (p.kits < this.kitA && this.san > 0) { this.san = 0; toast('O sangue parou', 0, 'good'); } this.kitA = p.kits;
      if (this.san > 0 && p.hp > 0) { this.san -= dt; p.hp = Math.max(p.hp - dt * 1.3, Math.min(p.hp, 8)); if (Math.random() < dt * 5) puff(p.x + rnd(0.4), p.y + 0.8, p.z + rnd(0.4), 0, -1, 0, 0.07, 0.6, 4, 9, 0.9); }
      if (p.inf > 0 && p.hp > 0) { const a = p.inf; p.inf = Math.min(a + dt * 0.38 * Math.pow(0.6, T('vac')), 100); if (a < 50 && p.inf >= 50) toast('A infecção piorou: você perde vida aos poucos', 0, 'bad'); if (a < 90 && p.inf >= 90) toast('Infecção grave! Tome um antídoto', 0, 'bad'); if (p.inf >= 50) p.hp = Math.max(p.hp - dt * (p.inf >= 90 ? 1.8 : 0.6), Math.min(p.hp, p.inf >= 90 ? 5 : 25)); }
      if (T('camelo')) { const n = 0.035 * T('camelo') * dt; p.fome = Math.min(p.fome + n, 100); p.agua = Math.min(p.agua + n, 100); }
      if (this.guest) return;
      if (this.bar >= 82 && this.barT <= 0 && this.wave >= 2) { this.barT = 50; this.bar = 34; const w = this.wave, n = this.prep ? 3 + Math.min(w >> 1, 6) : 3 + (w >> 2); if (!this.prep && w >= 4) spawn.call(this, 'scream'); for (let i = 0; i < n; i++) spawn.call(this, w > 3 && i % 2 ? 'run' : 'walk'); toast(this.prep ? 'Barulho demais: um bando acordou' : 'Barulho demais: vieram mais zumbis', 0, 'bad'); Snd.play('horn', 0.5); }
      for (let i = this.lev.length - 1; i >= 0; i--) { const q = this.lev[i]; q.t -= dt; if (Math.random() < dt * 14) puff(q.x + rnd(0.8), q.y + 0.2, q.z + rnd(0.8), 0, 1.6, 0, 0.16, 0.7, 5, 0, 1); if (!p.air && Math.hypot(q.x - p.x, q.z - p.z) < 1.5) { this.lev.splice(i, 1); this.levOk = (this.levOk || 0) + 1; this.score += 60; toast('Esse não levanta mais', 60, 'good'); Snd.play('hit'); continue; } if (q.t <= 0) { this.lev.splice(i, 1); if (this.prep) continue; spawn.call(this, q.k); const e = this.zs[this.zs.length - 1]; e.x = q.x; e.z = q.z; e.y = this.g(q.x, q.z); e.hp *= 0.55; e.mx = e.hp; e.lev = 1; e.rise = 0.95; } }
      if (this.left <= 0 && this.lev.length && !this.zs.some(q => !q.dead)) this.lev = [];
      let cap = null; for (const q of this.zs) {
        if (q.dead) continue; if (q.k === 'capataz' && vivo(q)) cap = (cap || []).concat(q);
        if (q.k === 'coveiro' && vivo(q)) { const x = q.x - p.x, z = q.z - p.z, l = Math.hypot(x, z) || 1; if (l < 13) { q.x += x / l * dt * 3.4; q.z += z / l * dt * 3.4; q.y = this.g(q.x, q.z); } q.cv = (q.cv === undefined ? 4 : q.cv) - dt; if (q.cv < 0 && l < 45) { q.cv = 9; q.st = 0.8; this.voz(q, 'groan'); if (this.zs.reduce((n, e) => n + !e.dead, 0) < 56) for (const s of [-1, 1]) { spawn.call(this, 'walk'); const e = this.zs[this.zs.length - 1]; e.x = q.x + s * 2; e.z = q.z + rnd(1.5); e.y = this.g(e.x, e.z); e.hp *= 0.6; e.mx = e.hp; e.lev = 1; for (let i = 0; i < 10; i++) puff(e.x + rnd(0.8), e.y + 0.2, e.z + rnd(0.8), rnd(1), 2.4, rnd(1), 0.18, 0.7, 5, 0, 1); } } }
      }
      if ((this.capzT -= dt) < 0) { this.capzT = 0.4; for (const q of this.zs) { if (q.dead || q.k === 'capataz' || KIND[q.k].pts > 800) continue; const on = cap && cap.some(c => Math.hypot(c.x - q.x, c.z - q.z) < 10); if (on) { if (!q.sp0) { q.sp0 = q.sp; q.sp *= 1.3; } q.cmdT = this.t + 0.6; if (Math.random() < 0.3) puff(q.x + rnd(0.5), q.y + 2 * q.s, q.z + rnd(0.5), 0, 0.6, 0, 0.08, 0.5, 4.3, 0, 1); } else if (q.sp0) { q.sp = q.sp0; q.sp0 = 0; } } }
    },
    hud() {
      hud.call(this); const e = $('zper'); if (!e) return; const p = this.p, on = !this.demo && !this.x1 && mode === 'zplay', b = on && this.bar > 14 ? Math.ceil(this.bar / 20) : 0, i = on && p.inf > 0 ? Math.ceil(p.inf) : 0, s = on && this.san > 0 ? 1 : 0, k = b + '|' + i + '|' + s + '|' + (p.anti || 0); if (this.ui.per === k) return; this.ui.per = k; e.hidden = !(b || i || s);
      e.innerHTML = (b ? `<div class="b${b}"><span>Barulho</span><s>${'<i></i>'.repeat(5)}</s></div>` : '') + (i ? `<div class="inf"><span>Infecção ${i}%</span><small>${p.anti > 0 ? (this.touch ? 'Use o kit: antídoto' : kn('KeyH') + ' toma o antídoto') : 'Faça antídoto na bancada'}</small></div>` : '') + (s ? '<div class="san"><span>Sangrando</span></div>' : ''); $('zverde').style.opacity = i < 50 ? 0 : (i - 40) / 90;
    },
    stop() { stop.call(this); if ($('zper')) { $('zper').hidden = true; $('zverde').style.opacity = 0; this.ui && (this.ui.per = ''); } },
    xbind() {
      xbind.call(this); const e = document.createElement('div'), v = document.createElement('div'), s = document.createElement('style'); e.id = 'zper'; e.hidden = true; v.id = 'zverde'; $('zhud').append(v, e);
      s.textContent = '#zper{position:absolute;right:24px;top:372px;display:grid;gap:6px;justify-items:end;pointer-events:none}#zper[hidden]{display:none}#zper>div{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:8px;background:rgba(16,28,46,.78);color:#FFF4DC;font:700 14px/1.1 Figtree,system-ui,sans-serif}#zper s{display:flex;gap:3px;text-decoration:none}#zper s i{width:9px;height:14px;border-radius:2px;background:rgba(255,244,220,.22)}#zper .b1 i:nth-child(-n+1),#zper .b2 i:nth-child(-n+2),#zper .b3 i:nth-child(-n+3){background:#F0A030}#zper .b4 i:nth-child(-n+4),#zper .b5 i{background:#ff4a2e}#zper .inf{background:#3f6b2a}#zper .inf small{font:600 12px/1.1 Figtree,system-ui,sans-serif;color:#FFF4DC}#zper .san{background:#a32217}#zverde{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 1s;box-shadow:inset 0 0 160px 40px #4f8f2a}#zhud.cel #zper{right:10px;top:210px}#zhud.cel #zper>div{font-size:12px;padding:4px 7px}#zhud.cel #zper s i{width:6px;height:10px}'; document.head.append(s);
    },
  });
}
