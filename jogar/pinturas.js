// Pacotes de pintura das armas: doze pinturas em quatro pacotes, compradas com penas e escolhidas por arma.
const PINT = {
  1: ['Mata fechada', '#3d4a2a', '#6e7a45', '#1f2618'], 2: ['Onça', '#c98a3c', '#7a4a1e', '#1a120c'], 3: ['Jacaré', '#4f7a3a', '#9ab552', '#152012'],
  4: ['Areia digital', '#c9b083', '#94794f', '#5c4a33'], 5: ['Dunas', '#d98a3a', '#f0c479', '#7a3218'], 6: ['Asa de guará', '#e2301c', '#ff7a4a', '#1c0f12'],
  7: ['Ouro velho', '#c8922a', '#f2cf6a', '#6a4510'], 8: ['Cromo', '#b9c2cc', '#eef3f8', '#8a939d'], 9: ['Mármore negro', '#101114', '#26282e', '#e0b250'],
  10: ['Grade neon', '#0c0f1c', '#18d8ff', '#ff2bb0'], 11: ['Galáxia', '#0b0820', '#6a35d8', '#ff5aa8'], 12: ['Lava', '#1a1311', '#d8260a', '#ffb52e'],
};
const PACS = [['Selva', 0, [1, 2, 3]], ['Sertão', 120, [4, 5, 6]], ['Luxo', 300, [7, 8, 9]], ['Neon', 500, [10, 11, 12]]];
{
  const xinit = Z.xinit, xbind = Z.xbind; let arma = 'fuzil', fila = 0;
  const cor = s => { const c = C3(s); return [c.x, c.y, c.z]; }, por = k => { AU.uSk.value = k || 0; if (k) { const [, a, b, c] = PINT[k]; AU.uSa.value.set(...cor(a)); AU.uSb.value.set(...cor(b)); AU.uSc.value.set(...cor(c)); } };
  const tem = k => { const P = PACS.find(p => p[2].includes(k)); return P && (!P[1] || (save.pacs || []).includes(P[0])); };
  Object.assign(Z, {
    // chamada a cada quadro: liga a pintura da arma que está na mão
    pinta(id) { const k = this.demo ? 0 : save.skin && save.skin[id]; por(k && tem(k) ? k : 0); },
    foto(id, k, w, h, g) { por(k); const s = FOTO.tirar([this.cheia[id]], w, h, g); por(0); return s; },
    ateli() {
      const S = save.skin || (save.skin = {}), use = S[arma] || 0; $('zskp').textContent = fmt(save.feathers) + ' penas'; $('zskg').innerHTML = Object.keys(ARMA).map(id => `<button data-g="${id}" class="${id === arma ? 'use' : ''}" aria-label="${gunBy(id).n}"><img alt="" src="${ICON[id]}"></button>`).join(''); $('zskn').textContent = gunBy(arma).n + (use ? ', ' + PINT[use][0] : ''); $('zskv').src = this.foto(arma, use, 420, 150, 0.5);
      $('zskl').innerHTML = `<button data-k="0" class="${use ? '' : 'use'} orig"><strong>Original</strong></button>` + PACS.map(([n, p, L]) => { const ok = !p || (save.pacs || []).includes(n); return `<div class="pac"><h3>Pacote ${n}${ok ? '' : `<button data-p="${n}" ${save.feathers < p ? 'aria-disabled="true"' : ''}>${save.feathers < p ? 'Faltam ' + fmt(p - save.feathers) + ' penas' : 'Abrir por ' + fmt(p) + ' penas'}</button>`}</h3><div>${L.map(k => `<button data-k="${k}" class="${use === k ? 'use' : ''} ${ok ? '' : 'lock'}"><img alt="" data-f="${k}"><span>${PINT[k][0]}</span></button>`).join('')}</div></div>`; }).join('');
      const L = [...$('zskl').querySelectorAll('[data-f]')], me = ++fila; const um = () => { const e = L.shift(); if (!e || me !== fila || $('zskin').hidden) return; e.src = this.foto(arma, +e.dataset.f, 170, 66, 0.4); setTimeout(um, 16); }; setTimeout(um, 30);
    },
    abreAteli(de) { this.deon = de; Snd.start(); show('zskin'); this.ateli(); },
    xinit(im) { xinit.call(this, im); const f = FOTO.tirar.bind(FOTO); FOTO.tirar = (gs, w, h, g) => { if (w === undefined) { const id = Object.keys(this.cheia).find(k => this.cheia[k] === gs[0]), k = save.skin && save.skin[id]; por(k && tem(k) ? k : 0); const s = f(gs); por(0); return s; } return f(gs, w, h, g); }; },
    xbind() {
      xbind.call(this); $('mskin').onclick = () => this.abreAteli('menu'); $('zskx').onclick = () => { if (this.deon === 'zpause') show('zpause'); else menu(); }; $('zpint').onclick = () => { const id = this.G.id; if (ARMA[id]) arma = id; this.abreAteli('zpause'); };
      $('zskg').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { arma = b.dataset.g; Snd.play('ui'); this.ateli(); } };
      $('zskl').onclick = e => { const p = e.target.closest('[data-p]'), b = e.target.closest('[data-k]'); if (p) { const P = PACS.find(q => q[0] === p.dataset.p); if (save.feathers < P[1]) return; save.feathers -= P[1]; (save.pacs || (save.pacs = [])).push(P[0]); store(); Snd.play('perfect'); return this.ateli(); } if (!b) return; const k = +b.dataset.k; if (k && !tem(k)) { $('zskn').textContent = PINT[k][0] + ': abra o pacote para usar'; $('zskv').src = this.foto(arma, k, 420, 150, 0.5); return; } save.skin[arma] = k; store(); ICON[arma] = FOTO.tirar([this.cheia[arma]]); this.bv++; Snd.play('swap'); this.ateli(); };
    },
  });
}
