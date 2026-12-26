// Nível de desenho: -1 super leve, 0 mínimo, 1 leve, 2 alto. No automático o jogo olha a placa, mede os quadros e se ajusta sozinho.
const GR = {
  n: 2, placa: '', soft: 0, forte: 0, teto: 1, S: [0, 0, 0, 0], CAP: [0.24e6, 0.52e6, 1.05e6, 1e9], PISO: [0.75, 0.7, 0.7, 0.62], NOME: ['Super leve', 'Mínimo', 'Leve', 'Alto'], bom: 0, fps: 0, muda: 0, ant: 0, sem: 0,
  olha() {
    let s = ''; try { const g = renderer.getContext(), d = g.getExtension('WEBGL_debug_renderer_info'); s = String(g.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : g.RENDERER)); } catch (e) {} const m = /ANGLE \([^,]*,\s*([^,]*?)(?:\s*\(0x\w+\))?(?:\s+Direct3D.*)?(?:,.*)?\)$/.exec(s); this.placa = (m ? m[1] : s).trim();
    this.soft = /swiftshader|basic render|llvmpipe|software|warp/i.test(s) ? 1 : 0; this.forte = /RTX|GTX 1[06][6-8]0|RX (5[7-9]00|[67]\d00|9\d00)|Arc.*[AB][57]\d0|Apple M/i.test(s) ? 1 : 0;
    const fraca = /Intel.*(HD|UHD)|HD Graphics|GMA|Radeon(\(TM\))? (HD|R[2-7]\b)|GeForce (GT |MX|[2-8]\d\d|9[1-4]\d|1[0-2]0)|Mali|Adreno|PowerVR/i.test(s), media = /Iris|Vega|Radeon(\(TM\))? Graphics|GTX (9|10[35]0|16)|RX [45]\d0|Quadro|Arc/i.test(s), f = matchMedia('(pointer:coarse)').matches;
    return this.soft ? -1 : fraca && !f ? 0 : media || f || (navigator.hardwareConcurrency || 8) <= 4 ? 1 : 2;
  },
  alvo() { const g = save.graf; return g === 'alto' ? 2 : g === 'leve' ? 1 : g === 'min' ? 0 : g === 'super' ? -1 : Math.min(this.ini, save.nivel === undefined || this.forte ? 2 : save.nivel); },
  // o que a pessoa ligou ou desligou nas opções; sem escolha, o super leve desliga tudo
  tem(k) { const g = save.gx; return g && g[k] !== undefined ? !!g[k] : this.n >= 0; },
  luz() { return (save.brilho || (this.n < 0 ? 140 : 112)) / 100; },
  div() { return save.fps || (this.meio ? 2 : 1); }, // 1 = todos os quadros do monitor, 2 = metade, 3 = um terço,
  aplica() { const l = this.tem('lon'); this.corta = l ? 0 : 150; U.uLon.value = l ? 1 : 2.6; post.fin.uniforms.bri.value = this.luz(); if (Z.gk !== undefined) Z.gk = ''; if (typeof Miudo !== 'undefined') Miudo.k = ''; },
  mat(m) { if (!m || !m.isShaderMaterial) return; const d = m.defines || (m.defines = {}), a = this.n < 2, b = this.n < 1, c = this.n < 0; if (!!d.LEVE === a && !!d.MINI === b && !!d.POBRE === c) return; if (c) d.POBRE = 1; else delete d.POBRE; if (a) d.LEVE = 1; else delete d.LEVE; if (b) d.MINI = 1; else delete d.MINI; m.needsUpdate = true; },
  // troca de nível: os materiais são refeitos na versão certa
  poe(n) {
    this.n = n; this.sem = this.ant = this.bom = this.meio = this.r1 = this.perde = 0; this.teto = 1; for (const k in M) this.mat(M[k]); scene.traverse(o => { if (Array.isArray(o.material)) o.material.forEach(m => this.mat(m)); else this.mat(o.material); }); this.mat(post.fin); this.muda = 90; this.aplica();
    if (this.pronto) { q = 1; size(); Z.leveC = Z.touch || n < 2; if (typeof Miudo !== 'undefined') Miudo.k = ''; }
  },
  // troca sem congelar: manda a placa preparar a versão nova por trás e só muda quando ela estiver pronta
  vai(n) {
    if (n === this.n && !this.indo) return; const g = renderer.getContext(), x = g.getExtension('KHR_parallel_shader_compile'), vez = this.vez = (this.vez || 0) + 1; this.indo = 1; if (!x) { this.indo = 0; return this.poe(n); }
    const D = n < 0 ? '#define POBRE 1\n#define LEVE 1\n#define MINI 1\n' : n < 1 ? '#define LEVE 1\n#define MINI 1\n' : n < 2 ? '#define LEVE 1\n' : '', P = [], novo = (t, s) => { const h = g.createShader(t), f = g.getShaderSource(s).replace(/#define (LEVE|MINI|POBRE) 1\n/g, '').replace(/(#define SHADER_NAME [^\n]*\n)/, (a, b) => b + D); g.shaderSource(h, f); g.compileShader(h); return h; };
    for (const p of renderer.info.programs) { const S = g.getAttachedShaders(p.program); if (!S || S.length < 2) continue; const q = g.createProgram(), a = novo(g.VERTEX_SHADER, S[0]), b = novo(g.FRAGMENT_SHADER, S[1]); g.attachShader(q, a); g.attachShader(q, b); g.linkProgram(q); P.push([q, a, b]); } g.flush();
    const t0 = performance.now(), T = setInterval(() => { const fora = vez !== this.vez; if (!fora && performance.now() - t0 < 45000 && P.some(p => !g.getProgramParameter(p[0], x.COMPLETION_STATUS_KHR))) return; clearInterval(T); if (!fora) { this.indo = 0; this.poe(n); } setTimeout(() => { for (const [q, a, b] of P) { g.deleteProgram(q); g.deleteShader(a); g.deleteShader(b); } }, 3000); }, 150);
  },
  comeca() { this.ini = this.olha(); this.poe(this.alvo()); },
  // ritmo: descobre a frequência do monitor; se ela é alta e o PC não segura todos os quadros, desenha um sim, um não. Ritmo parelho parece mais liso que muitos quadros tortos
  T: 0, meio: 0, W: [], rl: 0, ld: 0, perde: 0, pc: 0, r1: 0,
  pula(now) {
    const d = now - this.rl; this.rl = now; if (d > 2 && d < 60) { const W = this.W; W.push(d); if (W.length > 150) { W.sort((a, b) => a - b); const t = W[40]; if (!this.T || t < this.T * 1.15) this.T = t; else if (++this.pc > 3) { this.T = t; this.pc = 0; } W.length = 0; } }
    const v = this.div(); if (v > 1 && this.T && now - this.ld < this.T * (v - 0.4)) return true; this.ld = now; return false;
  },
  escala(w, h) { const d = Math.min(devicePixelRatio || 1, 2); return d * Math.min(1, Math.sqrt(this.CAP[this.n + 1] / Math.max(w * h * d * d, 1))) * q * (save.res || 100) / 100; },
  mede(g) { // g = tempo real entre dois quadros
    if (document.hidden) return; this.pronto = 1; if (this.muda > 0) { this.muda--; this.S[0] = this.S[1] = this.S[3] = 0; return; } const al = this.alvo(); if (save.graf && save.graf !== 'auto' && al !== this.n) { if (!this.indo) this.vai(al); return; }
    if (g > 260 && ++this.S[2] < 4) return; if (g <= 260) this.S[2] = 0; const S = this.S; if (this.T && g > this.T * this.div() * 1.4) S[3]++; S[0]++; S[1] += Math.min(g, 1000); if (S[1] < 1300) return; const m0 = S[1] / S[0], P = this.perde = S[3] / S[0], m = m0 / Math.max(1, this.T * this.div() / 16.7); S[0] = S[1] = S[3] = 0; this.fps = Math.round(1000 / m0);
    if (this.T && this.T < 9.5 && !this.meio && !save.fps) { if (P > 0.06) { if (++this.r1 > 1) { this.r1 = 0; if (q > 0.8 && (!save.graf || save.graf === 'auto') && m0 < this.T * 1.75) { q = Math.max(q * 0.9, 0.78); size(); } else { this.meio = 1; if (q < 1) { q = 1; size(); } } this.muda = 20; } } else this.r1 = 0; if (m < 21) return; }
    if (this.meio && this.T < 9.5 && !save.fps && (!save.graf || save.graf === 'auto') && (this.volta || 0) < 2) { this.calmo = P < 0.02 && m < 17.6 ? (this.calmo || 0) + 1 : 0; if (this.calmo > 45) { this.calmo = 0; this.volta = (this.volta || 0) + 1; this.meio = 0; q = 0.85; this.muda = 20; size(); return; } } // um minuto folgado: tenta de novo todos os quadros
    const alto = save.graf === 'alto';
    const au = !save.graf || save.graf === 'auto', desce = () => { if (this.indo) return; const n = this.n - 1; save.nivel = n; store(); this.vai(n); };
    if (m > 21 || P > 0.12 && this.T) {
      this.bom = 0; if (this.sobe) { this.teto = q / 1.12; this.sobe = 0; } const nada = this.ant && m > this.ant * 0.93; this.sem = nada ? this.sem + 1 : 0; this.ant = m; const min = alto ? 0.75 : this.PISO[this.n + 1], pode = au && this.n > (this.forte ? 1 : -1);
      if (pode && m > 21 && (m > 40 || this.sem > 1 || q <= min)) return desce(); if (q > min && this.sem < 3) { q = Math.max(q * (m > 30 ? 0.8 : 0.9), min); this.muda = 12; size(); }
    } else { this.ant = this.sem = 0; if (m < 17.6 && P < 0.03 && q < this.teto) { if (++this.bom > 12) { this.bom = 0; this.sobe = 1; q = Math.min(q * 1.12, this.teto); this.muda = 12; size(); } } else { if (this.bom > 6) this.sobe = 0; this.bom = 0; } }
  },
};
// números sorteados já prontos em figura: no leve, o ruído custa uma leitura em vez de quatro contas
LUZ.u.uRn = { value: (() => { const N = 256, D = new Uint8Array(N * N * 4); let s = 77; for (let i = 0; i < D.length; i++) { s = Math.imul(s ^ s >>> 15, 2246822519) + 1640531527 | 0; D[i] = (s ^ s >>> 13) & 255; } const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; })() };