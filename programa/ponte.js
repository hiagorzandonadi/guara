const { contextBridge, ipcRenderer } = require('electron');
const v = (process.argv.find(a => a.startsWith('--guara-versao=')) || '=1').split('=')[1];
contextBridge.exposeInMainWorld('GUARAPC', { versao: +v, tela: t => ipcRenderer.invoke('tela', String(t)), sair: () => ipcRenderer.send('sair'), atualiza: () => ipcRenderer.send('atualiza'), confere: () => ipcRenderer.invoke('confere'), baixa: () => ipcRenderer.invoke('baixa'), instala: () => ipcRenderer.invoke('instala'), progresso: f => ipcRenderer.on('progresso', (e, p) => f(+p)) });
