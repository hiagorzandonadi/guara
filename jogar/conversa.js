// Voz ao vivo no online: perto (some com a distância) e rádio (o grupo todo ouve, com som de rádio).
// O som vai direto de um aparelho para o outro pela mesma ligação do jogo. Sem tecla apertada, nada sai do microfone.
ACTS[3][1].push(['CapsLock', 'Falar com quem está perto (segure)'], ['Backquote', 'Falar no rádio (segure)']); KDEF.push('CapsLock', 'Backquote'); KNAME.Backquote = 'tecla ao lado do 1';
const VOZ = (() => {
  const V = { env: 0, erro: '', mic: null, tx: null, nivel: 0, viva: new Map(), lado: { pr: 0, ra: 0 } }, vol = () => (save.vozv === undefined ? 100 : save.vozv) / 100, modo = () => save.voz || 'aperta';
  let ped = 0, an = null, buf = null, ult = -9, geral = null, dito = 0, cx = null, lig = -9;
  const S = () => Snd.ctx;
  const pede = async () => {
    if (V.mic || ped || !navigator.mediaDevices) return; ped = 1; V.erro = '';
    try { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); V.mic = s.getAudioTracks()[0]; V.tx = V.mic.clone(); V.tx.enabled = false; V.mic.onended = solta; const c = S(); an = c.createAnalyser(); an.fftSize = 512; buf = new Float32Array(512); V.fonte = c.createMediaStreamSource(new MediaStream([V.mic])); V.fonte.connect(an); }
    catch (e) { V.erro = e && e.name === 'NotFoundError' ? 'Não achei nenhum microfone ligado.' : 'O microfone está bloqueado. Libere o acesso para falar.'; toast(V.erro, 0, 'bad'); }
    ped = 0;
  };
  const solta = () => { for (const t of [V.mic, V.tx]) if (t) t.stop(); if (V.fonte) V.fonte.disconnect(); V.mic = V.tx = V.fonte = an = null; V.env = 0; };
  const curva = (() => { const a = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; a[i] = Math.tanh(x * 3.2) * 0.8; } return a; })();
  const saida = () => { if (geral) return geral; const c = S(), k = c.createDynamicsCompressor(); geral = c.createGain(); geral.connect(k); k.connect(c.destination); return geral; };
  // estalo curto de quando alguém abre ou fecha o rádio
  const estalo = abre => { const c = S(); if (!c) return; const t = c.currentTime, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = Snd.nb; f.type = 'bandpass'; f.frequency.value = abre ? 1900 : 1300; f.Q.value = 1.2; g.gain.setValueAtTime(0.16 * vol(), t); g.gain.exponentialRampToValueAtTime(0.001, t + (abre ? 0.07 : 0.13)); n.connect(f); f.connect(g); g.connect(saida()); n.start(t, Math.random()); n.stop(t + 0.15); };
  // monta o caminho do som de uma pessoa
  const ouve = (slot, track) => {
    const v = V.viva.get(slot); if (v && v.track === track) return v; if (v) cala(slot); const c = S(), st = new MediaStream([track]), el = new Audio(); el.muted = true; el.srcObject = st; el.play().catch(() => {}); // o navegador só entrega o som se houver um tocador ligado, mesmo mudo
    const src = c.createMediaStreamSource(st), a = c.createAnalyser(), lp = c.createBiquadFilter(), gp = c.createGain(), pan = c.createStereoPanner(), hp = c.createBiquadFilter(), l2 = c.createBiquadFilter(), ws = c.createWaveShaper(), gr = c.createGain(), ch = c.createBufferSource(), cf = c.createBiquadFilter(), gc = c.createGain(), rel = c.createMediaStreamDestination();
    a.fftSize = 512; lp.type = 'lowpass'; lp.frequency.value = 9000; hp.type = 'highpass'; hp.frequency.value = 420; l2.type = 'lowpass'; l2.frequency.value = 2900; ws.curve = curva; gp.gain.value = gr.gain.value = gc.gain.value = 0; ch.buffer = Snd.nb; ch.loop = true; cf.type = 'bandpass'; cf.frequency.value = 1800; cf.Q.value = 0.6;
    src.connect(a); src.connect(rel); src.connect(lp); lp.connect(gp); gp.connect(pan); pan.connect(saida()); src.connect(hp); hp.connect(l2); l2.connect(ws); ws.connect(gr); gr.connect(saida()); ch.connect(cf); cf.connect(gc); gc.connect(saida()); ch.start();
    const n = { track, el, src, a, b: new Float32Array(512), lp, gp, pan, gr, ch, gc, rel, m: 0, fala: -9 }; V.viva.set(slot, n); return n;
  };
  const cala = slot => { const v = V.viva.get(slot); if (!v) return; V.viva.delete(slot); try { v.ch.stop(); v.src.disconnect(); v.gp.disconnect(); v.gr.disconnect(); v.gc.disconnect(); v.pan.disconnect(); v.el.srcObject = null; } catch (e) {} };
  const forca = (a, b) => { a.getFloatTimeDomainData(b); let s = 0; for (let i = 0; i < b.length; i++) s += b[i] * b[i]; return Math.sqrt(s / b.length); };
  const outros = s => [1, 2, 3].filter(x => x !== s), poe = (t, tr) => { if (t && t.sender.track !== tr) t.sender.replaceTrack(tr).catch(() => {}); };
  const fim = () => { for (const s of [...V.viva.keys()]) cala(s); solta(); V.lado.pr = V.lado.ra = 0; dito = 0; V.erro = ''; if (cx) cx.hidden = true; };
  const passo = () => {
    const r = Z.rd, on = r && (Z.net || r.x1 === 2 && DUPLA.on) && S() && r.R.voz && modo() !== 'nao'; if (!on) { if (V.viva.size || V.mic || cx && !cx.hidden) fim(); V.env = 0; return; } const t = performance.now() / 1000, gente = r.pl.size;
    if (gente && !dito) { dito = 1; if (!Z.touch) toast(r.x1 === 2 ? (modo() === 'aberta' ? 'Microfone aberto' : `Voz: segure ${kn('CapsLock')} para falar`) : modo() === 'aberta' ? `Microfone aberto para quem está perto. ${kn('Backquote')} fala no rádio` : `Voz: segure ${kn('CapsLock')} para falar perto e a ${kn('Backquote')} para o rádio`, 0, 'good'); }
    if (gente && !V.erro && (V.lado.pr || V.lado.ra || modo() === 'aberta')) pede();
    if (an) { V.nivel = forca(an, buf); if (V.nivel > 0.012) ult = t; } const quer = !V.mic ? 0 : V.lado.ra ? 2 : V.lado.pr || modo() === 'aberta' && t - ult < 0.6 ? 1 : 0; if (quer !== V.env) { if (quer === 2 || V.env === 2) estalo(quer === 2); V.env = quer; } if (V.tx) V.tx.enabled = !!V.env;
    // liga cada linha de som à pessoa certa: a primeira é quem abriu a sala, as outras são o resto do grupo em ordem
    if (t - lig > 0.3) { lig = t; const tem = new Set(); for (const { id, t: L } of r.R.voz()) { if (!L.length) continue; if (r.host) { const P = r.pl.get(id); if (!P) continue; tem.add(P.slot); ouve(P.slot, L[0].receiver.track); poe(L[0], V.tx); outros(P.slot).forEach((s, i) => { const v = V.viva.get(s); poe(L[i + 1], v ? v.rel.stream.getAudioTracks()[0] : null); }); } else { poe(L[0], V.tx); [0, ...outros(r.slot)].forEach((s, i) => { if (L[i] && [...r.pl.values()].some(P => P.slot === s)) { tem.add(s); ouve(s, L[i].receiver.track); } }); } } for (const s of [...V.viva.keys()]) if (!tem.has(s)) cala(s); }
    geral && geral.gain.setTargetAtTime(vol() * 1.5, S().currentTime, 0.05); const p = Z.p, falam = [], c = S().currentTime;
    for (const P of r.pl.values()) {
      const v = V.viva.get(P.slot); if (!v) continue; const m = P.ref && typeof P.ref.vz === 'number' ? P.ref.vz : 0; if (m !== v.m) { if (m === 2 || v.m === 2) estalo(m === 2); v.m = m; } const junto = r.x1 === 2 || Z.car && P.car === Z.car, dx = P.x - p.x, dz = P.z - p.z, d = junto ? 0 : Math.hypot(dx, dz, P.y - p.y), g = m === 1 ? Math.pow(clamp(1 - d / 42, 0, 1), 1.5) : 0;
      v.gp.gain.setTargetAtTime(g, c, 0.04); v.lp.frequency.setTargetAtTime(9000 - 6500 * clamp(d / 42, 0, 1), c, 0.1); v.pan.pan.setTargetAtTime(d < 1 ? 0 : clamp((dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw)) / d, -1, 1) * 0.75, c, 0.06); v.gr.gain.setTargetAtTime(m === 2 ? 0.85 : 0, c, 0.02); v.gc.gain.setTargetAtTime(m === 2 ? 0.012 : 0, c, 0.02); v.nivel = forca(v.a, v.b); if (m === 2 || g > 0.01 && v.nivel > 0.008) falam.push([P.nome, m, REDE.cores[P.slot]]);
    }
    pinta(falam);
  };
  // quem está falando agora, no canto da tela; no celular, os dois botões de falar
  const pinta = L => {
    if (!cx) { const s = document.createElement('style'); s.textContent = '#zvoz{position:fixed;left:max(18px,env(safe-area-inset-left));top:50%;transform:translateY(-50%);z-index:4;display:grid;gap:6px;justify-items:start;pointer-events:none;font:700 17px/1.2 "Barlow Semi Condensed",Figtree,sans-serif;color:#fff}#zvoz[hidden]{display:none}#zvoz span{display:flex;align-items:center;gap:8px;padding:6px 12px 6px 9px;border-radius:9px;background:rgba(12,15,18,.72)}#zvoz span::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--c,#8fe08a);animation:zvz .5s infinite alternate}@keyframes zvz{to{transform:scale(1.45)}}@media(prefers-reduced-motion:reduce){#zvoz span::before{animation:none}}#zvoz small{font:600 15px "Barlow Semi Condensed",Figtree,sans-serif;opacity:.8}#zvoz button{all:unset;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;padding:12px 14px;border-radius:12px;background:rgba(12,15,18,.6);font:700 16px "Barlow Semi Condensed",Figtree,sans-serif}#zvoz button.on{background:#e2301c}'; document.head.append(s);
      cx = document.createElement('div'); cx.id = 'zvoz'; cx.innerHTML = '<div></div><button data-v="pr" hidden>Falar</button><button data-v="ra" hidden>Rádio</button>'; cx.firstChild.style.cssText = 'display:grid;gap:6px;justify-items:start'; document.body.append(cx); for (const b of cx.querySelectorAll('button')) { const k = b.dataset.v, f = v => { V.lado[k] = v; b.classList.toggle('on', !!v); }; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); V.erro = ''; f(1); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => f(0)); } }
    cx.hidden = mode !== 'zplay' && mode !== 'zdown' && !DUPLA.on && !L.length; for (const b of cx.querySelectorAll('button')) b.hidden = !Z.touch || !Z.rd.pl.size || DUPLA.on && b.dataset.v === 'ra'; if (V.env) L.unshift(['Você', V.env, V.env === 2 ? '#ffb03a' : '#8fe08a']); const k = JSON.stringify(L); if (cx.k === k) return; cx.k = k; const D = cx.firstChild; D.textContent = ''; for (const [n, m, c] of L) { const s = document.createElement('span'), i = document.createElement('small'); s.style.setProperty('--c', c); s.textContent = n; i.textContent = DUPLA.on ? '' : m === 2 ? 'no rádio' : 'perto'; s.append(i); D.append(s); }
  };
  const tecla = e => { const k = e.code === 'CapsLock' ? 'pr' : e.code === 'Backquote' ? 'ra' : ''; if (!k) return; if (e.type === 'keyup') { V.lado[k] = 0; return; } if (!Z.rd || modo() === 'nao' || !DUPLA.on && (!Z.net || !/^z(play|down|inv|map|pause)$/.test(mode))) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) { V.erro = ''; V.lado[k] = 1; } };
  addEventListener('keydown', tecla, true); addEventListener('keyup', tecla, true); addEventListener('blur', () => { V.lado.pr = V.lado.ra = 0; }); setInterval(passo, 40);
  return Object.assign(V, { modo, muda(m) { save.voz = m; store(); V.erro = ''; if (m !== 'aberta') solta(); }, pede, passo });
})();
