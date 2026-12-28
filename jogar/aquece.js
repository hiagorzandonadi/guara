// Abertura sem travar: manda os programas da placa de vídeo de uma vez, sem esperar, e depois confere um por um enquanto a porcentagem anda.
const PLACA = (() => {
  const SINAL = {}, fila = []; let depois = null;
  // cria e manda ligar os programas da cena, mas não pergunta nada à placa (a pergunta é que trava)
  const seco = (r, sc, cam) => {
    const gl = r.getContext(), d = r.debug, chk = d.checkShaderErrors, liga = gl.linkProgram, perg = gl.getProgramParameter; d.checkShaderErrors = false;
    gl.linkProgram = p => { fila.push(p); liga.call(gl, p); }; gl.getProgramParameter = (p, q) => { if (q === gl.ACTIVE_UNIFORMS || q === gl.ACTIVE_ATTRIBUTES) throw SINAL; return perg.call(gl, p, q); };
    sc.traverse = f => THREE.Object3D.prototype.traverse.call(sc, o => { try { f(o); } catch (e) { if (e !== SINAL) throw e; } });
    try { r.compile(sc, cam); } finally { delete gl.linkProgram; delete gl.getProgramParameter; delete sc.traverse; d.checkShaderErrors = chk; } gl.flush();
  };
  const espera = async (r, passo) => {
    const gl = r.getContext(), par = gl.getExtension('KHR_parallel_shader_compile'), L = fila.splice(0), n = L.length || 1, t0 = performance.now(); let k = 0, ult = t0;
    while (k < L.length && !gl.isContextLost()) {
      if (par && performance.now() - t0 < 60000) { const ok = L.filter(p => gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)).length; if (passo) passo(ok / n); if (ok === L.length) break; await new Promise(f => setTimeout(f, 24)); }
      else { gl.getProgramParameter(L[k++], gl.LINK_STATUS); if (passo) passo(k / n); if (performance.now() - ult > 30) { await CARGA.quadro(); ult = performance.now(); } }
    } if (passo) passo(1); return L.length;
  };
  // peças pesadas, uma de cada vez, para a porcentagem andar
  const tarefas = () => [() => MAOS.punho(0), () => MAOS.punho(1), () => MAOS.apoio(), () => MAOS.braco(0), () => MAOS.braco(1), ...CORPO.adianta(matchMedia('(pointer:coarse)').matches || GR.n < 2), ...GUNS.map(w => () => { const f = GM[w.id], g = f.call(GM); GM[w.id] = () => { GM[w.id] = f; return g; }; })];
  return { seco, espera, tarefas, abrindo: true, guarda(f) { depois = f; }, fecha() { this.abrindo = false; const f = depois; depois = null; if (f) f(); } };
})();
// ícone que só se desenha na hora de aparecer; no menu, o resto vai saindo aos poucos
const PREGUICA = { L: [], ja: o => !o ? '' : typeof o === 'string' ? o : o.feito ? String(o) : '', poe(f) { let v; const o = { toString() { if (v === undefined) { v = f(); f = null; } return v; }, get feito() { return v !== undefined; } }; this.L.push(o); return o; }, anda() { const q = this; setTimeout(function vai() { if (!q.L.length) return; if (mode === 'menu') String(q.L.shift()); setTimeout(vai, mode === 'menu' ? 130 : 1500); }, 2500); } };
