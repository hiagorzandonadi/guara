// Porta da sala: pede ao roteador da casa (UPnP) para deixar entrar a conexão de quem vem jogar.
// Só portas que o jogo abriu, só para este PC, com prazo de uma hora. Fecha com a sala, ao sair, e na próxima vez se o PC cair.
const dgram = require('dgram'), http = require('http'), fs = require('fs');
module.exports = arquivo => {
  const NOME = 'Guara sala', PRAZO = 3600, ab = new Map(); let rot = null, indo = null, fechando = null;
  const casa = ip => /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)\d{1,3}\.\d{1,3}(\.\d{1,3})?$/.test(ip);
  const pede = (u, corpo, acao) => new Promise((ok, no) => {
    const r = http.request(u, { method: corpo ? 'POST' : 'GET', timeout: 4000, agent: false, headers: corpo ? { 'Content-Type': 'text/xml; charset="utf-8"', SOAPAction: `"${acao}"`, 'Content-Length': Buffer.byteLength(corpo) } : {} }, s => { let t = ''; s.setEncoding('utf8'); s.on('data', d => { t += d; if (t.length > 2e5) r.destroy(Error('grande')); }); s.on('end', () => ok({ c: s.statusCode, t })); s.on('error', no); });
    r.on('timeout', () => r.destroy(Error('tempo'))); r.on('error', no); r.end(corpo || undefined);
  });
  const acha = () => new Promise(ok => {
    const s = dgram.createSocket('udp4'), T = ['urn:schemas-upnp-org:device:InternetGatewayDevice:1', 'urn:schemas-upnp-org:service:WANIPConnection:1', 'urn:schemas-upnp-org:device:InternetGatewayDevice:2']; let fim = 0; const vistos = new Set(), acaba = v => { if (fim) return; fim = 1; try { s.close(); } catch (e) { } ok(v); };
    s.on('error', () => acaba(null)); s.on('message', async (m, de) => {
      const l = (/^location:\s*(\S+)/im.exec(m.toString('latin1')) || [])[1]; let u; try { u = new URL(l); } catch (e) { return; } if (u.protocol !== 'http:' || u.hostname !== de.address || !casa(de.address) || vistos.has(l)) return; vistos.add(l); // só o próprio roteador, dentro de casa
      try { const x = await pede(u); for (const b of x.t.match(/<service>[\s\S]*?<\/service>/g) || []) { const t = (/<serviceType>\s*(urn:schemas-upnp-org:service:WAN(?:IP|PPP)Connection:\d)\s*</.exec(b) || [])[1], c = (/<controlURL>\s*([^<\s]+)/.exec(b) || [])[1]; if (!t || !c) continue; const cu = new URL(c, u); if (cu.hostname !== u.hostname) continue; const eu = await new Promise(r => { const q = dgram.createSocket('udp4'); q.on('error', () => r('')); q.connect(9, u.hostname, () => { const a = q.address().address; q.close(); r(a); }); }); if (casa(eu)) return acaba({ t, cu, eu }); } } catch (e) { }
    });
    const manda = () => { if (!fim) for (const t of T) s.send(`M-SEARCH * HTTP/1.1\r\nHOST: 239.255.255.250:1900\r\nMAN: "ssdp:discover"\r\nMX: 1\r\nST: ${t}\r\n\r\n`, 1900, '239.255.255.250', () => { }); }; s.bind(0, () => { manda(); setTimeout(manda, 700); }); setTimeout(() => acaba(null), 4500);
  });
  const chama = async (R, a, C) => { const x = await pede(R.cu, `<?xml version="1.0"?><s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/" s:encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"><s:Body><u:${a} xmlns:u="${R.t}">${Object.entries(C).map(([k, v]) => `<${k}>${v}</${k}>`).join('')}</u:${a}></s:Body></s:Envelope>`, R.t + '#' + a); return x.c === 200 ? 0 : +(/<errorCode>\s*(\d+)/.exec(x.t) || [])[1] || x.c; };
  const pega = () => rot ? Promise.resolve(rot) : indo || (indo = acha().then(r => { rot = r; indo = null; return r; }));
  const anota = () => { try { ab.size ? fs.writeFileSync(arquivo(), JSON.stringify([...ab.keys()])) : fs.rmSync(arquivo(), { force: true }); } catch (e) { } };
  const poe = (R, p, prazo) => chama(R, 'AddPortMapping', { NewRemoteHost: '', NewExternalPort: p, NewProtocol: 'UDP', NewInternalPort: p, NewInternalClient: R.eu, NewEnabled: 1, NewPortMappingDescription: NOME, NewLeaseDuration: prazo });
  const tira = (R, p) => chama(R, 'DeletePortMapping', { NewRemoteHost: '', NewExternalPort: p, NewProtocol: 'UDP' }).catch(() => 1);
  const boa = p => Number.isInteger(p) && p > 1023 && p < 65536;
  const abre = async p => {
    if (!boa(p) || fechando) return false; if (ab.has(p)) return ab.get(p).ok; if (ab.size >= 12) return false; const v = { t: null, fora: 0 }; ab.set(p, v);
    v.ok = (async () => { const R = await pega(); if (!R || v.fora) return false; let e = await poe(R, p, PRAZO), lz = PRAZO; if (e === 725) { lz = 0; e = await poe(R, p, 0); } if (e) return false; v.R = R; if (v.fora) { await tira(R, p); return false; } anota(); if (lz) { v.t = setInterval(() => poe(R, p, lz).catch(() => { }), PRAZO * 500); v.t.unref(); } return true; })().catch(() => false).then(r => { if (!r && ab.get(p) === v) { ab.delete(p); rot = null; } return r; }); return v.ok;
  };
  const fecha = async p => { const v = ab.get(p); if (!v) return; v.fora = 1; clearInterval(v.t); ab.delete(p); if (v.R) await tira(v.R, p); anota(); };
  const fechaTudo = () => fechando || (fechando = Promise.all([...ab.keys()].map(fecha)));
  // sobrou porta de uma queda: fecha, mas só se ainda for deste PC e do jogo
  const varre = async () => { let L; try { L = JSON.parse(fs.readFileSync(arquivo(), 'utf8')); } catch (e) { return; } if (!Array.isArray(L)) return; const R = await pega(); if (!R) return; for (const p of L.filter(boa).slice(0, 20)) { if (ab.has(p)) continue; try { const x = await pede(R.cu, `<?xml version="1.0"?><s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/" s:encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"><s:Body><u:GetSpecificPortMappingEntry xmlns:u="${R.t}"><NewRemoteHost></NewRemoteHost><NewExternalPort>${p}</NewExternalPort><NewProtocol>UDP</NewProtocol></u:GetSpecificPortMappingEntry></s:Body></s:Envelope>`, R.t + '#GetSpecificPortMappingEntry'); if (x.t.includes(NOME) && x.t.includes('>' + R.eu + '<')) await tira(R, p); } catch (e) { } } anota(); };
  return { prepara: () => pega().then(r => !!r).catch(() => false), abre, fecha, fechaTudo, varre, abertas: () => [...ab.keys()] };
};
