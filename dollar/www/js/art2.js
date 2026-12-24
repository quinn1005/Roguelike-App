// More paper art: new relic icons, playing cards, chips, frogs, the clinic's creatures and slot symbols.
import { INK, cut, rect, oval, poly, text, star, shade, pigeon, addIcons } from './paper.js';

/* ---------- relic icons ---------- */
addIcons({
  purse: g => { cut(g, 'ipurse', [[12, 30], [58, 30], [62, 60], [8, 60]], '#8a3a6a'); g.strokeStyle = '#c9a477'; g.lineWidth = 4; g.beginPath(); g.arc(35, 30, 14, Math.PI, 0); g.stroke(); oval(g, 35, 38, 5, 5, '#f2c94c', 1, 'iclasp'); },
  lettuce: g => { [[24, 26], [46, 26], [24, 46], [46, 46]].forEach(([x, y], i) => oval(g, x, y, 14, 12, ['#5fae55', '#6fc060', '#4f9a4a', '#7acc6a'][i], 3, 'ilet')); rect(g, 33, 34, 4, 26, '#3a7a3a', 0); },
  coupon: g => { rect(g, 6, 18, 58, 34, '#fbf8ef', 3); g.setLineDash([3, 3]); g.strokeStyle = INK; g.strokeRect(10, 22, 50, 26); g.setLineDash([]); text(g, '15%', 35, 36, { size: 18, col: '#d23c3c' }); },
  rope: g => { g.strokeStyle = '#b0203a'; g.lineWidth = 8; g.beginPath(); g.moveTo(12, 30); g.quadraticCurveTo(35, 54, 58, 30); g.stroke(); [12, 58].forEach(x => { rect(g, x - 4, 20, 8, 44, '#f2c94c', 2); oval(g, x, 18, 6, 6, '#f2c94c', 1, 'iknob'); }); },
  tape: g => { rect(g, 8, 18, 54, 34, '#2c2c36', 3); [24, 46].forEach(x => oval(g, x, 34, 8, 8, '#fbf8ef', 0, 'ireel')); rect(g, 14, 22, 42, 7, '#f2c94c', 0); },
  hands: g => { cut(g, 'ihand', [[14, 62], [12, 30], [22, 18], [28, 32], [32, 14], [38, 30], [44, 16], [48, 34], [58, 28], [56, 50], [44, 62]], '#e8b48a'); poly(g, 30, 6, [[0, 20], [8, 0], [16, 20]], '#ff9e3d', 0, 'iflame'); },
  lens: g => { oval(g, 35, 35, 24, 24, '#2c2c36', 3, 'ilens'); oval(g, 35, 35, 14, 14, '#5a9aff', 0, 'ilens2'); oval(g, 42, 30, 9, 8, '#f4a0c0', 2, 'igum'); },
  envelope: g => { rect(g, 8, 20, 54, 34, '#efe2c0', 3); poly(g, 8, 20, [[0, 0], [27, 20], [54, 0]], '#d8c8a0', 2, 'iflap'); text(g, '$', 35, 44, { size: 16, col: '#3a7a3a' }); },
  pigeonhat: g => { pigeon(g, 34, 62, { scale: 1.4 }); rect(g, 40, 14, 18, 14, '#2c1a2a', 2); rect(g, 36, 26, 26, 4, '#2c1a2a', 0); },
  dicebag: g => { cut(g, 'idbag', [[20, 22], [50, 22], [58, 62], [12, 62]], '#5a3a6a'); rect(g, 26, 8, 18, 14, '#fbf8ef', 2); g.fillStyle = INK; g.beginPath(); g.arc(35, 15, 2.5, 0, 7); g.fill(); g.strokeStyle = '#f2c94c'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, 24); g.lineTo(50, 24); g.stroke(); },
  snake: g => { [22, 48].forEach(x => { rect(g, x - 14, 22, 28, 28, '#fbf8ef', 3); g.fillStyle = '#d23c3c'; g.beginPath(); g.arc(x, 36, 5, 0, 7); g.fill(); }); g.strokeStyle = '#3a8a3a'; g.lineWidth = 4; g.beginPath(); g.moveTo(6, 60); g.bezierCurveTo(20, 50, 30, 68, 64, 56); g.stroke(); },
  bent: g => { cut(g, 'ibent', [[14, 8], [56, 8], [56, 50], [44, 62], [14, 62]], '#fbf8ef'); poly(g, 44, 50, [[0, 12], [12, 0], [0, 0]], '#d8d0c0', 0, 'icorner'); text(g, 'K', 30, 30, { size: 24, col: '#d23c3c' }); },
  ace: g => { rect(g, 14, 8, 42, 56, '#fbf8ef', 3); text(g, 'A', 35, 30, { size: 26, col: INK }); spade(g, 35, 50, 8); },
  pencil2: g => { g.save(); g.translate(35, 35); g.rotate(-0.8); rect(g, -28, -6, 46, 12, '#5a9aff', 3); poly(g, 18, -6, [[0, 0], [14, 6], [0, 12]], '#e8c9a0', 0, 'itip'); g.restore(); text(g, '+3', 50, 16, { size: 14, col: '#3a7a3a', font: 'Nunito', weight: 900 }); },
  book: g => { rect(g, 12, 10, 46, 52, '#3e7bd8', 3); rect(g, 18, 16, 34, 40, '#fbf8ef', 0); poly(g, 40, 10, [[0, 0], [18, 0], [18, 18]], '#d8d0c0', 0, 'idog'); text(g, '21', 35, 38, { size: 16, col: INK }); },
  joker: g => { rect(g, 14, 8, 42, 56, '#fbf8ef', 3); poly(g, 18, 14, [[0, 14], [8, 0], [17, 12], [26, 0], [34, 14]], '#9a5cff', 2, 'ijhat'); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(35, 40, 10, 0.2, Math.PI - 0.2); g.stroke(); },
  shades: g => { [20, 50].forEach(x => cut(g, 'ishade' + x, [[x - 15, 28], [x + 15, 28], [x + 12, 46], [x - 12, 46]], '#2c2c36')); rect(g, 30, 30, 10, 4, '#2c2c36', 0); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(12, 32, 8, 3); g.fillRect(42, 32, 8, 3); },
  tattoo: g => { cut(g, 'iheart', [[35, 60], [10, 34], [12, 18], [24, 12], [35, 22], [46, 12], [58, 18], [60, 34]], '#d23c3c'); rect(g, 14, 30, 42, 14, '#f6e9c9', 2); text(g, 'LUCKY', 35, 37, { size: 11, col: INK, font: 'Nunito', weight: 900 }); },
  goldpocket: g => { oval(g, 35, 35, 26, 26, '#2a7a3a', 3, 'iwheel'); poly(g, 35, 35, [[0, 0], [-12, -24], [12, -24]], '#f2c94c', 0, 'igp'); text(g, '$', 35, 18, { size: 12, col: INK }); },
  magnet: g => { g.strokeStyle = '#d23c3c'; g.lineWidth = 12; g.beginPath(); g.arc(35, 30, 16, Math.PI, 0); g.stroke(); rect(g, 13, 30, 12, 20, '#d23c3c', 2); rect(g, 45, 30, 12, 20, '#d23c3c', 2); rect(g, 13, 46, 12, 8, '#ddd', 0); rect(g, 45, 46, 12, 8, '#ddd', 0); },
  hymn: g => { rect(g, 12, 10, 46, 52, '#5a2a3a', 3); rect(g, 30, 18, 10, 30, '#f2c94c', 0); rect(g, 22, 26, 26, 8, '#f2c94c', 0); },
  gum: g => { oval(g, 35, 38, 22, 20, '#f4a0c0', 3, 'igum1'); oval(g, 28, 32, 6, 5, '#fbd0e0', 0, 'igum2'); },
  stickers: g => { rect(g, 10, 10, 50, 50, '#fbf8ef', 3); text(g, '7', 24, 26, { size: 18, col: '#d23c3c' }); star(g, 46, 26, 9, 4, '#f2c94c', 0); text(g, '7', 46, 46, { size: 18, col: '#d23c3c' }); oval(g, 24, 46, 7, 7, '#5bbf6a', 0, 'icher'); },
  jar: g => { cut(g, 'ijar', [[16, 16], [54, 16], [56, 62], [14, 62]], 'rgba(190,230,245,.9)'); rect(g, 14, 10, 42, 8, '#8a6a4a', 2); for (let i = 0; i < 6; i++) oval(g, 22 + (i % 3) * 12, 56 - Math.floor(i / 3) * 8, 6, 4, '#c87a3a', 1, 'ipen'); },
  wrench: g => { g.save(); g.translate(35, 35); g.rotate(0.8); rect(g, -6, -26, 12, 46, '#9aa4ae', 3); oval(g, 0, -28, 12, 10, '#9aa4ae', 2, 'iwr'); rect(g, -4, -38, 8, 10, '#2c4a7a', 0); g.restore(); oval(g, 18, 56, 4, 6, '#5a9aff', 0, 'idrip'); },
  stopwatch: g => { oval(g, 35, 38, 22, 22, '#d8d0c0', 3, 'isw'); oval(g, 35, 38, 17, 17, '#fbf8ef', 0, 'isw2'); rect(g, 31, 8, 8, 10, '#9aa4ae', 2); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(35, 38); g.lineTo(43, 28); g.stroke(); },
  whistle: g => { oval(g, 30, 40, 16, 14, '#c9a85a', 3, 'iwh'); rect(g, 38, 30, 24, 12, '#c9a85a', 2); oval(g, 28, 38, 5, 5, '#2c1a2a', 0, 'iwh2'); g.strokeStyle = '#8a6a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 30); g.lineTo(10, 10); g.stroke(); },
  binoculars: g => { [22, 48].forEach(x => { rect(g, x - 11, 22, 22, 32, '#2c2c36', 3); oval(g, x, 56, 11, 6, '#5a9aff', 0, 'ibin'); }); rect(g, 30, 28, 10, 10, '#3a3a44', 0); },
  dauber: g => { cut(g, 'idaub', [[24, 10], [46, 10], [50, 46], [20, 46]], '#e05a9a'); oval(g, 35, 54, 15, 8, '#e05a9a', 2, 'idaub2'); rect(g, 26, 18, 18, 14, '#fbf8ef', 0); text(g, 'B', 35, 26, { size: 12, col: INK }); },
  tesla: g => { g.strokeStyle = '#9aa4ae'; g.lineWidth = 3; g.beginPath(); g.arc(35, 12, 7, 0, 7); g.stroke(); rect(g, 28, 22, 14, 30, '#5a5a6a', 2); for (let y = 26; y < 50; y += 6) rect(g, 26, y, 18, 2, '#c87a3a', 0); oval(g, 35, 22, 10, 6, '#00d0ff', 0, 'iteslatop'); g.strokeStyle = '#00d0ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(45, 20); g.lineTo(52, 14); g.lineTo(50, 22); g.lineTo(60, 16); g.stroke(); },
  slab: g => { rect(g, 14, 6, 42, 60, '#dfeef4', 3); rect(g, 18, 10, 34, 12, '#d23c3c', 0); text(g, 'GEM 10', 35, 16, { size: 9, col: '#fff', font: 'Nunito', weight: 900 }); rect(g, 20, 26, 30, 34, '#f2c94c', 0); star(g, 35, 43, 10, 4, '#fff', 0); },
  pebs: g => { creature(g, 35, 56, 'Pebblet', { scale: 0.9 }); },
});

/* ---------- playing cards ---------- */
export const SUITS = ['\u2660', '\u2665', '\u2666', '\u2663'];
export const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
function spade(g, x, y, s) { g.fillStyle = INK; g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s * 1.4, y, x + s * 0.6, y + s * 0.9, x, y + s * 0.3); g.bezierCurveTo(x - s * 0.6, y + s * 0.9, x - s * 1.4, y, x, y - s); g.fill(); g.fillRect(x - 1.5, y, 3, s * 0.9); }
/**
 * A paper playing card. c = { r: 0..12 (2..A), s: 0..3 } or { wild: true }.
 * o: { w (width), down (face down), held, hl (highlight colour), hideSuit, rot, flaw }
 */
export function card(g, x, y, c, o = {}) {
  const w = o.w || 60, h = w * 1.4;
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot);
  if (o.down) {
    rect(g, -w / 2, -h / 2, w, h, '#b0203a', 3, 'cardb' + w);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.strokeRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(0, i * h / 7, w / 7, 0, 7); g.stroke(); }
    if (o.flaw) { g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2 - 9, -h / 2 + 9, 2.2, 0, 7); g.fill(); }
  } else {
    rect(g, -w / 2, -h / 2, w, h, o.held ? '#fff6c4' : '#fbf8ef', 3, 'cardf' + w);
    if (c.wild) { text(g, 'WILD', 0, 0, { size: w * 0.28, col: '#9a5cff' }); }
    else {
      const red = c.s === 1 || c.s === 2, col = o.hideSuit ? '#6a6a6a' : red ? '#d23c3c' : INK;
      text(g, RANKS[c.r], -w / 2 + w * 0.22, -h / 2 + h * 0.15, { size: w * 0.3, col });
      text(g, o.hideSuit ? '?' : SUITS[c.s], 0, h * 0.08, { size: w * 0.55, col, font: 'Nunito', weight: 900 });
    }
  }
  if (o.hl) { g.strokeStyle = o.hl; g.lineWidth = 4; g.strokeRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6); }
  if (o.held) text(g, 'HELD', 0, h / 2 + 12, { size: 16, col: '#ffd84a', stroke: INK, sw: 4 });
  g.restore();
}
export function chip(g, x, y, col = '#d23c3c', label = '') {
  oval(g, x, y, 16, 16, col, 2, 'chip' + col);
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([4, 4]); g.beginPath(); g.arc(x, y, 12, 0, 7); g.stroke(); g.setLineDash([]);
  if (label) text(g, label, x, y + 1, { size: 11, col: '#fff', font: 'Nunito', weight: 900 });
}

/* ---------- racers ---------- */
export function frog(g, x, y, o = {}) {
  const s = o.scale || 1, col = o.col || '#5fae55', hop = o.hop || 0;
  g.save(); g.translate(x, y - hop); g.scale(s, s);
  oval(g, -6, -10, 18, 11, col, 3, 'fbody');
  poly(g, -18, -6, [[0, 0], [-10, 8], [6, 6]], shade(col, 0.8), 0, 'fleg');
  oval(g, 10, -18, 10, 8, col, 2, 'fhead');
  oval(g, 8, -26, 5, 5, '#fff', 1, 'feye'); g.fillStyle = INK; g.beginPath(); g.arc(9, -26, 2, 0, 7); g.fill();
  if (o.label) text(g, o.label, 0, -40, { size: 13, col: INK, font: 'Nunito', weight: 800 });
  g.restore();
}
/** The five species from the pet clinic. */
export function creature(g, x, y, kind, o = {}) {
  const s = o.scale || 1, t = o.t || 0;
  g.save(); g.translate(x, y); g.scale(s, s);
  if (kind === 'Gloop') { const w = Math.sin(t * 9) * 3; oval(g, 0, -14, 18 + w, 14 - w * 0.5, '#7ad0a0', 3, 'gloop'); oval(g, -5, -18, 3, 3, INK, 0, 'ge'); oval(g, 5, -18, 3, 3, INK, 0, 'ge'); }
  else if (kind === 'Pebblet') { oval(g, 0, -13, 16, 13, '#9a9aa8', 3, 'peb'); oval(g, -6, -20, 5, 3, '#b8b8c4', 0, 'peb2'); oval(g, 4, -14, 2.5, 2.5, INK, 0, 'pe'); }
  else if (kind === 'Static Cat') {
    oval(g, 0, -14, 18, 12, '#f2d65a', 3, 'scat'); oval(g, 14, -24, 10, 9, '#f2d65a', 2, 'scath');
    poly(g, 8, -32, [[0, 0], [4, -9], [7, 0]], '#f2d65a', 0, 'sce'); poly(g, 15, -32, [[0, 0], [4, -9], [7, 0]], '#f2d65a', 0, 'sce');
    if (o.zap) { g.strokeStyle = '#5ad0ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-14, -30); g.lineTo(-6, -22); g.lineTo(-12, -20); g.lineTo(-2, -10); g.stroke(); }
  }
  else if (kind === 'Fernling') { rect(g, -9, -14, 18, 14, '#b5654a', 2, 'fpot'); [[-10, -30], [0, -36], [10, -30]].forEach(([dx, dy], i) => poly(g, 0, -14, [[0, 0], [dx - 4, dy], [dx + 4, dy]], ['#4f9a4a', '#5fae55', '#6fc060'][i], 0, 'fern' + i)); }
  else if (kind === 'Mothhound') { oval(g, 0, -14, 16, 10, '#8a7a9a', 3, 'moth'); const f = Math.sin(t * 14) * 6; poly(g, -2, -18, [[0, 0], [-14, -14 - f], [8, -6]], '#c8b8d8', 2, 'mwing'); oval(g, 12, -18, 7, 6, '#8a7a9a', 2, 'mhead'); }
  if (o.label) text(g, o.label, 0, -48, { size: 13, col: INK, font: 'Nunito', weight: 800 });
  g.restore();
}

/* ---------- slot symbols ---------- */
export function symbol(g, x, y, sym, sz = 40) {
  const s = sz / 40;
  g.save(); g.translate(x, y); g.scale(s, s);
  switch (sym) {
    case 'cherry': g.strokeStyle = '#3a7a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-8, 4); g.quadraticCurveTo(0, -18, 8, -16); g.moveTo(8, 4); g.lineTo(8, -16); g.stroke(); oval(g, -9, 8, 9, 9, '#d23c3c', 2, 'scher'); oval(g, 9, 8, 9, 9, '#d23c3c', 2, 'scher'); break;
    case 'lemon': oval(g, 0, 0, 16, 12, '#f2d65a', 3, 'slem'); break;
    case 'bell': poly(g, 0, -16, [[0, 0], [12, 10], [16, 26], [-16, 26], [-12, 10]], '#f2c94c', 3, 'sbell'); oval(g, 0, 12, 4, 4, '#b8862a', 0, 'sbell2'); break;
    case 'bar': rect(g, -20, -10, 40, 20, INK, 2, 'sbar'); text(g, 'BAR', 0, 1, { size: 14, col: '#ffd84a' }); break;
    case 'seven': text(g, '7', 0, 2, { size: 40, col: '#d23c3c', stroke: INK, sw: 3 }); break;
    case 'star': star(g, 0, 0, 18, 8, '#ffd84a', 3); break;
    case 'diamond': poly(g, 0, -18, [[0, 0], [16, 16], [0, 36], [-16, 16]], '#8fe3f5', 3, 'sdia'); break;
    // Sector Slots: the five Neon Bastion bosses as neon shapes
    case 'bulwark': rect(g, -14, -14, 28, 28, '#2ad0ff', 3, 'sbul'); break;
    case 'hive': poly(g, 0, -16, [[0, 0], [14, 8], [14, 24], [0, 32], [-14, 24], [-14, 8]], '#ffd23a', 3, 'shive'); break;
    case 'disruptor': star(g, 0, 0, 18, 7, '#ff5ab0', 3, 4); break;
    case 'stalker': poly(g, 0, -18, [[0, 0], [14, 30], [0, 22], [-14, 30]], '#b07aff', 3, 'sstalk'); break;
    case 'leviathan': oval(g, 0, 0, 20, 12, '#ff6a3a', 3, 'slev'); oval(g, 8, -2, 3, 3, '#fff', 0, 'slev2'); break;
    // Gullet Gold, Bloomlings Bonanza and Gloop Drop
    case 'burp': text(g, 'BURP', 0, 2, { size: 16, col: '#3a7a3a', stroke: '#fff', sw: 3 }); break;
    case 'mint': oval(g, 0, 0, 14, 14, '#fbf8ef', 3, 'smint'); g.strokeStyle = '#5bbf6a'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 9, 0, 3); g.stroke(); break;
    case 'meatball': oval(g, 0, 0, 15, 13, '#8a4a2a', 3, 'smb'); break;
    case 'bloom': [0, 1.26, 2.5, 3.8, 5].forEach(a => oval(g, Math.cos(a) * 9, Math.sin(a) * 9, 7, 7, '#ff8fb1', 1, 'spet')); oval(g, 0, 0, 6, 6, '#ffd84a', 0, 'scen'); break;
    case 'saint': oval(g, 0, 0, 16, 16, '#2a2a5a', 3, 'ssaint'); oval(g, 0, -16, 12, 4, '#ffd84a', 0, 'shalo'); break;
    default: creature(g, 0, 16, sym, { scale: 1 });
  }
  g.restore();
}
