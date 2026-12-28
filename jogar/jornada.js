// Jornada: água, comida, fabricação e horta viram missões da campanha, e as seis máquinas de obra ficam trancadas no mapa até alguém achar a chave. Vale sozinho e online.
const TRV = { // m = onde está a máquina, k = onde está a chave [x, distância], g = quem dorme em volta da chave
  esc: { n: 'Escavadeira', a: 'a escavadeira', d: 'da escavadeira', m: [-92, 286], k: [-135, 262], g: ['walk', 'walk', 'run'] },
  tra: { n: 'Trator de esteira', a: 'o trator', d: 'do trator', m: [118, 330], k: [150, 300], g: ['walk', 'run', 'walk', 'run'] },
  rol: { n: 'Rolo de asfalto', a: 'o rolo', d: 'do rolo', m: [121, 393], k: [160, 410], g: ['walk', 'armor', 'run'] },
  pac: { n: 'Pá carregadeira', a: 'a pá carregadeira', d: 'da pá carregadeira', m: [-79, 416], k: [-110, 446], g: ['walk', 'run', 'spit', 'walk'] },
  cam: { n: 'Caminhão basculante', a: 'o caminhão', d: 'do caminhão', m: [49, 425], k: [59, 463], g: ['run', 'run', 'walk', 'armor'] },
  gui: { n: 'Guindaste', a: 'o guindaste', d: 'do guindaste', m: [85, 293], k: [104, 233], g: ['armor', 'run', 'spit', 'run', 'walk'] },
};
{
  const { xinit, xreset, xstep, xdraw, start, keep, near, use, fxY, hmigra, comer, robjs, miniI, fabrica1, aguaP } = Z, { CH, D2, carroD } = Z.H, KS = Object.keys(TRV), tq = (a, b) => Z.touch ? b : a, tem = k => Z.builds.some(b => b.k === k && !b.cla), hor = () => Object.values(Z.hor || {});
  const vale = () => !Z.demo && !Z.x1 && !Z.tst && !!Z.trv, rede = () => Z.net && Z.RN && Z.rd, cid = k => 'mqT' + k, carroT = k => Z.cars.find(c => c.id === cid(k)) || Z.cars.find(c => c.m === MAQ[k]);
  const perto = (L, r) => { let m = r, o = null; for (const q of L || []) { const l = Math.hypot(q.x - Z.p.x, q.z - Z.p.z); if (l < m) { m = l; o = q; } } return o; }, um = k => () => perto(Z.builds.filter(b => b.k === k && !b.cla), 1e9), min = (k, v) => { if (!(Z.p[k] >= v)) Z.p[k] = v; }, pc = L => { for (const k of L) if (!(Z.p.pc[k] > 0)) Z.p.pc[k] = 1; };

  // o mundo muda a cada partida: acha, a partir do ponto marcado, o primeiro pedaço livre. Só usa o número do mundo, então dá igual para todos na sala
  const POSC = new Map(), BOMBA = [22, 296]; let semP = null; const pos = q => {
    if (World.oseed === undefined || !World.cell) return [q[0], -q[1]]; if (semP !== World.oseed) { POSC.clear(); semP = World.oseed; } if (POSC.has(q)) return POSC.get(q);
    const bo = q === BOMBA, r = bo ? 1.5 : KS.some(k => TRV[k].m === q) ? 4.6 : 3, ci = Math.floor(q[1] / 60), cj = Math.floor(q[0] / 60), E = [], LG = Object.values(World.lugares ? World.lugares() : {}); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const e of World.cell(ci + a, cj + b)) if (!/^(loot|car|boat|feather|kite|bird)$/.test(e.t)) E.push([e.x, e.d, (/^(h|cab|gar|tow|bld|u|l)/.test(e.t) && e.t !== 'lamp' ? 9.5 : 1.8) + r]);
    const O = [...POSC.values()]; let R = null; for (let i = 0; i < 700 && !R; i++) {
      const l = Math.sqrt(i) * 3.4, x = Math.round((q[0] + Math.sin(i * 2.4) * l) * 10) / 10, d = Math.round((q[1] + Math.cos(i * 2.4) * l) * 10) / 10, ac = Math.hypot(x - ACP[0], d - ACP[1]); if (ac < (bo ? 24 : 58) || Math.hypot(x - PICO.x, d - PICO.d) < PICO.r + 8 || E.some(e => Math.hypot(e[0] - x, e[1] - d) < e[2]) || LG.some(P => P && Math.hypot(P.x - x, -P.z - d) < P.R + r + 3) || O.some(o => Math.hypot(o[0] - x, -o[1] - d) < 14)) continue;
      let a = 1e9, b = -1e9; for (let j = 0; j < 8; j++) { const h = Terrain.h(d + Math.cos(j * 0.785) * r, x + Math.sin(j * 0.785) * r); a = Math.min(a, h); b = Math.max(b, h); } if (a > 0.6 && b - a < r * (i < 350 ? 0.38 : 0.6)) R = [x, -d];
    } R = R || [q[0], -q[1]]; POSC.set(q, R); return R;
  };
  const bomba = () => { const [x, z] = pos(BOMBA); return { x, z }; }, agua = () => { const w = um('poco')(), b = bomba(); return w && Math.hypot(w.x - Z.p.x, w.z - Z.p.z) < Math.hypot(b.x - Z.p.x, b.z - Z.p.z) ? w : b; };

  // ---------- passos novos ----------
  // aula: cada jogador faz na sua tela; no online, quem terminar primeiro libera para todo mundo
  PASSOS.aula = {
    dica: C => Z.H.texto(C.s.faz), ini(C, s) { if (s.bit) Z.p.aul = (Z.p.aul | 0) & ~s.bit; if (s.ini) s.ini(Z, C); },
    anda(C, s, dt) { if (s.anda) s.anda(Z, C, dt); if (s.ok ? s.ok(Z, C) : (Z.p.aul | 0) & s.bit) { Snd.play('perfect'); C.avanca(); } },
    pts(C, s) { const q = s.lug && s.lug(Z); return q ? [[q.x, q.z]] : []; }, tot: () => 0, info: (C, s) => s.inf ? s.inf(Z) : '', acao: (C, s) => Z.H.texto(s.faz),
  };
  PASSOS.mchave = { dica: () => 'A chave brilha no chão, no meio dos zumbis que dormem. Vá agachado ou atire de longe.', anda(C, s) { if (Z.trv[s.q] > 0) C.avanca(); }, pts: (C, s) => [pos(TRV[s.q].k)], tot: () => 0, acao: (C, s) => D2(Z.p, pos(TRV[s.q].k)) < 12 ? 'Encoste na chave para pegar' : 'Eles estão dormindo: chegue agachado' };
  PASSOS.mabre = { dica: () => 'Volte até a máquina com cones em volta e cadeado em cima.', anda(C, s) { if (Z.trv[s.q] > 1) C.avanca(); }, pts: (C, s) => [pos(TRV[s.q].m)], tot: () => 0, acao: () => tq(`Encoste e aperte ${kn('KeyE')} para destrancar`, 'Encoste e toque em Destrancar') };
  PASSOS.mleva = {
    dica: () => 'Entre na máquina e siga a seta até o acampamento. Ela é lenta, mas derruba o que estiver na frente.',
    anda(C, s) { const c = carroT(s.q); if (!c) { C.v.sem = (C.v.sem || 0) + 1; if (C.v.sem === 40) Z.trvCria(s.q); return; } C.v.sem = 0; if (D2(c, [ACP[0], -ACP[1]]) < 56) C.avanca(); }, tot: () => 0,
    pts: (C, s) => { const c = carroT(s.q); return !c || c === Z.car ? [[ACP[0], -ACP[1]]] : [[c.x, c.z]]; }, acao: (C, s) => { const c = carroT(s.q); return c && c !== Z.car && D2(Z.p, [c.x, c.z]) < 6 ? tq(`Aperte ${kn('KeyE')} para entrar na máquina`, 'Toque em Dirigir') : ''; },
  };

  // ---------- missões novas dentro da campanha ----------
  const E = () => kn('KeyE'), chave = (q, o) => ({ k: 'mchave', q, o: `Pegue a chave ${TRV[q].d}`, ...o }), abre = q => ({ k: 'mabre', q, o: `Destranque ${TRV[q].a}` }), leva = (q, o) => ({ k: 'mleva', q, o: `Leve ${TRV[q].a} até o acampamento`, ...o });
  const NOVAS = [
    ['casa', { id: 'agua', c: 'A praia', t: 'Água para beber', m: 10, s: [
      { k: 'aula', bit: 1, usa: 'agua', o: 'Beba água do cantil', faz: () => tq(`Aperte ${kn('KeyK')} para beber`, 'Toque em Comer para beber'), ini: Z => { const p = Z.p; min('cant', 1); p.agua = Math.min(p.agua, 55); min('fome', 80); }, in: [['bia', 'Barra azul é sede. Se ela zerar, você vira passa. Tem um cantil no seu cinto, bebe.']] },
      { k: 'aula', bit: 2, o: 'Encha o cantil na bomba d\'água', lug: agua, ini: Z => { Z.p.cant = 0; }, faz: () => tq(`Chegue na bomba e aperte ${E()}`, 'Chegue na bomba e toque em Água'), in: [['bia', 'Tem uma bomba velha aqui perto que ainda funciona. Água de rio às vezes vem com surpresa, a dela é limpa.']] },
    ], f: [['bia', 'Hidratado e quase apresentável. Agora a barriga.']] }],
    ['agua', { id: 'comida', c: 'A praia', t: 'Fogo e comida', m: 15, s: [
      { k: 'aula', o: 'Cace um bicho e tire a carne', lug: () => perto((Z.caca || []).filter(c => !c.fim), 135), ini: (Z, C) => { C.v.n0 = Z.p.crua || 0; }, ok: (Z, C) => (Z.p.crua || 0) > C.v.n0, faz: () => { const o = perto((Z.caca || []).filter(c => !c.fim), 135); return !o ? 'Procure um bicho no mato' : o.dead ? tq(`Aperte ${E()} para tirar a carne`, 'Toque em Carne') : 'Atire nele antes que ele fuja'; }, in: [['bia', 'Tem galinha, coelho e veado solto por aí. O javali também, mas ele discorda.']] },
      { k: 'aula', o: 'Monte uma fogueira', ini: (Z, C) => { min('wood', 8); C.v.n0 = (Z.fogs || []).length; }, ok: (Z, C) => (Z.fogs || []).length > C.v.n0 || !!perto(Z.fogs, 6), faz: () => Z.build ? tq('Mire no chão e clique para colocar', 'Mire no chão e toque em Colocar') : tq(`Aperte ${kn('KeyO')} para fazer a fogueira`, 'Toque em Fogueira'), in: [['bia', 'Carne crua faz mal. Oito pedaços de madeira resolvem isso.']] },
      { k: 'aula', bit: 64, o: 'Asse a carne na fogueira', lug: () => perto(Z.fogs, 300), ini: Z => { if (!(Z.fogs || []).some(f => f.n || f.ok)) min('crua', 1); }, faz: () => { const f = perto(Z.fogs, 300); return f && f.ok ? tq(`Aperte ${E()} para pegar a carne assada`, 'Toque em Pegar') : f && f.n ? 'Espere 9 segundos: está assando' : tq(`Chegue na fogueira e aperte ${E()}`, 'Chegue na fogueira e toque em Assar'); } },
      { k: 'aula', bit: 128, usa: 'assada', o: 'Coma a carne assada', ini: Z => { min('assada', 1); Z.p.fome = Math.min(Z.p.fome, 60); }, faz: () => tq(`Aperte ${kn('KeyK')} para comer`, 'Toque em Comer') },
    ], f: [['bia', 'Sentiu esse cheiro? Eu não, estou no rádio. Mas imagino. Que inveja.']] }],
    ['cercado', { id: 'bancada', c: 'O mecânico', t: 'Feito à mão', m: 20, s: [
      { k: 'aula', o: 'Coloque a bancada de fabricação', ini: () => { min('wood', 14); min('metal', 12); }, ok: () => tem('bancada'), faz: () => tq(`Aperte ${kn('KeyB')}, aba Móveis, Bancada`, 'Toque em Construir, aba Móveis, Bancada'), in: [['tiao', 'Arma boa é a que você mesmo faz. Põe uma bancada aí que eu te ensino. Dedo a gente conta no final.']] },
      { k: 'aula', cx: 1, o: 'Abra um caixote de peças', lug: () => perto(Z.cxs, 1e9), ini: Z => { Z.fez &= ~2; }, anda: (Z, C, dt) => { if (!(Z.cxs || []).length && (C.v.sc = (C.v.sc || 0) + dt) > 20) Z.fez |= 2; }, ok: Z => Z.fez & 2, faz: () => tq(`Chegue no caixote e aperte ${E()}`, 'Chegue no caixote e toque em Abrir'), in: [['tiao', 'Cano e gatilho não dão em árvore. Dão em caixote. É o ponto amarelo no seu mapinha.']] },
      { k: 'aula', o: 'Fabrique um revólver na bancada', lug: um('bancada'), ini: (Z, C) => { min('wood', 10); min('metal', 10); pc(['C', 'H', 'G', 'K']); C.v.n0 = Z.jorF | 0; toast('O Tião deu as peças que faltavam', 0, 'good'); }, ok: (Z, C) => (Z.jorF | 0) > C.v.n0, faz: () => tq(`Na bancada (${E()}), escolha Revólver e Fabricar`, 'Abra a bancada, escolha Revólver e Fabricar') },
    ], f: [['tiao', 'Olha aí! Torto, feio e funciona. Igual ao meu primeiro carro.'], ['tiao', 'Ali também sai munição, roupa de frio e peça. Volta sempre.']] }],
    ['chase', { id: 'mesc', c: 'O mecânico', t: 'A escavadeira do Tião', m: 45, s: [
      { ...chave('esc'), in: [['tiao', 'Lembrei! Tem uma escavadeira minha parada atrás da floresta. Trancada. A chave ficou com meu ajudante.'], ['tiao', 'Ele virou zumbi, mas continua dormindo no serviço. Uns dois colegas também.']] }, abre('esc'),
      { k: 'aula', o: 'Encha a concha de terra e despeje', lug: () => { const c = carroT('esc'); return c === Z.car ? null : c; }, ok: (Z, C) => { const c = Z.car, R = c && c.m === MAQ.esc && c.rt; if (R) { if (R.t > 0.12) C.v.ch = 1; else if (C.v.ch && R.t < 0.05) return true; } return false; }, faz: () => { const c = Z.car, R = c && c.m === MAQ.esc && c.rt; return !R ? tq(`Entre nela: aperte ${E()}`, 'Entre nela: toque em Dirigir') : R.t > 0.12 ? tq(`Levante com o botão direito e abra a concha com ${kn('KeyG')}`, 'Levante e toque em Abre concha') : tq(`Abaixe com o clique até cavar. ${kn('KeyF')} fecha a concha`, 'Toque em Desce até cavar e Fecha concha'); }, dica: () => 'Encoste os dentes da concha no chão e puxe. Quando encher, levante e abra.', in: [['tiao', 'Vai com carinho. Abaixa, puxa, levanta, abre. É igual pescar, só que o peixe é chão.']] },
      leva('esc', { in: [['tiao', 'Traz ela para casa! Com ela dá para fazer fosso em volta da base, buraco, porão, piscina. Zumbi não sabe nadar. Eu acho.']] }),
    ], f: [['tiao', 'Minha menina! Agora você também pode fazer outra igual na bancada. Tem mais máquina trancada por aí, está no mapa.']] }],
    ['zeca', { id: 'mtra', c: 'A cidade', t: 'Chão reto', m: 45, s: [{ ...chave('tra'), in: [['zeca', 'Lá de cima eu vi um trator de esteira na beira da cidade. Amarelo, lindo. Trancado, claro.'], ['zeca', 'A chave está com quatro dormindo em volta. Conto oito quando eu for contar essa história.']] }, abre('tra'), leva('tra', { in: [['zeca', 'Abaixa a lâmina e ele deixa o terreno lisinho. Aí a base cresce sem degrau.']] })], f: [['zeca', 'Chegou! A Dona de casa que eu vou ter um dia vai adorar esse quintal.']] }],
    ['mtra', { id: 'mrol', c: 'A cidade', t: 'Rua nova', m: 45, s: [{ ...chave('rol'), in: [['tiao', 'Perto da estrada tem um rolo de asfalto. Com ele a gente faz rua de verdade. Buraco no asfalto é coisa de prefeitura.']] }, abre('rol'), leva('rol')], f: [['tiao', 'Asfalto dentro de casa. Meu cunhado morreria de inveja, se já não tivesse morrido.']] }],
    ['ninhos', { id: 'hortac', c: 'A doutora', t: 'A horta da Dona Cida', m: 40, w: 30, s: [
      { k: 'aula', o: 'Coloque uma horta no chão', ini: () => min('wood', 12), ok: () => tem('horta'), faz: () => tq(`Aperte ${kn('KeyB')}, aba Móveis, Horta`, 'Toque em Construir, aba Móveis, Horta'), in: [['cida', 'Caçar todo dia cansa, criatura. Faz uma hortinha que milho não corre.']] },
      { k: 'aula', o: 'Plante o milho', lug: um('horta'), ini: () => min('sem', 2), ok: () => hor().some(h => h.pl), faz: () => tq(`Chegue na horta e aperte ${E()}`, 'Chegue na horta e toque em Plantar') },
      { k: 'aula', o: 'Regue a plantação', lug: Z => Z.p.cant > 0 ? um('horta')() : agua(), ini: () => min('cant', 1), ok: () => hor().some(h => h.pl && (h.ag > 0 || h.n >= 1)), faz: () => Z.p.cant > 0 ? tq(`Regue com ${E()}`, 'Toque em Regar') : 'Encha o cantil primeiro' },
      { k: 'aula', bit: 8, o: 'Colha o milho', lug: um('horta'), anda: (Z, C, dt) => { for (const h of hor()) if (h.pl && h.n < 1) { h.ag = Math.max(h.ag, 1); h.n = Math.min(h.n + dt / 34, 1); } }, inf: () => { const n = Math.max(0, ...hor().filter(h => h.pl).map(h => h.n)); return n < 1 ? `: ${Math.floor(n * 100)}%` : ''; }, faz: () => hor().some(h => h.pl && h.n >= 1) ? tq(`Aperte ${E()} para colher`, 'Toque em Colher') : 'Espere crescer. Desta vez é rápido' },
      { k: 'aula', o: 'Cave um poço na base', ini: (Z, C) => { C.v.n0 = Z.builds.filter(b => b.k === 'poco' && !b.cla).length; min('wood', 90); min('metal', 45); toast('O acampamento juntou o material do poço', 0, 'good'); }, ok: (Z, C) => Z.builds.filter(b => b.k === 'poco' && !b.cla).length > (C.v.n0 || 0), faz: () => tq(`Aperte ${kn('KeyB')}, aba Móveis, Poço`, 'Toque em Construir, aba Móveis, Poço'), in: [['cida', 'E um poço, pelo amor de Deus. Lavar panela no rio com zumbi olhando não dá.']] },
    ], f: [['cida', 'Água limpa e milho verde. Hoje tem pamonha. Quem reclamar come cru.']] }],
    ['hortac', { id: 'mpac', c: 'A doutora', t: 'Pá e caçamba', m: 60, s: [{ ...chave('pac'), in: [['tiao', 'Faltam duas para a obra andar: a pá carregadeira, que junta a terra, e o caminhão, que leva embora.']] }, abre('pac'), leva('pac'), { ...chave('cam'), in: [['tiao', 'Uma já foi! Agora o caminhão. Esse tem guarda de colete, cuidado.']] }, abre('cam'), leva('cam')], f: [['tiao', 'Enche com a pá, leva no caminhão, despeja onde quiser. Morro particular, meu amigo.']] }],
    ['mpac', { id: 'mgui', c: 'A doutora', t: 'O braço comprido', m: 70, kit: 1, s: [{ ...chave('gui'), in: [['iris', 'O telhado da enfermaria precisa subir. Tem um guindaste na saída da cidade.'], ['tiao', 'Com guindaste a gente ergue parede, carro e andar de prédio. Só não ergue meu cunhado.']] }, abre('gui'), leva('gui')], f: [['tiao', 'Seis máquinas! Isso aqui não é mais acampamento, é canteiro de obra.']] }],
  ];
  const VELHAS = CAMP.map(m => m.id); for (const [d, m] of NOVAS) CAMP.splice(CAMP.findIndex(q => q.id === d) + 1, 0, m);

  Object.assign(Z, {
    trv: null, jorF: 0,
    // mundo salvo com a campanha de 20 missões: continua na mesma missão, no mesmo passo
    hmigra(h) { if (!h || h.v === 4) return; if (h.v !== 3) hmigra.call(this, h); else { const a = h.m | 0; h.m = a >= VELHAS.length ? CAMP.length : Math.max(CAMP.findIndex(m => m.id === VELHAS[a]), 0); } h.v = 4; },
    xinit(im) {
      const cone = (x, z) => [part(new THREE.ConeGeometry(0.17, 0.6, 14), '#e8641e', { p: [x, 0.33, z] }), part(Cyl(0.115, 0.14, 0.1, 14), '#f4efe4', { p: [x, 0.32, z] }), part(Box(0.42, 0.05, 0.42), '#23272c', { p: [x, 0.03, z] })], Q = [[-2, -2.7], [2, -2.7], [2, 2.9], [-2, 2.9]], X = this.misc;
      X.trcer = im(merge([...Q.flatMap(q => cone(...q)), ...Q.map((q, i) => { const r = Q[(i + 1) % 4]; return log([q[0], 0.52, q[1]], [r[0], 0.52, r[1]], 0.022, '#e0a21c'); })]), 6);
      X.trcad = im(merge([part(Box(0.62, 0.52, 0.22), '#d9a441', { p: [0, 0, 0] }), part(new THREE.TorusGeometry(0.2, 0.05, 10, 22, Math.PI), '#aeb8c4', { p: [0, 0.27, 0] }), part(Cyl(0.06, 0.06, 0.24, 12), '#1c1613', { p: [0, 0.03, 0], r: [1.5708, 0, 0] }), part(Box(0.05, 0.18, 0.24), '#1c1613', { p: [0, -0.07, 0] })]), 6);
      { const F = '#3f6b52', G = '#2c3a33'; X.trbom = im(merge([part(Box(1.5, 0.14, 1.1), '#8d877b', { p: [0, 0.07, 0] }), part(Cyl(0.13, 0.17, 1.15, 16), F, { p: [0, 0.7, 0] }), part(Cyl(0.18, 0.18, 0.1, 16), G, { p: [0, 1.28, 0] }), part(Sph(0.13, 14, 10), F, { p: [0, 1.36, 0] }), part(Cyl(0.055, 0.055, 0.4, 12), F, { p: [0, 1.02, -0.27], r: [1.5708, 0, 0] }), part(Cyl(0.055, 0.06, 0.16, 12), F, { p: [0, 0.95, -0.46] }), log([0, 1.4, 0.05], [0, 1.62, 0.3], 0.03, G), log([0, 1.62, 0.3], [0, 0.95, 0.78], 0.03, G), part(Cyl(0.24, 0.19, 0.34, 18), '#8a5a34', { p: [0, 0.31, -0.46] }), part(Cyl(0.215, 0.215, 0.02, 18), '#4fa9cf', { p: [0, 0.475, -0.46] })]), 2); }
      X.trcha = im(merge([part(Box(0.7, 0.3, 0.4), '#b8452a', { p: [0, 0.15, 0] }), part(Box(0.74, 0.05, 0.44), '#8a3320', { p: [0, 0.32, 0] }), glowPart(new THREE.TorusGeometry(0.11, 0.028, 8, 20), GLOW(2.6, 1.7, 0.3), { p: [0, 0.78, 0] }), glowPart(Box(0.05, 0.32, 0.05), GLOW(2.6, 1.7, 0.3), { p: [0, 0.53, 0] }), glowPart(Box(0.12, 0.045, 0.05), GLOW(2.6, 1.7, 0.3), { p: [0.07, 0.42, 0] })]), 6);
      xinit.call(this, im);
    },
    xreset() { const W = this.load; this.trv = null; this.trvO = {}; this.trvG = {}; this.trvT = 1; xreset.call(this); if (this.demo || this.x1) return; this.trv = {}; for (const k of KS) this.trv[k] = this.guest ? 0 : clamp((W && W.trv && W.trv[k]) | 0, 0, 2); },
    start(demo) { start.call(this, demo); if (this.hist && this.hist.v === 3 && !(this.load && this.load.hist)) this.hist.v = 4; if (!this.trv) return; for (const c of this.maqs || []) for (const k of KS) if (c.m === MAQ[k]) this.trv[k] = 2; }, // quem já tinha a máquina continua com ela
    keep() { keep.call(this); const w = save.world; if (this.demo || this.guest || this.x1 || this.tst || !w || !this.trv) return; w.trv = Object.assign({}, this.trv); store(); },

    // ---------- máquina trancada ----------
    trvCria(k) { const [x, z] = pos(TRV[k].m); if (this.cars.some(c => c.id === cid(k))) return; const c = { id: cid(k), m: MAQ[k], p: 0, x, z, y: this.g(x, z), yaw: 0.6, v: 0, gas: 100 }; this.cars.push(c); this.retro.guarda(c); this.retro.manda(c); },
    trvPoe(k, v, fora) {
      if (!this.trv || !TRV[k] || !(v > this.trv[k])) return; this.trv[k] = v; const T = TRV[k]; if (v === 2) { this.trvCria(k); Snd.play('partida'); toast(`${T.n}: destrancada`, 0, 'big'); } else { Snd.play('perfect'); toast(`Você tem a chave ${T.d}`, 0, 'good'); } if (rede() && !fora) this.RN.fx('Tv', k, v); this.keep();
    },
    fxY(q, t, n) { if (t !== 'Tv' || this.x1) return fxY ? fxY.call(this, q, t, n) : false; if (!this.trv) return true; if (n[0] === '*') { if (q.slot === 0 && this.guest) KS.forEach((k, i) => { const v = +String(n[1])[i] || 0; if (v > this.trv[k]) { this.trv[k] = v; if (v === 2) this.trvCria(k); } else if (v < this.trv[k] && rede()) this.RN.fx('Tv', k, this.trv[k]); }); } else if (KS.includes(n[0])) this.trvPoe(n[0], clamp(n[1] | 0, 1, 2), 1); return true; },
    trvPerto() {
      if (!vale() || mode !== 'zplay' || this.car || this.fly) return null; const p = this.p; for (const k of KS) { const v = this.trv[k], T = TRV[k]; if (v === 2) continue; if (!v && D2(p, pos(T.k)) < 4.6) return { k: 'trv', b: 'Pegar', t: `pegar a chave ${T.d}`, f: () => this.trvPoe(k, 1) };
        if (D2(p, pos(T.m)) < 5.4) return v ? { k: 'trv', b: 'Destrancar', t: `destrancar ${T.a}`, f: () => this.trvPoe(k, 2) } : { k: 'trv', b: 'Trancada', t: 'ver onde está a chave', f: () => { this.rsel = 'trv' + k; Snd.play('ui'); toast(`Trancada. A chave ${T.d} está a ${Math.round(D2(p, pos(T.k)))} m: siga a seta`, 0, 'bad'); } }; } return null;
    },
    fabrica1() { const r = this.resB(), ok = r && r.id === 'g_revolver' && !(r.ok && r.ok(this)); fabrica1.call(this); if (ok) this.jorF = (this.jorF | 0) + 1; },
    aguaP() { const a = aguaP.call(this); if (!vale()) return a; const b = bomba(), p = this.p; return a && D2(p, [a.x, a.z]) <= D2(p, [b.x, b.z]) ? a : b; },
    near() { const q = this.trvPerto(); if (q) return q; { const s = vale() && mode === 'zplay' && !this.car && !this.fly && this.passo && this.passo(), c = s && s.cx && perto(this.cxs, 2.8); if (c) return { k: 'cxpc', c, b: 'Abrir', t: 'abrir o caixote de peças' }; } if (vale() && mode === 'zplay' && !this.car && !this.fly && D2(this.p, pos(BOMBA)) < 2.4) return { k: 'poco', o: bomba(), b: 'Água', t: 'beber e encher o cantil' }; return near.call(this); },
    use(...a) { const n = this.trvPerto(); return n ? n.f() : use.apply(this, a); },
    comer(q) { const s = !q && !this.demo && this.passo && this.passo(); if (s && s.k === 'aula' && s.usa && (s.usa === 'agua' ? this.p.cant : this.p[s.usa]) > 0) q = s.usa; return comer.call(this, q); },
    robjs() { const L = robjs.call(this); if (vale() && !this.hsoh) for (const k of KS) { const v = this.trv[k], T = TRV[k]; if (v === 2) continue; const [x, z] = pos(v ? T.m : T.k), l = D2(this.p, [x, z]); L.push({ k: 'trv' + k, t: 'loc', x, z, n: v ? T.n : `Chave ${T.d}`, d: v ? `Destranque ${T.a}` : `Pegue a chave ${T.d}`, r: 3, l }); } return L; },
    miniI(P, bola, S) { miniI.call(this, P, bola, S); if (!vale() || this.naCamp() && this.hist.m < 6) return; const x = $('zmini') && $('zmini').getContext('2d'); if (!x) return; { const [a, b] = P(...pos(BOMBA)); if (a > 6 && b > 6 && a < S - 6 && b < S - 6) bola(a, b, 5, '#48b4ea', '#10243a'); } for (const k of KS) { if (this.trv[k] === 2) continue; const [a, b] = P(...pos(TRV[k].m)); if (a < 8 || b < 8 || a > S - 8 || b > S - 8) continue; bola(a, b, 7, '#e0a21c', '#22180c'); x.fillStyle = '#22180c'; x.fillRect(a - 3, b - 1, 6, 4); x.strokeStyle = '#22180c'; x.lineWidth = 1.4; x.beginPath(); x.arc(a, b - 1, 2, Math.PI, 0); x.stroke(); } },

    xstep(dt) {
      xstep.call(this, dt); if (!vale() || !(dt > 0)) return; const p = this.p;
      // encostou na chave, pegou: a pé ou dentro de qualquer veículo parado ou andando em cima dela
      if (mode === 'zplay' && p.hp > 0) for (const k of KS) if (!this.trv[k]) { const a = pos(TRV[k].k); if (D2(p, a) < (this.car ? 4.6 : 2.4) && Math.abs(p.y - this.g(a[0], a[1])) < 5) this.trvPoe(k, 1); }
      for (const k of KS) { if (this.trv[k] === 2) continue; const [x, z] = pos(TRV[k].m), l = D2(p, [x, z]); if (l < 2.3 && l > 0.01 && !this.car && !this.fly) { p.x = x + (p.x - x) / l * 2.3; p.z = z + (p.z - z) / l * 2.3; } }
      { const [x, z] = pos(BOMBA), l = D2(p, [x, z]); if (l < 0.85 && l > 0.01 && !this.car && !this.fly) { p.x = x + (p.x - x) / l * 0.85; p.z = z + (p.z - z) / l * 0.85; } }
      if (this.guest) return; if ((this.trvT -= dt) > 0) return; this.trvT = 0.5; const G = [p, ...(rede() ? this.alguem() : [])];
      for (const k of KS) { if (this.trv[k]) continue; const a = pos(TRV[k].k), l = Math.min(...G.map(q => D2(q, a))); if (l > 120) this.trvG[k] = 0; else if (l < 50 && !this.trvG[k]) { this.trvG[k] = 1; TRV[k].g.forEach((z, j) => { const b = j / TRV[k].g.length * 6.283, q = this.novoZ(z, a[0] + Math.sin(b) * 4.6, a[1] + Math.cos(b) * 4.6); q.rise = 0; q.dorm = 1; q.sus = 0; q.ro = Math.random() * 6; if (rede()) q.hp = q.mx = q.hp * (1 + 0.3 * this.rd.pl.size); }); } }
      if (rede() && (this.trvR = (this.trvR || 0) - 0.5) <= 0) { this.trvR = 4; this.RN.fx('Tv', '*', KS.map(k => this.trv[k]).join('')); }
    },
    xdraw(o, put, F) {
      xdraw.call(this, o, put, F); if (!vale()) return; const X = this.misc, p = this.p; { const [x, z] = pos(BOMBA); if (D2(p, [x, z]) < 110) { o.position.set(x, this.g(x, z) - 0.03, z); o.rotation.set(0, 0.7, 0, 'XYZ'); o.scale.setScalar(1.1); put(X.trbom, 'trbom'); } } for (const k of KS) { const v = this.trv[k]; if (v === 2) continue; const [x, z] = pos(TRV[k].m), l = D2(p, [x, z]), y = this.g(x, z); o.rotation.set(0, 0, 0, 'XYZ'); o.scale.setScalar(1);
        if (l < 170) { const c = this.trvO[k] || (this.trvO[k] = { id: 'trv' + k, m: MAQ[k], p: 0, x, z, yaw: 0.6, v: 0, y }); c.y = y; carroD(o, put, c); if (l < 90) { o.position.set(x, y + 0.02, z); o.rotation.set(0, 0.6, 0, 'XYZ'); o.scale.setScalar(k === 'cam' ? 1.45 : 1.15); put(X.trcer, 'trcer'); } o.position.set(x, y + 4.3 + Math.sin(time * 2) * 0.08, z); o.rotation.set(0, time * 0.9, 0, 'XYZ'); o.scale.setScalar(1.3); put(X.trcad, 'trcad'); }
        if (!v) { const [a, b] = pos(TRV[k].k); if (D2(p, [a, b]) < 130) { o.position.set(a, this.g(a, b), b); o.rotation.set(0, 0.4, 0, 'XYZ'); o.scale.setScalar(1.25); put(X.trcha, 'trcha'); } } } o.scale.setScalar(1); o.rotation.set(0, 0, 0, 'XYZ');
    },
  });

  // na bancada, a cópia de uma máquina só sai depois de liberar a primeira
  for (const [k, id] of [['esc', 'esc'], ['tra', 'm_tra'], ['pac', 'm_pac'], ['cam', 'm_cam'], ['rol', 'm_rol'], ['gui', 'm_gui']]) { const r = RECEITAS.find(r => r.id === id); if (!r) continue; const ok = r.ok; r.ok = Z => vale() && Z.trv[k] < 2 ? `Primeiro destranque ${TRV[k].a} que está no mapa` : ok ? ok(Z) : ''; }
}
