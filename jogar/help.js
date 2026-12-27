// Quadro de atalhos na tela: muda conforme o que você está fazendo e segue as teclas que você escolheu.
{
  const hud = Z.hud, xbind = Z.xbind, walk = () => ['KeyW', 'KeyA', 'KeyS', 'KeyD'].map(kn).join(' ');
  const LIST = {
    foot: () => ['Atalhos', [[kn('KeyB'), 'Construir'], [kn('KeyF'), 'Picareta: bata na árvore e ganhe madeira'], [kn('Tab'), 'Inventário'], [kn('KeyE'), 'Pegar, abrir e entrar'], [kn('KeyR'), 'Recarregar'], [kn('KeyG'), 'Granada'], [kn('KeyH'), 'Kit de vida'], [kn('KeyK'), 'Comer'], [kn('KeyO'), 'Fogueira para assar carne'], [kn('ShiftLeft') + ' ou Ctrl', 'Correr'], [kn('KeyC'), 'Agachar, ou deslizar correndo'], ['Roda', 'Clique da roda empurra o zumbi'], [kn('KeyX'), 'Prancha'], [kn('KeyM'), 'Mapa']]],
    build: () => ['Construindo', [['1 a 0', 'Escolhe a peça'], ['Mouse', 'Olhe para onde ela vai ficar'], ['Clique', 'Coloca a peça'], [kn('KeyB'), 'Sai da construção']], Z.p.wood < PLANS[Z.plan][2] ? `Falta madeira: aperte ${kn('KeyF')} e bata nas árvores` : 'Verde dá para colocar, vermelho não dá. Para fazer teto, escolha o piso e olhe para cima.'],
    board: () => ['Na prancha', [[kn('KeyW'), 'Acelera'], [kn('KeyS'), 'Freia'], [kn('KeyA') + ' ' + kn('KeyD'), 'Vira'], [kn('Space'), 'Pula'], [kn('KeyX'), 'Desce']]],
    aero: () => Z.aeroDe(Z.car) === 1 ? ['No avião', [[kn('KeyW') + ' ' + kn('KeyS'), 'Acelera e freia'], [kn('Space'), 'Decola e sobe'], ['Mouse', 'Aponta para onde voar'], [kn('ShiftLeft'), 'Acelera ao máximo'], [kn('KeyG'), 'Solta granada'], [kn('KeyE'), 'Pula de paraquedas']]] : ['No helicóptero', [[walk(), 'Anda no ar'], [kn('Space'), 'Sobe'], [kn('KeyC'), 'Desce'], ['Mouse', 'Vira para os lados'], [kn('KeyG'), 'Solta granada'], [kn('KeyE'), 'Pula de paraquedas']]],
    car: () => Z.naRetro && Z.naRetro() ? [Z.cmdMaq()[0], [[walk(), 'Anda'], ...Z.cmdMaq()[1]]] : ['No carro', [[walk(), 'Dirige'], ['Clique', 'Atira com a pistola'], [kn('KeyV'), 'Câmera de dentro ou de fora'], ...(Z.car && Z.tipoCarro(Z.car).moto ? [[kn('KeyC'), 'Empina a moto']] : []), [kn('KeyE'), 'Sai do carro']]],
    fly: () => ['Voando', [['Mouse', 'Aponta para onde vai'], [kn('Space'), 'Bate asa e sobe'], ['Clique', 'Atira com a pistola'], [kn('KeyC'), 'Solta o guará']]],
  };
  Object.assign(Z, {
    hud() {
      hud.call(this); const e = $('zkeysh'); e.hidden = this.touch; if (this.touch) return; const k = this.build ? 'build' : this.fly ? 'fly' : this.car ? this.aeroDe(this.car) ? 'aero' : 'car' : this.G.board ? 'board' : 'foot', off = save.nohelp, j = kn('KeyJ');
      const h = off ? `<p><kbd>${j}</kbd> Mostrar atalhos</p>` : (([t, L, n]) => `<strong>${t}</strong>${L.map(q => `<p><kbd>${q[0]}</kbd> ${q[1]}</p>`).join('')}${n ? `<em>${n}</em>` : ''}<p><kbd>${j}</kbd> Esconder</p>`)(LIST[k]()); if (this.ui.help !== h) { this.ui.help = h; e.innerHTML = h; }
    },
    xbind() { xbind.call(this); addEventListener('keydown', e => { if (e.code === 'KeyJ' && !e.repeat && mode === 'zplay') { save.nohelp = !save.nohelp; store(); Snd.play('ui'); } }); },
  });
}
