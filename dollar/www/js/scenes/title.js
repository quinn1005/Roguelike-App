// Title screen.
import { scenes, go, sound, setSound, canFullscreen, isFullscreen, toggleFullscreen } from '../core.js';
import { G, newRun, hasSave, load, clearSave } from '../state.js';
import { el, btn, at, modal } from '../ui.js';
import { VERSION } from '../version.js';
import * as P from '../paper.js';

const LETTERS = 'BOTTOM DOLLAR';

scenes.title = {
  enter() {
    const box = at(el('div', 'pass'), 0, 0, 960, 540);
    const menu = at(el('div', '', '', box), 330, 300, 300);
    menu.style.cssText += 'display:flex;flex-direction:column;gap:12px;align-items:stretch';
    if (hasSave()) btn('Continue', () => { if (load()) go('morning', { resume: true }); }, { cls: 'big green', parent: menu, r: -1.5 });
    btn('New run', () => {
      const start = () => { newRun(); go('morning'); };
      if (hasSave()) modal('Start over?', '<p>This replaces your current run.</p>', [['Start over', () => { clearSave(); start(); }, 'red'], ['Keep it', null, 'cream']]);
      else start();
    }, { cls: 'big', parent: menu, r: 1 });
    btn('How to play', () => modal('How to play', `
      <p>You have <b>$0.00</b> and <b>5 days</b>. By the end of night 5 you need <b>$10</b> for the cover charge at the bar. That\u2019s chapter 1.</p>
      <p><b>Days:</b> pick 2 stops on the street. Gigs earn pocket change, the pawn shop sells pocket junk (relics), Odd Todd takes weird bets.</p>
      <p><b>Nights:</b> gamble in the alley behind Lucky\u2019s. Every game has a cheat. <b>Hold the red button</b> while nobody\u2019s looking. Watchers turn when you least expect it, and even a clean cheat raises your Heat.</p>`, [['Got it']]), { cls: 'cream', parent: menu, r: -0.5 });
    const snd = btn(sound.on ? 'Sound: on' : 'Sound: off', () => { setSound(!sound.on); snd.textContent = sound.on ? 'Sound: on' : 'Sound: off'; }, { cls: 'small cream' });
    at(snd, 830, 486);
    if (canFullscreen()) {
      const label = () => isFullscreen() ? 'Exit full screen' : 'Full screen';
      const fs = btn(label(), () => { toggleFullscreen(); setTimeout(() => { fs.textContent = label(); }, 300); }, { cls: 'small cream' });
      at(fs, 650, 486);
    } else if (/iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone) {
      const tip = el('div', 'pass', 'Tip: tap Share \u2192 Add to Home Screen to play full screen');
      at(tip, 560, 456, 380); tip.style.cssText += 'color:#f6e9c9;font-size:15px;text-align:right';
    }
    const v = el('div', 'pass', `v${VERSION} · Chapter 1 prototype`); at(v, 14, 512); v.style.cssText += 'color:#f6e9c9;font-size:13px';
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
