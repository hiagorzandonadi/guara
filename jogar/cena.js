// Regras, física, câmera, interface.
const $ = i => document.getElementById(i), fmt = n => Math.floor(n).toLocaleString('pt-BR');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const BOARDS = [
  { id: 'mare', n: 'Maré', p: 0, c: ['#ff4a2e', '#fff3dc', '#e23b22'], t: 'A prancha de sempre. Equilibrada.' },
  { id: 'caju', n: 'Caju', p: 250, c: ['#ffb01f', '#d6321d', '#f59a12'], t: 'Atrai penas de mais longe.', magnet: 6 },
  { id: 'jangada', n: 'Jangada', p: 600, c: ['#1f7fc0', '#ffd23f', '#1a68a6'], t: 'Desliza na água sem perder velocidade.', skim: 1 },
  { id: 'carcara', n: 'Carcará', p: 1200, c: ['#33261f', '#ffb01f', '#4a3529'], t: 'Mortais 35% mais rápidos.', flip: 1.35 },
  { id: 'revoada', n: 'Revoada', p: 2200, c: ['#e8437f', '#fff3dc', '#c92f6a'], t: 'Começa com 2 guarás no bando.', birds: 2 },
  { id: 'tubarao', n: 'Tubarão', p: 3000, c: ['#5b7f95', '#f2f6f8', '#3c5b6e'], t: 'Desliza na água e atrai penas.', skim: 1, magnet: 3 },
  { id: 'neon', n: 'Neon', p: 3500, c: ['#1b1030', '#35ffd0', '#ff3bd4'], t: 'Mortais 60% mais rápidos.', flip: 1.6 },
  { id: 'lua', n: 'Lua cheia', p: 4000, c: ['#dfe9ff', '#3b56c4', '#8fa6ee'], t: 'A tempestade demora mais a chegar.', storm: 0.92 },
  { id: 'assombro', n: 'Assombro', p: 6000, c: ['#3f5a34', '#c8f08a', '#26381f'], t: 'A tempestade demora bem mais a chegar.', storm: 0.86 },
  { id: 'dourada', n: 'Dourada', p: 9000, c: ['#ffcf3f', '#fff6d8', '#d99a12'], t: 'Atrai penas de longe e começa com 3 guarás.', magnet: 8, birds: 3 },
];
const GOALS = [
  ['perfects', 3, 'Faça 3 pousos perfeitos em uma corrida', 60], ['feathers', 40, 'Pegue 40 penas em uma corrida', 60], ['flips', 2, 'Acerte 2 mortais em uma corrida', 80],
  ['dist', 2500, 'Percorra 2.500 metros', 100], ['kites', 2, 'Acerte 2 pipas em uma corrida', 100], ['streak', 4, 'Emende 4 pousos perfeitos seguidos', 150],
  ['flights', 1, 'Voe com o bando completo', 150], ['near', 5, 'Passe raspando em 5 obstáculos', 150], ['score', 60000, 'Marque 60.000 pontos', 200],
  ['flips', 8, 'Acerte 8 mortais em uma corrida', 250], ['dist', 6000, 'Percorra 6.000 metros', 300], ['flights', 3, 'Voe com o bando 3 vezes em uma corrida', 400], ['score', 250000, 'Marque 250.000 pontos', 500],
];
const KEY = 'guara-save-1';
const save = Object.assign({ best: 0, day: {}, feathers: 0, own: ['mare'], board: 'mare', done: [], runs: 0, mute: false }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

// ---------- cena ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: false, powerPreference: 'high-performance' });
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, 0.3, 1600), post = new Post(renderer);
const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), M.sky); sky.frustumCulled = false; sky.renderOrder = 1; scene.add(sky);
