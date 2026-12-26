// Inventário pequeno, de espacinhos, e o baú da base grande em cima. Shift e clique manda o item direto de um para o outro.
const BOXN = 27;
{
  const xbind = Z.xbind, zoneAt = Z.zoneAt, OUT = document.createElement('i'); OUT.dataset.z = 'out';
  Object.assign(Z, {
    openBox(b) { if (!b.items) b.items = []; while (b.items.length < BOXN) b.items.push(0); this.box = b; this.inv(true); },
    cell(z, it, x = '', key = '') { const n = it && it.n; return `<button class="cell ${x} ${z === this.sel ? 'sel' : ''} ${it ? '' : 'vaz'}" id="z-${z.replace(':', '-')}" data-z="${z}" title="${it ? nameOf(it) : ''}" aria-label="${it ? nameOf(it) : 'Espaço vazio'}">${key ? `<small>${key}</small>` : ''}${it ? `<img alt="" draggable="false" src="${iconOf(it)}">` : ''}${n ? `<b>${n}</b>` : ''}</button>`; },
    bag() {
      const p = this.p, box = this.box, sel = this.sel, it = this.peek(sel), k = it && kindOf(it), q = this.selGun(), inBox = /^c\d/.test(sel), A = []; let D = `<p>${box ? 'Segure Shift e clique para mandar direto.' : 'Clique num item para ver o que ele faz.'} Solte fora do quadro para jogar no chão.</p>`;
      if (q) { const G = this.eff(q.g ? q : { g: gunBy(q.id), m: q.m }); D = `<strong>${G.n}</strong><p>Dano ${Math.round(p.dmg * G.dmg)}${G.pel ? ' × ' + G.pel : ''}${G.melee ? '' : ', pente de ' + this.mg(G)}</p><div class="mods">${Object.keys(MSLOT).map(s => { const m = q.m && q.m[s]; return `<div>${this.cell('m:' + s, m ? { k: 'mod', id: m } : null, 'mod')}<small>${m ? 'Tirar' : MSLOT[s]}</small></div>`; }).join('')}</div>`; }
      else if (it) D = `<strong>${nameOf(it)}</strong><p>${k === 'mod' ? MODS[it.id].t + '. Arraste para cima de uma arma.' : k === 'slow' ? `Os zumbis ficam lentos por 9 segundos. Tecla ${kn('KeyT')}.` : k === 'kit' ? `Cura 50 de vida. Tecla ${kn('KeyH')}.` : k === 'nade' ? `Segure ${kn('KeyG')} para mirar e solte.` : 'Entra sozinha na arma quando você recarrega.'}</p>`;
      if (it) { if (k === 'gun' && !inBox && this.guns[p.w] !== it) A.push(['equip', 'Usar']); if (k === 'mod' && !inBox) A.push(['mount', 'Encaixar']); if (k === 'slow' && !inBox) A.push(['slow', 'Ativar']); if (inBox) A.push(['pull', 'Pegar']); else if (box) A.push(['push', 'Guardar no baú']); A.push(['out', 'Jogar no chão']); }
      const pk = [...Object.keys(AMMO).map(t => ['a:' + t, AMMO[t][0], p.am[t], ICON['a_' + t]]), ['kit', 'Kit de vida', p.kits, ICON.kit], ['nade', 'Granada', p.nades, ICON.nade]];
      $('zbag').innerHTML = `${box ? `<section class="box"><h3>Baú da base <small>${box.items.filter(s => s).length} de ${BOXN}</small></h3><div class="grid g9">${box.items.map((s, i) => this.cell('c' + i, s || null)).join('')}</div></section>` : ''}<div class="me"><section><h3>Com você</h3><div class="grid g6">${this.slots.map((s, i) => this.cell('b' + i, s || null, s && s === this.guns[p.w] ? 'mao' : '', i + 1)).join('')}</div><div class="grid g7">${pk.map(([z, n, a, ic]) => `<button class="cell ${sel === z ? 'sel' : ''} ${a ? '' : 'vaz'}" id="z-${z.replace(':', '-')}" data-z="${z}" title="${n}" aria-label="${n}: ${a}"><img alt="" draggable="false" src="${ic}"><b>${a}</b></button>`).join('')}</div><div class="det">${D}${A.length ? `<div class="acts">${A.map(([a, n]) => `<button id="act-${a}" data-a="${a}">${n}</button>`).join('')}</div>` : ''}</div></section><aside><div><img alt="" src="${ICON.r_wood}"><b>${p.wood}</b><small>madeira</small></div><div><img alt="" src="${ICON.r_metal}"><b>${p.metal}</b><small>sucata</small></div></aside></div>`;
      $('zkit').textContent = `Usar kit (${p.kits})`; $('zkit').disabled = p.kits < 1 || p.hp >= p.max;
    },
    zoneAt(e) { return zoneAt.call(this, e) || (document.elementFromPoint(e.clientX, e.clientY) === $('zinv') ? OUT : null); },
    xbind() {
      xbind.call(this); const B = $('zbag'), click = B.onclick; B.onclick = e => { const c = e.target.closest('[data-z]'), z = c && c.dataset.z; if (e.shiftKey && this.box && !this.skip && z && z[0] !== 'm' && this.peek(z)) { this.sel = z; return this.doAct(z[0] === 'c' ? 'pull' : 'push'); } click(e); };
      addEventListener('selectstart', e => { if (mode === 'zinv') e.preventDefault(); });
    },
  });
}
