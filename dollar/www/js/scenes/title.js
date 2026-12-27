// Title screen.
import { scenes, go, sound, setSound, setMusic, canFullscreen, isFullscreen, toggleFullscreen } from '../core.js';
import { G, newRun, hasSave, load, clearSave, CHARS, ROCK, CHAPTERS, fmt } from '../state.js';
import { el, btn, at, modal } from '../ui.js';
import { VERSION } from '../version.js';
import { M, REFS, GAMES_REF, checkUnlocks } from '../meta.js';
import * as P from '../paper.js';
import '../art2.js';

const LETTERS = 'BOTTOM DOLLAR';
let picked = 'benny', rb = 0;

function charSelect() {
  checkUnlocks();
  const ids = Object.keys(CHARS);
  if (!M.unlocked.includes(picked)) picked = 'benny';
  rb = Math.min(rb, M.rb);
  const body = `<div class="chars">${ids.map(id => {
    const C = CHARS[id], ok = M.unlocked.includes(id);
    return `<button class="charc ${ok ? '' : 'locked'} ${id === picked ? 'sel' : ''}" data-id="${id}" ${ok ? '' : 'disabled'}><b>${ok ? C.name : '???'}</b><span>${ok ? C.quirk : `Locked. ${C.unlock}.`}</span></button>`;
  }).join('')}</div>
  ${M.rb > 0 ? `<p style="margin-top:10px">Difficulty: <select class="rbsel">${ROCK.slice(0, M.rb + 1).map((t, i) => `<option value="${i}" ${i === rb ? 'selected' : ''}>${t}</option>`).join('')}</select></p>` : '<p><small>Win a run to unlock Rock Bottom difficulty levels.</small></p>'}`;
  const start = () => { clearSave(); newRun({ char: picked, rb }); go('morning'); };
  const m = modal('Who are you?', body, [['Start', () => { if (hasSave()) { modal('Start over?', '<p>This replaces your current run.</p>', [['Start over', start, 'red'], ['Keep it', null, 'cream']]); } else start(); }, 'green'], ['Back', null, 'cream']]);
  const root = m;
  root.querySelectorAll('.charc').forEach(b => b.addEventListener('click', () => { picked = b.dataset.id; root.querySelectorAll('.charc').forEach(x => x.classList.toggle('sel', x === b)); }));
  const sel = root.querySelector('.rbsel'); if (sel) sel.addEventListener('change', () => { rb = +sel.value; });
  return m;
}
function scrapbook() {
  const n = Object.keys(M.scrap).length, total = Object.keys(REFS).length;
  const body = `<p>${n} of ${total} found. Some are in plain sight. Some you have to tap on.</p><div class="scroll">${Object.entries(GAMES_REF).map(([g, name]) => `<h4>${name}</h4>${Object.entries(REFS).filter(([, R]) => R.game === g).map(([id, R]) => `<p>${M.scrap[id] ? '\u2705 ' + R.name : `\u2B1C ??? <small>(${R.tier})</small>`}</p>`).join('')}`).join('')}</div>`;
  modal('Scrapbook', body, [['Close']]);
}
function hall() {
  const body = M.headlines.length ? `<p>Runs: ${M.runs} \u00B7 Wins: ${M.wins} \u00B7 Best chapter: ${CHAPTERS[M.bestCh].name} \u00B7 Bosses beaten: ${Object.keys(M.bosses).length}</p><div class="scroll">${M.headlines.map(h => `<p><b>${h.h}</b><br><small>${CHARS[h.char] ? CHARS[h.char].name : 'Benny'} \u00B7 ${h.win ? 'WON' : `chapter ${h.ch + 1}`} \u00B7 peak ${fmt(h.peak)}${h.rb ? ` \u00B7 Rock Bottom ${h.rb}` : ''}</small></p>`).join('')}</div>` : '<p>No headlines yet. Go make some news.</p>';
  modal('Hall of Headlines', body, [['Close']]);
}

scenes.title = {
  enter() {
    const box = at(el('div', 'pass'), 0, 0, 960, 540);
    const menu = at(el('div', '', '', box), 330, 260, 300);
    menu.style.cssText += 'display:flex;flex-direction:column;gap:10px;align-items:stretch';
    if (hasSave()) btn('Continue', () => { if (load()) go('morning', { resume: true }); }, { cls: 'big green', parent: menu, r: -1.5 });
    btn('New run', () => charSelect(), { cls: 'big', parent: menu, r: 1 });
    const row = el('div', 'row', '', menu); row.style.margin = '0';
    btn('How to play', () => modal('How to play', `
      <p>You have <b>$0.00</b> and a cardboard box. Climb <b>seven chapters</b>, from the alley behind Lucky\u2019s to the Riviera, then beat Thaddeus Vault on his island to become the richest man alive.</p>
      <p>Each chapter lasts a few days. Pay the <b>buy-in</b> on the last night to move up. Can\u2019t pay? The run is over.</p>
      <p><b>Days:</b> pick 2 stops on the street. Gigs, the pawn shop, Odd Todd\u2019s weird bets, a loan shark and a fortune teller.</p>
      <p><b>Nights:</b> gamble. Every game has a cheat. <b>Hold the red button</b> while nobody\u2019s looking. Watchers turn when you least expect it, and even a clean cheat raises your Heat.</p>`, [['Got it']]), { cls: 'cream small', parent: row, r: -0.5 });
    btn('Scrapbook', () => scrapbook(), { cls: 'cream small', parent: row, r: 0.5 });
    btn('Hall of Headlines', () => hall(), { cls: 'cream small', parent: menu, r: -0.5 });
    const snd = btn(sound.on ? 'Sound: on' : 'Sound: off', () => { setSound(!sound.on); snd.textContent = sound.on ? 'Sound: on' : 'Sound: off'; }, { cls: 'small cream' });
    at(snd, 830, 486);
    const mus = btn(sound.music ? 'Music: on' : 'Music: off', () => { setMusic(!sound.music); mus.textContent = sound.music ? 'Music: on' : 'Music: off'; }, { cls: 'small cream' });
    at(mus, 830, 440);
    if (canFullscreen()) {
      const label = () => isFullscreen() ? 'Exit full screen' : 'Full screen';
      const fs = btn(label(), () => { toggleFullscreen(); setTimeout(() => { fs.textContent = label(); }, 300); }, { cls: 'small cream' });
      at(fs, 650, 486);
    } else if (/iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone) {
      const tip = el('div', 'pass', 'Tip: tap Share \u2192 Add to Home Screen to play full screen');
      at(tip, 560, 456, 380); tip.style.cssText += 'color:#f6e9c9;font-size:15px;text-align:right';
    }
    const v = el('div', 'pass', `v${VERSION}${M.wins ? ` \u00B7 ${M.wins} win${M.wins > 1 ? 's' : ''}` : ''}`); at(v, 14, 512); v.style.cssText += 'color:#f6e9c9;font-size:13px';
  },
  draw(g, t) {
    P.nightSky(g, t);
    P.skyline(g, '#1e325a', 400, 'tsky');
    // Lucky's
    P.rect(g, 640, 200, 300, 220, '#d23c3c', 5, 'tcas');
    P.poly(g, 620, 160, [[0, 50], [160, 0], [320, 50]], '#a52a3a', 4, 'tcasr');
    P.rect(g, 670, 230, 240, 56, '#ffd84a', 4, 'tban');
    P.text(g, "LUCKY'S", 790, 260, { size: 46, col: '#2c1a2a' });
    for (let i = 0; i < 10; i++) P.oval(g, 676 + i * 26, 300, 6, 6, (i + Math.floor(t * 5)) % 2 ? '#fff6c4' : '#e58a3a', 2, 'tb');
    P.rect(g, 750, 330, 80, 90, '#ffe9a6', 3, 'tdoor');
    P.rect(g, 0, 420, 960, 120, '#8a8f98', 3, 'twalk');
    P.rect(g, 0, 478, 960, 62, '#5b5f6b', 3, 'tcurb');
    // the box
    P.rect(g, 40, 360, 120, 62, '#c9965b', 4, 'tbox');
    // trophies on the box, one per boss beaten
    Object.keys(M.bosses).slice(0, 8).forEach((k, i) => P.star(g, 52 + i * 14, 350, 7, 3, '#ffd84a', 1));
    P.poly(g, 30, 350, [[0, 12], [70, 0], [60, 14]], '#b5824b', 3, 'tflap');
    P.text(g, 'HOME', 100, 392, { size: 20, col: '#6b4a2a', rot: -0.05 });
    const st = P.stopT(t), x = 200 + (st * 40) % 420;
    P.benny(g, x, 470, { walk: true, step: Math.floor(t * 6) % 2, scale: 0.9 });
    P.pigeon(g, 600 - (st * 25) % 500, 470, { dir: -1, peck: Math.floor(t * 4) % 3 === 0 });
    // title letters
    [...LETTERS].forEach((ch, i) => {
      if (ch === ' ') return;
      const x = 168 + i * 52, y = 120 + P.hj(i, t) * 3, rot = (i % 2 ? 0.07 : -0.06) + P.hj(i + 7, t) * 0.03;
      g.save(); g.translate(x, y); g.rotate(rot);
      P.rect(g, -24, -32, 48, 64, i < 6 ? '#f6e9c9' : '#ffd84a', 5, 'tl' + (i % 3));
      P.text(g, ch, 0, 2, { size: 50 });
      g.restore();
    });
    P.text(g, 'From a cardboard box to the richest man alive', 480, 200, { size: 26, col: '#f6e9c9', stroke: '#1e325a', sw: 6 });
    P.grainOver(g, 0.06);
  },
};
