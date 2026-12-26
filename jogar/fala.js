// Voz de verdade: cada fala toca o seu arquivo (pasta voz), com som de rádio, e o texto acompanha. Sem arquivo, fica o bipe.
{
  const { xreset, stop, corta } = Z, H = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36); }, G = new Map(), VZ = { bia: 0, tiao: 1, iris: 2, cel: 3 }, OK = { zplay: 1, zcena: 1, zescolha: 1, zacamp: 1 };
  let src = null; const cala = () => { if (src) { try { src.stop(); } catch (e) {} src = null; } };
  const busca = t => { const k = H(t); if (!FALADAS.has(k) || !Snd.ctx) return null; let q = G.get(k); if (!q) { G.set(k, q = { b: null, ruim: 0, d: FALADAS.get(k) }); fetch('voz/' + k + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => new Promise((s, n) => Snd.ctx.decodeAudioData(a, s, n))).then(b => { q.b = b; q.d = b.duration; }).catch(() => { q.ruim = 1; }); if (G.size > 24) G.delete(G.keys().next().value); } return q; };
  const toca = (q, radio) => { cala(); const c = Snd.ctx; if (!c || c.state !== 'running' || !q.b) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = q.b; g.gain.value = radio ? 1.25 : 1.1; if (radio) { const a = c.createBiquadFilter(), b = c.createBiquadFilter(); a.type = 'highpass'; a.frequency.value = 330; b.type = 'lowpass'; b.frequency.value = 3700; s.connect(a); a.connect(b); b.connect(g); } else s.connect(g); g.connect(Snd.out); s.onended = () => { if (src === s) src = null; }; s.start(); src = s; };
  setInterval(() => { if (src && !OK[mode] && !Z.net) cala(); }, 200);
  Object.assign(Z, {
    vozD: t => FALADAS.get(H(t)) || 0,
    fale(t, radio) { const q = busca(t); if (!q) return; const t0 = performance.now(), f = () => { if (q.b) toca(q, radio); else if (!q.ruim && performance.now() - t0 < 1500) setTimeout(f, 60); }; f(); },
    pulaFala() { if (!this.fal) return false; cala(); this.fal = null; if (!this.fala.length) $('zradio').hidden = true; return true; },
    falar(dt) {
      let f = this.fal; if (!f) {
        if (!this.fala.length || this.ft > 1.2) return; const n = this.fala[0], q = busca(n.t); if (q && !q.b && !q.ruim && (n.w = (n.w || 0) + dt) < 1.2) return; this.fala.shift(); if (this.fala[0]) busca(this.fala[0].t);
        const s = this.passo(), perto = s && s.k === 'conversa' && s.w === n.q; f = this.fal = { q: n.q, t: n.t, u: 0, i: 0, v: q && q.b ? q.d : 0 }; const e = $('zradio'); e.hidden = false; e.querySelector('img').src = this.FACE[n.q]; e.querySelector('strong').textContent = GENTE[n.q]; e.querySelector('p').textContent = ''; if (!perto) Snd.play('chiado'); if (f.v) toca(q, !perto && n.q !== 'nar');
      }
      f.u += dt; const cps = f.v ? f.t.length / f.v * 1.12 : 42, n = Math.min(Math.floor(f.u * cps), f.t.length); if (n !== f.i) { if (!f.v && n % 3 === 0) Snd.play('bipe', VZ[f.q]); f.i = n; $('zradio').querySelector('p').textContent = f.t.slice(0, n); }
      if (f.u > (f.v ? f.v + 0.45 : f.t.length / 42 + 1.5 + f.t.length * 0.022)) { this.fal = null; if (!this.fala.length) $('zradio').hidden = true; }
    },
    xreset() { cala(); xreset.call(this); }, stop() { cala(); return stop.call(this); }, corta() { cala(); return corta.call(this); },
  });
  addEventListener('keydown', e => { if (e.code === 'KeyN' && mode === 'zplay' && Z.fal) { e.preventDefault(); e.stopImmediatePropagation(); Z.pulaFala(); } }, true);
}