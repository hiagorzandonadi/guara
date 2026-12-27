// Tela com as 50 novidades desta versão.
const NOVAS = [
  ['Abertura', ['Tela de carregamento com os criadores do Guará', 'Seis músicas para escolher, ou uma do seu aparelho']],
  ['Corrida de prancha', ['Nove pistas: vaga-lumes, cânion, barcos encalhados, rampas, zumbis e tempestade são novas', 'Rampa, argola de fogo, corrimão, redemoinho e areia movediça', 'Caranguejo gigante, zumbi, fardo de feno e cristal no caminho', 'Doze itens, com raio, gancho, ouriço, mola, fantasma e coco de ouro', 'Giro 360, mortal de costas, parafuso, derrapagem e combo', 'Barra de turbo que enche com manobra', 'Campeonato de até nove pistas, eliminação e contra o relógio', 'Corra contra o fantasma do seu recorde', 'Medalhas, nível, rastro colorido e três desafios por dia', 'Quatro pranchas novas na loja', 'Frases rápidas para provocar os amigos']],
  ['Campanha', ['História com 12 missões em 4 capítulos', 'Filme de abertura antes de começar', 'Rádio com o rosto de quem está falando', 'Marcador na tela, no radar e no mapa', 'Resgate do Tião, que segue você e anda no buggy', 'Ninhos de zumbi para destruir na floresta', 'Chefe final: o Coronel Ferrão', 'Fuga de helicóptero e tela de final']],
  ['Visual', ['Capim e flores que balançam no vento', 'Céu novo, com sombra de nuvem no chão', 'Sombra nos cantos e textura com relevo', 'Chuva com poças que refletem', 'Tempestade com raio e trovão', 'Neve caindo na região gelada', 'Neblina de manhã cedo', 'Lua de sangue a cada três noites', 'Sangue que fica no chão', 'Furo de bala na parede, na árvore e na areia', 'Cápsulas que voam e quicam', 'Lanterna, e farol no buggy', 'Tela sem cor e coração batendo com pouca vida', 'Vaga-lume, folha caindo, grilo e passarinho']],
  ['Zumbis', ['Cão zumbi, fraco e rápido, em bando', 'Cuspidor de ácido', 'Gritador, que chama os outros', 'Inchado, que explode', 'Blindado: quebre o capacete dele', 'Tiro na perna faz o zumbi rastejar', 'Vozes mais agressivas', 'Barra de vida nos chefes']],
  ['Armas', ['Revólver', 'Carabina', 'Besta, com flecha que você pega de volta', 'Lança-chamas', 'Giratória, só no airdrop', 'Molotov', 'Mira laser', 'Munição incendiária', 'Armas raras, épicas e lendárias', 'Som próprio para cada arma e troca nova']],
  ['Movimento e mundo', ['Pular pela janela e subir na laje', 'Gancho que puxa você', 'Asa para planar do alto', 'Rolar para escapar', 'Morro com neve no topo, em mundo novo', 'Pneu que fura e nitro no buggy', 'Capivara que cura com carinho', 'Loja de sucata na oficina', 'Níveis, sequência de abates e câmera lenta no último', 'Passos com som diferente em cada chão']],
];
{
  const xbind = Z.xbind; Z.xbind = function () {
    xbind.call(this); const tecla = t => t === 'Lanterna, e farol no buggy' ? 'KeyL' : t === 'Molotov' ? 'KeyU' : t === 'Gancho que puxa você' ? 'KeyZ' : t.startsWith('Asa') ? 'Space' : t.startsWith('Pular pela') ? 'KeyE' : '';
    $('mnov').onclick = () => { $('znovl').innerHTML = '<div class="nc">' + NOVAS.map(([n, L]) => `<h3>${n}</h3>${L.map(t => { const k = tecla(t); return `<p>${t}${k ? ` <b>(${kn(k)})</b>` : ''}</p>`; }).join('')}`).join('') + '</div>'; show('znov'); }; $('znovx').onclick = () => show('menu');
  };
}
