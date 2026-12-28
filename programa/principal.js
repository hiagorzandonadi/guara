// Guará no PC: janela própria em tela cheia, com a placa de vídeo mais forte e sem as travas do navegador.
const { app, BrowserWindow, protocol, shell, ipcMain, Menu, session, net } = require('electron'), fs = require('fs'), path = require('path'), cripto = require('crypto'), { spawn } = require('child_process');
const RAIZ = path.join(__dirname, 'jogo'), VERSAO = require('./package.json').build_n || 1, PAG = 'https://hiagorzandonadi.github.io/guara/', EXE = 'https://github.com/hiagorzandonadi/guara/releases/latest/download/Guara-Instalar.exe';
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.json': 'application/json' };
app.setName('Guará'); app.setPath('userData', path.join(app.getPath('appData'), 'Guara')); if (process.env.GUARA_TESTE) app.setPath('userData', process.env.GUARA_TESTE);
if (!app.requestSingleInstanceLock()) app.quit();
for (const [k, v] of [['force_high_performance_gpu'], ['ignore-gpu-blocklist'], ['enable-gpu-rasterization'], ['enable-zero-copy'], ['disable-renderer-backgrounding'], ['disable-background-timer-throttling'], ['disable-backgrounding-occluded-windows'], ['autoplay-policy', 'no-user-gesture-required'], ['disable-pinch'], ['js-flags', '--max-semi-space-size=64']]) v ? app.commandLine.appendSwitch(k, v) : app.commandLine.appendSwitch(k);
protocol.registerSchemesAsPrivileged([{ scheme: 'guara', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);
let win = null; const TELAF = () => path.join(app.getPath('userData'), 'tela.json'), leTela = () => { try { const t = JSON.parse(fs.readFileSync(TELAF(), 'utf8')).t; return ['cheia', 'max', 'janela'].includes(t) ? t : 'cheia'; } catch (e) { return 'cheia'; } };
const qual = () => win.isFullScreen() ? 'cheia' : win.isMaximized() ? 'max' : 'janela', poeTela = t => { if (t === 'cheia') win.setFullScreen(true); else { win.setFullScreen(false); if (t === 'max') win.maximize(); else { win.unmaximize(); win.setSize(1280, 720); win.center(); } } };
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  protocol.handle('guara', async q => { const u = new URL(q.url), f = path.normalize(path.join(RAIZ, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname))); if (u.hostname !== 'localhost' || !f.startsWith(RAIZ + path.sep)) return new Response('', { status: 404 }); try { return new Response(await fs.promises.readFile(f), { headers: { 'Content-Type': TIPO[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' } }); } catch (e) { return new Response('', { status: 404 }); } });
  const PODE = new Set(['pointerLock', 'fullscreen', 'keyboardLock', 'clipboard-sanitized-write']); const mic = (p, d) => p === 'media' && !!d && (d.mediaTypes ? d.mediaTypes.length > 0 && d.mediaTypes.every(t => t === 'audio') : d.mediaType === 'audio'); session.defaultSession.setPermissionRequestHandler((w, p, ok, d) => ok(PODE.has(p) || mic(p, d))); session.defaultSession.setPermissionCheckHandler((w, p, o, d) => PODE.has(p) || mic(p, d));
  win = new BrowserWindow({ ...(process.env.GUARA_TESTE ? { x: -4000, y: 0 } : {}), width: 1280, height: 720, minWidth: 900, minHeight: 540, fullscreen: !process.env.GUARA_TESTE && leTela() === 'cheia', show: false, title: 'Guará', backgroundColor: '#120f16', icon: path.join(RAIZ, 'icone.png'), webPreferences: { preload: path.join(__dirname, 'ponte.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false, spellcheck: false, additionalArguments: ['--guara-versao=' + VERSAO] } });
  win.once('ready-to-show', () => { if (!process.env.GUARA_TESTE && leTela() === 'max') win.maximize(); process.env.GUARA_TESTE ? win.showInactive() : win.show(); }); win.on('page-title-updated', e => e.preventDefault());
  win.webContents.on('will-prevent-unload', e => e.preventDefault()); // o mundo já é salvo ao fechar
  win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('guara://localhost/')) e.preventDefault(); }); win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith(PAG)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('before-input-event', (e, i) => { if (i.type !== 'keyDown') return; if (i.key === 'F11' || i.alt && i.key === 'Enter') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.webContents.on('render-process-gone', () => win.reload()); win.loadURL('guara://localhost/index.html');
});
ipcMain.handle('tela', (e, t) => { if (!win) return ''; if (['cheia', 'max', 'janela'].includes(t)) { poeTela(t); try { fs.writeFileSync(TELAF(), JSON.stringify({ t })); } catch (x) {} return t; } return qual(); }); ipcMain.on('sair', () => win && win.close());
// Atualização: lê versao.json { n, tam, sha, novo }, baixa o instalador, confere o sha256 e só então instala e reabre.
{
  const T = process.env.GUARA_TESTE && process.env.GUARA_FONTE || '', URLV = (T || PAG) + 'versao.json', URLE = T ? T + 'Guara-Instalar.exe' : EXE, DIR = () => path.join(app.getPath('userData'), 'atualiza'); let nova = null, indo = null, pronto = '';
  const limpa = () => fs.promises.rm(DIR(), { recursive: true, force: true }).catch(() => {}); app.whenReady().then(limpa);
  ipcMain.handle('confere', async () => {
    try { const r = await net.fetch(URLV + '?' + Date.now(), { cache: 'no-store' }); if (!r.ok) return null; const v = await r.json(), n = Math.floor(+v.n); if (!(n > VERSAO)) return null; const ok = /^[0-9a-f]{64}$/.test(v.sha) && v.tam > 1e3 && v.tam < 5e8; if (!indo && !pronto) nova = ok ? { n, tam: +v.tam, sha: v.sha } : null; return { n, auto: ok, novo: Array.isArray(v.novo) ? v.novo.slice(0, 3).map(t => String(t).slice(0, 90)) : [] }; } catch (e) { return null; }
  });
  const baixa = async () => {
    const V = nova; if (!V) return 'erro'; const f = path.join(DIR(), 'Guara-Instalar.exe'), A = new AbortController(); let fd = null, vig = null; const viva = () => { clearTimeout(vig); vig = setTimeout(() => A.abort(), 40000); };
    try {
      await limpa(); await fs.promises.mkdir(DIR(), { recursive: true }); viva(); const r = await net.fetch(URLE, { cache: 'no-store', signal: A.signal }); if (!r.ok || !r.body) return 'rede';
      fd = await fs.promises.open(f + '.part', 'w'); const h = cripto.createHash('sha256'), l = r.body.getReader(); let n = 0, u = -1;
      for (;;) { const { done, value } = await l.read(); if (done) break; viva(); n += value.length; if (n > V.tam) { A.abort(); return 'arquivo'; } h.update(value); await fd.writeFile(value); const p = Math.floor(n / V.tam * 100); if (p !== u) { u = p; if (win && !win.isDestroyed()) win.webContents.send('progresso', p); } }
      await fd.close(); fd = null; if (n !== V.tam || h.digest('hex') !== V.sha) return 'arquivo'; await fs.promises.rename(f + '.part', f); pronto = f; return 'ok';
    } catch (e) { return e && e.code === 'ENOSPC' ? 'disco' : 'rede'; } finally { clearTimeout(vig); if (fd) await fd.close().catch(() => {}); if (!pronto) limpa(); }
  };
  ipcMain.handle('baixa', () => pronto ? 'ok' : indo || (indo = baixa().finally(() => { indo = null; })));
  ipcMain.handle('instala', () => new Promise(ok => { if (!pronto) return ok('erro'); const c = spawn(pronto, ['--updated', '/S', '--force-run'], { detached: true, stdio: 'ignore' }); c.once('error', () => ok('erro')); c.once('spawn', () => { c.unref(); ok('ok'); setTimeout(() => { if (win) win.close(); setTimeout(() => app.quit(), 1500); }, 300); }); }));
  ipcMain.on('atualiza', () => shell.openExternal(EXE));
}
// Porta da sala no roteador: abre só para quem abriu a sala no online e fecha quando ela acaba
{
  const PO = require('./porta.js')(() => path.join(app.getPath('userData'), 'portas.json')); let saiu = 0; app.whenReady().then(() => setTimeout(() => PO.varre().catch(() => {}), 4000));
  ipcMain.handle('porta', (e, a, p) => a === 'prepara' ? PO.prepara() : a === 'abre' ? PO.abre(p) : a === 'fecha' ? PO.fecha(p).then(() => true, () => false) : false);
  app.on('will-quit', e => { if (saiu || !PO.abertas().length) return; e.preventDefault(); saiu = 1; Promise.race([PO.fechaTudo(), new Promise(r => setTimeout(r, 3000))]).finally(() => app.quit()); });
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } }); app.on('window-all-closed', () => app.quit());