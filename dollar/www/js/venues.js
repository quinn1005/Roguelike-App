// A paper backdrop for every chapter's venue, used behind the night hub and every table.
import * as P from './paper.js';
import { G } from './state.js';

function bricks(g, col, top = 40, bottom = 380) {
  for (let y = top; y < bottom; y += 26) for (let x = (y / 26) % 2 ? -30 : 0; x < 960; x += 60) P.rect(g, x + 2, y + 2, 56, 22, col, 0, 'brick');
}
function bulbs(g, t, y0, sag, cols) {
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y0); g.quadraticCurveTo(480, y0 + sag * 2, 960, y0); g.stroke();
  for (let i = 1; i < 16; i++) { const x = i * 60, y = y0 + Math.sin(i / 16 * Math.PI) * sag; P.oval(g, x, y + 6, 6, 7, cols[(i + Math.floor(t * 2)) % cols.length], 1, 'bulb'); }
}

const BG = {
  gutter(g, t) {
    P.fill(g, '#2a2440'); P.grainOver(g, 0.12);
    bricks(g, '#6a3a3a');
    P.rect(g, 0, 0, 960, 36, '#1e1830', 0, 'roof');
    bulbs(g, t, 60, 35, ['#ffd84a', '#ffd84a', '#ff8fb1']);
    P.text(g, 'AUTO 3x', 900, 330, { size: 18, col: 'rgba(120,255,200,.45)', rot: -0.15 });
    P.rect(g, 0, 380, 960, 160, '#4a4458', 3, 'aground');
  },
  backroom(g, t) {
    P.fill(g, '#4a2a1a'); P.grainOver(g, 0.12);
    for (let x = 0; x < 960; x += 48) P.rect(g, x, 40, 44, 340, x % 96 ? '#6a3a22' : '#5e3420', 0, 'plank');
    P.rect(g, 0, 0, 960, 40, '#2a1810', 0, 'bceil');
    // neon beer sign
    const on = Math.floor(t * 1.3) % 7 !== 0;
    P.rect(g, 60, 70, 170, 60, '#1a1010', 3, 'bsign');
    P.text(g, 'LUCKY LAGER', 145, 100, { size: 26, col: on ? '#ff7a3a' : '#5a2a1a', stroke: on ? 'rgba(255,140,60,.35)' : null, sw: 10 });
    // the haunted jukebox
    P.rect(g, 830, 200, 90, 180, '#c8402a', 4, 'juke'); P.oval(g, 875, 200, 45, 36, '#e8a040', 3, 'jtop');
    for (let i = 0; i < 4; i++) P.rect(g, 842, 240 + i * 22, 66, 12, i % 2 ? '#ffd84a' : '#ff8fb1', 0, 'jbar');
    if (Math.floor(t * 0.5) % 9 === 0) P.text(g, '\u266A', 900 + Math.sin(t * 4) * 6, 180 - (t * 20) % 30, { size: 24, col: 'rgba(200,230,255,.7)' });
    P.rect(g, 0, 380, 960, 160, '#3a2216', 3, 'bfloor');
  },
  bingo(g, t) {
    P.fill(g, '#f0d4e0'); P.grainOver(g, 0.1);
    P.rect(g, 0, 0, 960, 40, '#c8a0b8', 0, 'hceil');
    // bunting
    g.strokeStyle = '#8a6a7a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 60); g.quadraticCurveTo(480, 110, 960, 60); g.stroke();
    for (let i = 0; i < 24; i++) { const x = 20 + i * 40, y = 60 + Math.sin(i / 24 * Math.PI) * 24; P.poly(g, x, y, [[-12, 0], [12, 0], [0, 20]], ['#ff8fb1', '#6fb7e8', '#ffd84a', '#5bbf6a'][i % 4], 1, 'flag'); }
    // the bingo board
    P.rect(g, 300, 120, 360, 120, '#2c4a2c', 4, 'bboard');
    'BINGO'.split('').forEach((ch, i) => P.text(g, ch, 330, 136 + i * 22, { size: 18, col: '#ffd84a' }));
    for (let i = 0; i < 60; i++) P.oval(g, 362 + (i % 15) * 19, 138 + Math.floor(i / 15) * 26, 6, 6, (i * 7 + Math.floor(t / 3)) % 5 === 0 ? '#ffd84a' : '#4a6a4a', 0, 'bdot');
    P.rect(g, 40, 160, 120, 160, '#fbf8ef', 3, 'cross'); P.rect(g, 92, 180, 16, 110, '#c8a0b8', 0, 'cr1'); P.rect(g, 62, 210, 76, 16, '#c8a0b8', 0, 'cr2');
    P.rect(g, 0, 380, 960, 160, '#c9b08a', 3, 'hfloor');
    for (let x = 0; x < 960; x += 80) P.rect(g, x, 380, 2, 160, '#b89a74', 0, 'hseam');
  },
  luckys(g, t) {
    P.fill(g, '#4a1420'); P.grainOver(g, 0.1);
    // chandeliers
    [200, 480, 760].forEach((x, i) => { P.rect(g, x - 2, 0, 4, 50, '#c9a85a', 0, 'chain'); P.oval(g, x, 64, 60, 16, '#f2c94c', 3, 'chand'); for (let k = -2; k <= 2; k++) P.oval(g, x + k * 24, 82, 5, 8, (k + i + Math.floor(t * 3)) % 3 ? '#fff6c4' : '#fff', 0, 'crys'); });
    // slot machines along the back
    for (let i = 0; i < 9; i++) { const x = 30 + i * 105; P.rect(g, x, 200, 80, 150, ['#d23c3c', '#3e7bd8', '#9a5cff'][i % 3], 3, 'smach'); P.rect(g, x + 10, 230, 60, 40, '#fbf8ef', 0, 'sscreen'); P.oval(g, x + 40, 214, 8, 8, (i + Math.floor(t * 4)) % 2 ? '#ffd84a' : '#ff8fb1', 0, 'slight'); }
    // carpet
    P.rect(g, 0, 380, 960, 160, '#7a1a2a', 3, 'carpet');
    for (let x = 0; x < 960; x += 60) for (let y = 390; y < 540; y += 50) P.star(g, x + ((y / 50) % 2) * 30, y, 9, 4, '#c9a85a', 0);
    // the staff-only basement door
    P.rect(g, 900, 250, 50, 130, '#3a2a2a', 3, 'bdoor2'); P.text(g, 'STAFF', 925, 270, { size: 11, col: '#ffd84a' });
  },
  river(g, t) {
    P.fill(g, '#123a40'); P.grainOver(g, 0.1);
    for (let x = 0; x < 960; x += 40) P.rect(g, x, 40, 38, 340, x % 80 ? '#2a5a58' : '#245250', 0, 'rplank');
    P.rect(g, 0, 0, 960, 40, '#0e2a2e', 0, 'rceil');
    [120, 360, 600, 840].forEach(x => { P.oval(g, x, 160, 46, 46, '#c9a85a', 3, 'port'); P.oval(g, x, 160, 36, 36, '#4a8aa8', 0, 'portw'); P.rect(g, x - 36, 170 + Math.sin(t + x) * 3, 72, 26, '#2a6a8a', 0, 'river'); });
    bulbs(g, t, 60, 20, ['#ffd84a', '#ffe9a6']);
    P.rect(g, 0, 380, 960, 160, '#5a3a22', 3, 'rdeck');
    for (let x = 0; x < 960; x += 60) P.rect(g, x, 380, 2, 160, '#4a2a18', 0, 'rseam');
  },
  strip(g, t) {
    P.fill(g, '#1a0a2a'); P.grainOver(g, 0.1);
    // the light show cycles through neon sector palettes, a new one every 10 seconds
    const pals = [['#00d0ff', '#ff5ab0'], ['#ffd23a', '#ff6a3a'], ['#b07aff', '#5affb0'], ['#ff3b3b', '#ffd84a'], ['#5ad0ff', '#ffffff']], pal = pals[Math.floor(t / 10) % pals.length];
    for (let i = 0; i < 12; i++) { const x = i * 84; P.rect(g, x + 10, 60 + (i % 3) * 30, 64, 320, i % 2 ? '#2a1440' : '#22103a', 0, 'tower'); for (let k = 0; k < 8; k++) if ((i * 3 + k + Math.floor(t * 2)) % 4) P.rect(g, x + 20 + (k % 2) * 26, 90 + (i % 3) * 30 + Math.floor(k / 2) * 60, 18, 10, pal[(i + k) % 2], 0, 'win'); }
    P.text(g, 'THE STRIP', 480, 70, { size: 46, col: pal[0], stroke: pal[1], sw: 4 });
    P.rect(g, 0, 380, 960, 160, '#3a1a4a', 3, 'sfloor');
    for (let x = 0; x < 960; x += 40) P.rect(g, x, 380, 20, 6, pal[(x / 40) % 2], 0, 'sstrip');
  },
  riviera(g, t) {
    P.fill(g, '#bfe8ff'); P.grainOver(g, 0.08);
    P.rect(g, 0, 200, 960, 180, '#2a7ab8', 0, 'sea');
    for (let i = 0; i < 10; i++) P.rect(g, i * 100 + (t * 12) % 100 - 50, 240 + (i % 3) * 40, 40, 4, '#8fd0f0', 0, 'wave');
    P.poly(g, 700, 200, [[0, 0], [40, -60], [80, 0]], '#e8dcc0', 3, 'mount');
    P.rect(g, 0, 0, 960, 50, '#f4f0e0', 3, 'awning'); for (let x = 0; x < 960; x += 60) P.rect(g, x, 0, 30, 50, '#c9a85a', 0, 'astripe');
    [100, 380, 660, 900].forEach(x => P.rect(g, x - 10, 50, 20, 330, '#f4f0e0', 3, 'pillar'));
    P.rect(g, 0, 380, 960, 160, '#c9a85a', 3, 'ydeck');
    for (let x = 0; x < 960; x += 50) P.rect(g, x, 380, 2, 160, '#a8883a', 0, 'yseam');
  },
  island(g, t) {
    P.fill(g, '#ff9e6a'); P.oval(g, 480, 300, 140, 140, '#ffd84a', 0, 'sunset'); P.grainOver(g, 0.08);
    P.rect(g, 0, 280, 960, 100, '#2a6aa8', 0, 'isea');
    // the vault on the hill
    P.poly(g, 480, 280, [[-300, 0], [-120, -110], [120, -110], [300, 0]], '#4f9a4a', 3, 'hill');
    P.rect(g, 400, 100, 160, 100, '#c9a85a', 4, 'ivault'); P.oval(g, 480, 150, 34, 34, '#8a6a2a', 2, 'vdoor'); P.text(g, '$', 480, 152, { size: 34, col: '#ffd84a' });
    [[120, 300], [840, 300]].forEach(([x, y]) => { P.rect(g, x - 6, y - 140, 12, 140, '#8a5a2a', 2, 'palm'); for (let k = 0; k < 5; k++) P.poly(g, x, y - 140, [[0, 0], [Math.cos(k * 1.25) * 70, Math.sin(k * 1.25) * 30 - 10], [Math.cos(k * 1.25 + 0.3) * 60, Math.sin(k * 1.25 + 0.3) * 30]], '#3f8a3a', 2, 'frond' + k); });
    P.rect(g, 0, 380, 960, 160, '#e8d09a', 3, 'sand');
  },
};

/** Draw the current chapter's venue (or a named one). */
const MOTE = { gutter: '255,230,170', backroom: '255,200,120', bingo: '255,240,200', luckys: '255,216,74', river: '255,220,150', strip: '255,110,200', riviera: '255,255,255', island: '255,240,180' };
export function venueBg(g, t, id) {
  const key = id || (G.run ? ['gutter', 'backroom', 'bingo', 'luckys', 'river', 'strip', 'riviera'][G.run.chapter] : 'gutter');
  (BG[key] || BG.gutter)(g, t);
  ambience(g, t, key);
}
/** A pool of light on the table, darker corners, and specks of light drifting in it. */
function ambience(g, t, key) {
  const night = key !== 'riviera' && key !== 'island' && key !== 'bingo';
  const sp = g.createRadialGradient(480, 300, 60, 480, 300, 560);
  sp.addColorStop(0, 'rgba(255,240,200,0.10)'); sp.addColorStop(0.55, 'rgba(0,0,0,0)'); sp.addColorStop(1, `rgba(10,0,20,${night ? 0.42 : 0.18})`);
  g.fillStyle = sp; g.fillRect(0, 0, 960, 540);
  const col = MOTE[key] || MOTE.gutter;
  for (let i = 0; i < 18; i++) {
    const x = (i * 157.3 + t * (6 + (i % 4) * 4)) % 1000 - 20, y = 70 + ((i * 89.7) % 320) + Math.sin(t * 0.7 + i) * 14;
    const a = 0.12 + 0.18 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.7));
    g.fillStyle = `rgba(${col},${a})`; g.beginPath(); g.arc(x, y, 1.5 + (i % 3), 0, 7); g.fill();
  }
}
