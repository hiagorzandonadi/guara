// Jeito de jogar: correr no Shift, agachar no C, câmera com peso, mira sem trava, zumbi que precisa te notar, golpe silencioso e proteção contra fechar a aba.
{
  const { supply, move, grabItem, guarda: guarda0, manda, doAct, step, slideGo, bind, xbind, foe, horde, hurt, shoot, blast, frame, hud, free, xreset, nextWave } = Z, nov = html => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
  const MUDO = { besta: 1 }, V = new THREE.Vector3(), perto = (q, x, z) => Math.hypot(q.x - x, q.z - z);
  const cell = World.cell; World.cell = function (a, b) { return cell.call(this, a, b).filter(e => e.t !== 'barrel' || Math.abs(Math.round(e.d * 7) * 31 + Math.round(e.x * 7)) % 6 === 0); }; // um barril em cada seis
  Object.assign(Z, {
    jr: 0, jp: 0, jy: 0, jf: 0, jv: 0, trava: 0, rondaT: 0, mirT: false, salvaT: 6,
    xreset() { this.supP = this.load ? 1 : 0; this.supDia = 0; this.adt = 0; xreset.call(this); this.ctrl = 0; if (!this.demo) this.tres(); this.jr = this.jp = this.jy = this.jv = this.trava = 0; this.rondaT = 12; this.mirT = false; },

    // ---------- corpo ----------
    step(dt) {
      const p = this.p, K = this.keys; if (this.demo) return step.call(this, dt); const sh = K.ShiftLeft || this.ctrl, pe = !this.car && !this.fly, ar = p.air, vy = p.vy, d0 = this.dash;
      if (pe && sh) { K.ShiftLeft = 0; this.dash = true; } step.call(this, dt); if (pe && sh) { if (this.keys === K && !this.ctrl) K.ShiftLeft = sh; if (this.dash) this.dash = d0; }
      if (ar && !p.air && vy < -3) this.jv -= Math.min(-vy * 0.14, 2.2); this.jv += (-this.jy * 190 - this.jv * 21) * dt; this.jy = clamp(this.jy + this.jv * dt, -0.34, 0.1);
      const on = pe && !this.climb && !calm && save.bal !== 0 ? 1 : 0, s = Math.sin(p.yaw), c = Math.cos(p.yaw), lat = p.vx * c - p.vz * s, e = 1 - Math.exp(-9 * dt); this.jr += (-lat * 0.0021 * on * (1 - p.ads * 0.7) - this.jr) * e; this.jp += (Math.sin(p.bob * 2) * 0.0045 * p.sprint * on - this.jp) * e; this.jf = ((save.fov || 74) - 68) * (1 - p.ads * 0.7); if (!on) this.jy = 0;
      if (mode === 'zplay' && (this.salvaT -= dt) < 0) { this.salvaT = 8; if (!this.guest) this.keep(); }
      if (!this.guest && mode === 'zplay') this.ronda(dt);
    },
    slideGo() { const p = this.p; if (!this.touch && !this.sl && !p.air && p.sprint < 0.35 && Math.hypot(p.vx, p.vz) < 9) return; return slideGo.call(this); },
    free() { this.mirT = false; return free.call(this); },
    frame(dt) { if (this.trava > 0 && !this.net && !calm) { this.trava -= dt; dt *= 0.22; } return frame.call(this, dt); }, // o golpe "pega" por um instante

    // ---------- zumbi distraído ----------
    acalma(q) { if (q.cal) return q; q.cal = 1; q.sus = 0; q.casa = [q.x, q.z]; q.sp0 = q.sp; q.rumo = { x: q.x, y: q.y, z: q.z, vx: 0, vz: 0, hp: 1 }; this.passeia(q); return q; },
    passeia(q) { for (let i = 0; i < 8; i++) { const a = Math.random() * 6.283, r = 8 + Math.random() * 9, x = q.casa[0] + Math.sin(a) * r, z = q.casa[1] + Math.cos(a) * r; if (Terrain.h(-z, x) < 0.2 || perto(q, x, z) < 5) continue; q.rumo.x = x; q.rumo.z = z; break; } q.para = Math.random() < 0.5 ? 1.5 + Math.random() * 4 : 0; },
    nota(q, quieto) { if (!q.cal) return; q.cal = 0; q.sus = 0; q.ach = 1.1; q.sp = q.sp0; q.cd = 0.35; if (!quieto) this.voz(q, 'bravo'); for (const o of this.zs) if (o.cal && !o.dead && perto(o, q.x, q.z) < 11) o.sus = Math.max(o.sus, 0.75); },
    barulho(x, z, r) { for (const q of this.zs) if (q.cal && !q.dead) { const l = perto(q, x, z); if (l < r * 0.45) this.nota(q); else if (l < r) { q.sus = Math.max(q.sus, 0.62); q.rumo.x = x; q.rumo.z = z; q.para = 0; } } },
    foe(q) { return q.cal ? q.rumo : foe.call(this, q); },
    vigia(q, dt) {
      const P = foe.call(this, q), eu = P === this.p, dx = P.x - q.x, dz = P.z - q.z, d = Math.hypot(dx, dz) || 1, carro = eu ? this.car : P.car, baixo = eu ? this.p.duck > 0.5 : false, v = Math.hypot(P.vx || 0, P.vz || 0); if (d > 135 && !q.hm) { q.fora = 1; return; }
      const R = (baixo ? 12 : 25) * (1 - 0.3 * U.uNight.value) * (carro ? 1.6 : 1), H = carro ? 32 : v > 8.6 ? 15 : v > 1.5 ? (baixo ? 2.2 : 7) : 1.2, c = (dx * Math.sin(q.yaw) + dz * Math.cos(q.yaw)) / d; let r = 0;
      if (d < R && c > 0.35 && !this.hblock(q, P) && !this.blocked(q.x, q.z, P.x, P.z, q.y)) r = 0.3 + (1 - d / R) * 1.7; if (d < H) r = Math.max(r, 0.2 + (1 - d / H) * 1.1); q.sus = clamp(q.sus + (r ? r : -0.16) * dt, 0, 1); if (q.sus >= 1) return this.nota(q);
      if (r && q.sus > 0.45) { q.rumo.x = P.x; q.rumo.z = P.z; q.para = 0; } if (q.para > 0) q.para -= dt; q.sp = q.para > 0 ? 0.02 : q.sp0 * (q.sus > 0.45 ? 0.6 : 0.32); if (perto(q, q.rumo.x, q.rumo.z) < 3.4) this.passeia(q); q.cd = 1; q.atk = 0;
    },
    horde(dt) { if (!this.guest && !this.demo && dt) { let f = 0; for (const q of this.zs) { if (q.ach > 0) q.ach -= dt; if (!q.cal || q.dead) continue; if (q.rise <= 0) this.vigia(q, dt); f |= q.fora; } if (f) this.zs = this.zs.filter(q => !q.fora); } return horde.call(this, dt); },
    // de dia o mundo tem gente morta andando por aí, sem caçar você
    ronda(dt) {
      if (!this.prep) { for (const q of this.zs) if (q.cal && !q.hm) this.nota(q, 1); return; } if ((this.rondaT -= dt) > 0) return; this.rondaT = 9 + Math.random() * 10; if (this.wave < 2 && this.t < 300 || this.spawnT < 25 || this.car && this.car.alt > 5) return;
      const viv = this.zs.filter(q => !q.dead).length; if (viv > 7) return; const p = this.p; for (let i = 0; i < 10; i++) {
        const a = Math.random() * 6.283, r = 52 + Math.random() * 30, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (Terrain.h(-z, x) < 0.4 || this.builds.some(b => perto(b, x, z) < 38) || this.obs.some(o => perto(o, x, z) < o.r + 2)) continue;
        const n = 1 + (Math.random() * 3 | 0) + (Terrain.bw(-z, x)[1] > 0.5 ? 2 : 0); for (let j = 0; j < n; j++) { const k = this.wave > 3 && Math.random() < 0.15 ? 'run' : 'walk'; this.spawn(k, x + rnd(7), z + rnd(7)); const q = this.zs[this.zs.length - 1]; q.rise = 0; q.y = this.g(q.x, q.z); this.acalma(q); } return;
      }
    },
    nextWave() { this.rondaT = 25; return nextWave.call(this); },
    hurt(q, dmg, head, dx, dz, quiet) {
      const era = q.cal && !q.dead, viv = !q.dead, G = this.G, faca = !quiet && G.melee && !this.car; if (era && faca && G.id === 'karambit') { dmg *= 7; toast('Golpe silencioso', 150, 'good'); this.score += 150; }
      hurt.call(this, q, dmg, head, dx, dz, quiet); if (this.demo) return; if (era) { if (!q.dead) this.nota(q); else for (const o of this.zs) if (o.cal && !o.dead && perto(o, q.x, q.z) < (faca ? 4.5 : 9)) o.sus = Math.max(o.sus, 0.7); }
      if (viv && !quiet && (faca || q.dead && head)) this.trava = Math.max(this.trava, faca ? 0.05 : 0.035);
    },
    shoot() { const G = this.G, r = shoot.call(this); if (!this.demo && !G.melee && !MUDO[G.id]) this.barulho(this.p.x, this.p.z, G.id === 'pistola' ? 42 : 62); return r; },
    blast(x, y, z, r, dmg, k = 1) { const a = blast.call(this, x, y, z, r, dmg, k); if (!this.demo) this.barulho(x, z, 80 * k); return a; },

    // ---------- no máximo 3 armas de fogo com você ----------
    nArmas() { return this.slots.filter(s => s && s.g).length + this.moc.filter(s => s && s.k === 'gun').length; },
    cheio3() { Snd.play('pin'); toast('Você já leva 3 armas: largue uma com ' + kn('KeyQ') + ' ou guarde no baú', 0, 'bad'); },
    tres() {
      const p = this.p, fora = []; for (let i = 3; i < this.slots.length; i++) { const s = this.slots[i]; if (!s) continue; const l = this.slots.findIndex((q, j) => j < 3 && !q); if (l >= 0) { this.slots[l] = s; this.slots[i] = 0; } else if (s.g) fora.push(this.take('b' + i)); }
      this.slots.length = 3; let n = this.slots.filter(s => s && s.g).length; this.moc.forEach((s, i) => { if (s && s.k === 'gun' && ++n > 3) fora.push(this.take('h' + i)); });
      fora.forEach((it, i) => { const a = i * 1.1; this.items.push({ it, x: p.x + Math.sin(a) * 2.2, y: p.y + 0.3, z: p.z + Math.cos(a) * 2.2, vx: 0, vy: 0, vz: 0 }); }); this.bv++;
    },
    grabItem(e) { if (e.it.k === 'gun' && this.nArmas() >= 3) return this.cheio3(); return grabItem.call(this, e); },
    guarda(it) { if (it && it.k === 'gun' && this.nArmas() >= 3) { this.bv++; return it; } return guarda0.call(this, it); },
    move(a, b) { const s = this.peek(a), t = b !== 'out' && this.peek(b); if (s && /^c\d/.test(a) && /^[bh]\d/.test(b) && kindOf(s) === 'gun' && !(t && kindOf(t) === 'gun') && this.nArmas() >= 3) return this.cheio3(); return move.call(this, a, b); },

    // ---------- acessório: só vai na arma escolhida, ou na que está na mão ----------
    encaixa(z) {
      const it = this.peek(z), e = this.selGun(), h = this.slots.indexOf(this.guns[this.p.w]), a = e ? this.sel : this.slots[h] && this.slots[h].g ? 'b' + h : null; if (!a) return toast('Clique numa arma primeiro, depois no acessório', 0, 'bad'); const g = this.peek(a);
      if (!fits(it.id, idOf(g))) { this.sel = a; Snd.play('pin'); toast(nameOf(it) + ' não encaixa em: ' + nameOf(g), 0, 'bad'); return this.bag(); } this.move(z, a); this.sel = a; this.bag();
    },
    manda(z) { const it = this.peek(z); if (it && kindOf(it) === 'mod' && /^[bh]\d/.test(z) && !this.box) return this.encaixa(z); if (it && /^c\d/.test(z) && kindOf(it) === 'gun' && this.nArmas() >= 3) return this.cheio3(); return manda.call(this, z); },
    doAct(a) { const it = this.peek(this.sel); if (a === 'mount' && it && kindOf(it) === 'mod') return this.encaixa(this.sel); return doAct.call(this, a); },

    // ---------- tela ----------
    hud() {
      hud.call(this); const L = this.susE; if (!L) return; let i = 0; for (const q of this.zs) {
        if (i >= L.length) break; const b = q.ach > 0; if (q.dead || !b && !(q.cal && q.sus > 0.08)) continue; V.set(q.x, q.y + 2.3 * q.s, q.z).project(cam); if (V.z > 1 || Math.abs(V.x) > 1 || Math.abs(V.y) > 1) continue;
        const e = L[i++]; e.hidden = false; e.className = b ? 'viu' : ''; e.textContent = b ? '!' : '?'; e.style.transform = `translate(${(V.x + 1) * innerWidth / 2}px,${(1 - V.y) * innerHeight / 2}px)`; e.style.setProperty('--s', (b ? 100 : q.sus * 100) + '%');
      } for (; i < L.length; i++) L[i].hidden = true;
    },
    bind() {
      bind.call(this); const v = $('view'); v.addEventListener('mousedown', e => { if (e.button !== 2 || !save.mirat || mode !== 'zplay' || this.build) return; this.mirT = !this.mirT; this.aim = this.mirT; }); addEventListener('mouseup', e => { if (e.button === 2 && this.mirT && mode === 'zplay') this.aim = true; });
      // Ctrl também corre. Em tela cheia o navegador entrega o Ctrl+W para o jogo; fora dela não dá para segurar: salva na hora e avisa
      let av = 0; const tc = e => e.key === 'Control'; addEventListener('keydown', e => {
        if (!this.on || this.demo || mode[0] !== 'z') return; if (e.ctrlKey && !tc(e) && (document.fullscreenElement || mode === 'zplay')) e.preventDefault(); if (e.code === 'KeyV' && mode === 'zplay' && this.car) { e.stopImmediatePropagation(); if (!e.repeat) this.camera(); return; } if (!tc(e) || e.repeat) return; this.ctrl = 1; if (!this.guest && mode !== 'zover') this.keep();
        if (window.GUARAPC || document.fullscreenElement || mode !== 'zplay' || performance.now() - av < 9e4) return; av = performance.now(); toast('Fora da tela cheia, Ctrl + W fecha a aba', 0, 'bad');
      }, true);
      addEventListener('keyup', e => { if (tc(e)) this.ctrl = 0; }, true); addEventListener('blur', () => this.ctrl = 0);
      // a placa de vídeo pode reiniciar no meio do jogo: guarda o mundo e oferece voltar
      $('view').addEventListener('webglcontextlost', e => { e.preventDefault(); if (this.on && !this.demo && !this.guest && mode !== 'zover') this.keep(); window.onbeforeunload = null; if (document.pointerLockElement) document.exitPointerLock(); const a = nov('<div id="zqueda" role="alert"><div><h2>A placa de vídeo parou</h2><p>Seu mundo está salvo. Se acontecer de novo, use Gráficos: Mínimo nas opções.</p><button class="go" type="button">Voltar ao jogo</button></div></div>'); a.querySelector('button').onclick = () => location.reload(); document.body.append(a); });
      const guarda = () => { if (this.on && !this.demo && !this.guest && mode[0] === 'z' && mode !== 'zover') this.keep(); }; addEventListener('pagehide', guarda); document.addEventListener('visibilitychange', () => document.hidden && guarda());
    },
    // no máximo um airdrop por dia, dia sim, dia não
    supply() { if (!this.demo) { if (this.supP) { this.supP = 0; this.supDia = this.wave; } if (!(this.adt >= 80) || this.supDia === this.wave || this.wave % 2 === 0) return; this.supDia = this.wave; } return supply.call(this); },
    camera() { save.fora = save.fora === 0 ? 1 : 0; store(); Snd.play('ui'); toast(save.fora ? 'Câmera por fora' : 'Câmera de dentro', 0, ''); },
    // tela cheia já no clique de jogar, com as teclas do navegador presas onde ele deixa
    async abreTela() {
      if (window.GUARAPC || this.touch || save.cheia === 0 || matchMedia('(pointer:coarse)').matches) return; const D = document.documentElement, K = navigator.keyboard; try { if (!document.fullscreenElement) await D.requestFullscreen(); } catch (e) { return; }
      try { await K.lock(['KeyW', 'KeyT', 'KeyN', 'KeyR', 'ControlLeft', 'ControlRight', 'Tab']); this.travou = 1; } catch (e) { this.travou = 0; } if (mode === 'zplay' && !this.lock) this.grab();
    },
    xbind() {
      xbind.call(this); const st = document.createElement('style'); st.textContent = '#zqueda{position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:rgba(10,14,20,.85);color:#fff;padding:20px;text-align:center}#zqueda>div{max-width:420px}#zsus{position:absolute;inset:0;pointer-events:none;overflow:hidden}#zsus b{position:absolute;left:-13px;top:-26px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:800 17px/1 "Barlow Semi Condensed",Figtree,sans-serif;color:#fff;background:linear-gradient(0deg,#f0a020 var(--s),rgba(10,14,20,.72) var(--s));box-shadow:0 0 0 2px rgba(10,14,20,.6)}#zsus b.viu{background:#e2301c}#zsus b[hidden]{display:none}.zjg{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}'; document.head.append(st);
      const d = nov('<div id="zsus" aria-hidden="true"></div>'); this.susE = [0, 1, 2, 3, 4, 5].map(() => { const b = document.createElement('b'); b.hidden = true; d.append(b); return b; }); $('zhud').prepend(d);
      const op = $('zpop') || $('zpause').firstElementChild; op.append(nov('<label class="sens">Campo de visão <b id="zfovv"></b><input id="zfov" type="range" min="60" max="95" step="1"></label>'), nov('<div class="row zjg"><button id="zmirat" type="button"></button><button id="zbal" type="button"></button><button id="zfora" type="button"></button><button id="zcheia2" type="button"></button></div>'));
      const pinta = () => { $('zfov').value = save.fov || 74; $('zfovv').textContent = (save.fov || 74) + '°'; $('zmirat').textContent = 'Mirar: ' + (save.mirat ? 'clicar uma vez' : 'segurar'); $('zbal').textContent = 'Balanço da câmera: ' + (save.bal === 0 ? 'não' : 'sim'); $('zfora').textContent = 'Carro e moto: ' + (save.fora === 0 ? 'ver de dentro' : 'ver de fora'); $('zcheia2').textContent = 'Abrir em tela cheia: ' + (save.cheia === 0 ? 'não' : 'sim'); }; pinta();
      $('zfora').onclick = () => { save.fora = save.fora === 0 ? 1 : 0; store(); pinta(); }; $('zpause').addEventListener('click', pinta);
      $('zfov').oninput = e => { save.fov = +e.target.value; store(); pinta(); }; $('zmirat').onclick = () => { save.mirat = save.mirat ? 0 : 1; store(); pinta(); }; $('zbal').onclick = () => { save.bal = save.bal === 0 ? 1 : 0; store(); pinta(); }; $('zcheia2').onclick = () => { save.cheia = save.cheia === 0 ? 1 : 0; store(); pinta(); };
      const on = nov('<button id="zonret" class="go" type="button" hidden></button>'); $('zonabre').before(on); $('zonabre').parentElement.style.position = 'relative'; on.style.gridColumn = '1/-1'; on.onclick = () => $('zonabre').requestSubmit(); $('mon').addEventListener('click', () => { on.hidden = !save.online; if (save.online) on.textContent = 'Reabrir meu mundo online, dia ' + save.online.wave; });
      for (const id of ['go', 'cont', 'zresume', 'zagain', 'zcont', 'zongo', 'zoncont']) { const b = $(id); if (b) b.addEventListener('click', () => this.abreTela()); }
    },
  });
}
