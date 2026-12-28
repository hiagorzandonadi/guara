// Conexão do online fora do Claude: um aparelho fala direto com o outro (WebRTC).
// O servidor público do PeerJS só apresenta os dois; depois disso o jogo não passa por ele.
// Quem abre a sala é o centro: recebe o estado de cada um e repassa aos outros.
window.CONEXAO = (() => {
  if (!/(^|\.)github\.io$|^localhost$/.test(location.hostname) || !window.RTCPeerConnection) return null;
  const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] };
  const sorte = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => (b % 36).toString(36)).join(''), falha = t => Object.assign(Error(t), { fala: t });
  const SUMIU = 15000, MAXB = 6000, LOTA = 8;

  // linha com o servidor que apresenta os aparelhos
  const linha = (id, tk, recebe, caiu) => new Promise((ok, no) => {
    const w = new WebSocket('wss://0.peerjs.com/peerjs?key=peerjs&id=' + id + '&token=' + tk + '&version=1.5.4'); let aberta = false, bate = 0;
    const T = setTimeout(() => { w.close(); no(falha('O servidor de salas não respondeu. Tente de novo.')); }, 9000);
    w.onmessage = e => { let d; try { d = JSON.parse(e.data); } catch (_) { return; } if (d.type === 'OPEN') { aberta = true; clearTimeout(T); bate = setInterval(() => { if (w.readyState === 1) w.send('{"type":"HEARTBEAT"}'); }, 5000); ok({ manda: (type, dst, payload) => { if (w.readyState === 1) w.send(JSON.stringify({ type, dst, payload })); }, fecha: () => { caiu = null; w.close(); } }); } else if (aberta) recebe(d); else if (d.type === 'ID-TAKEN' || d.type === 'ERROR') { clearTimeout(T); w.close(); no(Object.assign(falha('O servidor de salas recusou. Tente de novo.'), { tomado: d.type === 'ID-TAKEN' })); } };
    w.onclose = () => { clearInterval(bate); clearTimeout(T); if (!aberta) no(falha('Sem conexão com o servidor de salas.')); else if (caiu) caiu(); };
  });

  const sala = async (nomeS, dono) => {
    const eu = dono ? nomeS + '-d' : nomeS + '-' + sorte(8), tk = sorte(12), P = new Map(), C = new Map(), so = dono === 2; let meu = {}, seq = 1, vivo = true, som = !/^guarag-(am|nm)-/.test(nomeS), fs = [], ra = null, S = null, rel = 0;
    P.set(eu, { peer: eu, sameTab: true, kind: 'viewer', presence: meu });
    const avisa = () => { for (const f of fs) f({ peers: [...P.values()] }); };
    const envia = (c, s) => { if (c.dc && c.dc.readyState === 'open' && c.dc.bufferedAmount < 60000) try { c.dc.send(s); } catch (_) {} };
    const todos = (s, menos) => { for (const c of C.values()) if (c !== menos) envia(c, s); };
    const tira = p => { if (p !== eu && P.delete(p)) { if (dono && !so) todos(JSON.stringify({ p, tchau: 1 })); avisa(); } };
    const larga = c => { if (C.get(c.id) !== c) return; C.delete(c.id); fechaP(c); try { c.pc.close(); } catch (_) {} if (dono) tira(c.id); else { for (const p of [...P.keys()]) if (p !== eu) P.delete(p); avisa(); } };
    const guarda = (p, d) => { const v = P.get(p); if (typeof d.s !== 'number' || !d.d || typeof d.d !== 'object' || Array.isArray(d.d) || v && d.s < v.s) return false; P.set(p, { peer: p, sameTab: false, kind: 'viewer', presence: d.d, s: d.s }); avisa(); return true; };
    const chega = (c, t) => {
      if (typeof t !== 'string' || t.length > MAXB) return; let d; try { d = JSON.parse(t); } catch (_) { return; } if (!d || typeof d !== 'object') return; c.t = performance.now();
      if (Array.isArray(d.r)) { if (t.length > 500) return; const p = dono ? c.id : d.p; if (typeof p !== 'string' || p === eu || !P.has(p)) return; if (dono && !so) todos(JSON.stringify({ p, r: d.r }), c); if (ra) ra(p, d.r); return; } // só a posição: pequena e muitas vezes por segundo
      // para quem abriu, o nome do aparelho é sempre o da linha, nunca o que veio escrito
      if (dono) { if (d.tchau) return larga(c); if (guarda(c.id, d) && !so) todos(JSON.stringify({ p: c.id, s: d.s, d: d.d }), c); } else if (typeof d.p === 'string' && d.p !== eu) { if (d.tchau) { if (d.p === nomeS + '-d') larga(c); else tira(d.p); } else guarda(d.p, d); }
    };
    // no programa de PC, quem abre a sala pede ao roteador para deixar o amigo entrar. A porta é a mesma que a conexão já usa
    const PC = dono && som && window.GUARAPC && GUARAPC.porta; if (PC) GUARAPC.porta('prepara').catch(() => {});
    const fechaP = c => { if (PC && c.porta) { GUARAPC.porta('fecha', c.porta).catch(() => {}); c.porta = 0; } };
    const abreP = (c, e) => {
      if (!PC || e.protocol !== 'udp' || !/^\d+(\.\d+){3}$|\.local$/.test(e.address || '')) return; if (e.type === 'host') { (c.hp = c.hp || []).push(e.port); return; } if (e.type !== 'srflx' || c.porta) return;
      const p = c.porta = e.relatedPort > 1023 ? e.relatedPort : (c.hp || []).includes(e.port) ? e.port : (c.hp || [])[0]; if (!p) return;
      GUARAPC.porta('abre', p).then(ok => { if (!ok || !vivo || C.get(c.id) !== c || !S || p === e.port) return; const x = e.toJSON(), w = x.candidate.split(' '); w[0] += '1'; w[5] = String(p); x.candidate = w.join(' '); S.manda('CANDIDATE', c.id, { candidate: x, type: 'data', connectionId: c.n }); }).catch(() => {});
    };
    const eco = () => JSON.stringify({ p: eu, s: seq, d: meu });
    const nova = id => {
      const pc = new RTCPeerConnection(ICE), c = { id, pc, n: 'dc_' + sorte(10), dc: null, fila: [], t: performance.now() }; C.set(id, c); pc.onicecandidate = e => { if (e.candidate && e.candidate.candidate) abreP(c, e.candidate); if (e.candidate && e.candidate.candidate && S) S.manda('CANDIDATE', id, { candidate: e.candidate.toJSON(), type: 'data', connectionId: c.n }); };
      pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' || pc.connectionState === 'closed') larga(c); }; c.liga = dc => { c.dc = dc; dc.onmessage = e => chega(c, e.data); dc.onclose = () => larga(c); const ab = () => { c.t = performance.now(); envia(c, eco()); if (dono && !so) for (const q of P.values()) if (q.peer !== eu && q.peer !== id) envia(c, JSON.stringify({ p: q.peer, s: q.s, d: q.presence })); if (c.pronto) c.pronto(); }; if (dc.readyState === 'open') ab(); else dc.onopen = ab; }; return c;
    };
    const gelo = async (c, x) => { if (!c.pc.remoteDescription) c.fila.push(x); else try { await c.pc.addIceCandidate(x); } catch (_) {} }, solta = c => { for (const x of c.fila.splice(0)) gelo(c, x); };
    let naoAchei = null;
    const recebe = async d => {
      const o = d.payload || {}, c = C.get(d.src);
      try {
        if (d.type === 'OFFER' && c && dono && c.n === o.connectionId && c.pc.localDescription) S.manda('ANSWER', d.src, { sdp: c.pc.localDescription.toJSON(), type: 'data', connectionId: c.n }); // a resposta se perdeu no caminho: manda de novo
        else if (d.type === 'OFFER' && dono && !c && o.sdp && C.size < LOTA && String(d.src).startsWith(nomeS + '-')) { const n = nova(d.src); if (/^dc_\w{4,40}$/.test(o.connectionId)) n.n = o.connectionId; n.pc.ondatachannel = e => n.liga(e.channel); await n.pc.setRemoteDescription(o.sdp); if (som) for (const t of n.pc.getTransceivers().slice(0, 3)) t.direction = 'sendrecv'; solta(n); await n.pc.setLocalDescription(await n.pc.createAnswer()); S.manda('ANSWER', d.src, { sdp: n.pc.localDescription.toJSON(), type: 'data', connectionId: n.n }); }
        else if (d.type === 'ANSWER' && c && !dono && o.sdp) { await c.pc.setRemoteDescription(o.sdp); solta(c); } else if (d.type === 'CANDIDATE' && c && o.candidate) gelo(c, o.candidate); else if (d.type === 'EXPIRE' && naoAchei) naoAchei();
      } catch (_) { if (c) larga(c); }
    };
    // a linha de quem abriu precisa ficar viva para gente nova entrar no meio
    const volta = async () => { S = null; while (vivo && dono && !S) { await new Promise(r => setTimeout(r, 3000)); if (!vivo) return; try { const n = await linha(eu, tk, recebe, volta); if (!vivo) return n.fecha(); S = n; } catch (_) {} } };
    S = await linha(eu, tk, recebe, dono ? volta : null);
    if (!dono) {
      const c = nova(nomeS + '-d'); if (som) try { for (let i = 0; i < 3; i++) c.pc.addTransceiver('audio', { direction: 'sendrecv' }); } catch (_) {} c.liga(c.pc.createDataChannel('g', { ordered: false, maxRetransmits: 0 }));
      try { await new Promise(async (ok, no) => { c.pronto = ok; naoAchei = () => no(falha('Não achei essa sala. Confira o código e a senha, e se a pessoa está com a sala aberta.')); setTimeout(() => { if (!c.pc.remoteDescription) naoAchei && naoAchei(); }, 9500); setTimeout(() => no(falha('Achei o servidor, mas a internet de vocês não deixou os dois se ligarem. Troquem quem abre a sala, ou tente outra internet.')), 26000); try { await c.pc.setLocalDescription(await c.pc.createOffer()); const chama = () => { if (S && !c.pc.remoteDescription) S.manda('OFFER', c.id, { sdp: c.pc.localDescription.toJSON(), type: 'data', connectionId: c.n, label: c.n, reliable: false, serialization: 'binary' }); }; chama(); for (const t of [1800, 4200, 7000]) setTimeout(chama, t); } catch (e) { no(e); } }); } catch (e) { vivo = false; S.fecha(); c.pc.close(); throw e; }
      naoAchei = null; const v = S; setTimeout(() => { v.fecha(); if (S === v) S = null; }, 4000);
    }
    // mensagem perdida não é repetida pela rede: o estado inteiro vai de novo de tempo em tempo
    rel = setInterval(() => { const t = performance.now(); todos(eco()); if (dono && !so) for (const q of P.values()) if (q.peer !== eu) { const c = C.get(q.peer); todos(JSON.stringify({ p: q.peer, s: q.s, d: q.presence }), c); } for (const c of [...C.values()]) if (t - c.t > SUMIU) larga(c); }, 700);
    const tchau = () => { if (!vivo) return; vivo = false; clearInterval(rel); removeEventListener('pagehide', tchau); for (let i = 0; i < 3; i++) todos(JSON.stringify({ p: eu, tchau: 1 })); const s = S; S = null; setTimeout(() => { for (const c of C.values()) { fechaP(c); c.pc.close(); } C.clear(); if (s) s.fecha(); }, 250); };
    addEventListener('pagehide', tchau);
    return { connected: () => vivo, peers: () => [...P.values()], onPeers: f => { fs.push(f); return () => { fs = fs.filter(q => q !== f); }; }, onConnection: f => { setTimeout(() => f(true), 0); return () => {}; }, leave: async () => tchau(), voz: () => [...C.values()].filter(c => c.pc.connectionState === 'connected').map(c => ({ id: c.id, t: c.pc.getTransceivers() })), rapido: a => { if (vivo) todos(JSON.stringify({ p: eu, r: a })); }, onRapido: f => { ra = f; },
      presence: async p => { if (!vivo) throw Error('fechada'); const n = { ...meu, ...p }; for (const k in n) if (n[k] === null) delete n[k]; meu = n; seq++; P.set(eu, { ...P.get(eu), presence: meu }); todos(eco()); } };
  };

  return { fora: true, use: async n => { if (n !== 'room') return null; const s = await linha('guara-' + sorte(12), sorte(12), () => {}, null); s.fecha(); return { connected: () => navigator.onLine !== false, peers: () => [], onPeers: () => () => {}, onConnection: f => { setTimeout(() => f(true), 0); return () => {}; }, presence: async () => {}, join: (nm, dono) => sala('guara' + nm, dono) }; } };
})();
