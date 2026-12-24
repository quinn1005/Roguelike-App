// The top bar: cash, energy, day, buy-in progress, and (at night) hours and Heat. Pockets on the right.
import { ticks } from './core.js';
import { G, RELICS, fmt, heatLevel, buyInCost } from './state.js';
import { el, showRelic, modal } from './ui.js';
import { icon } from './paper.js';

export function hud({ heat = false, hours = false, stops = false } = {}) {
  const r = G.run;
  const box = el('div', 'hud pass');
  const cash = el('div', 'tag cash', '', box);
  const en = el('div', 'tag pips', '', box);
  const day = el('div', 'tag day', '', box);
  const dl = el('div', 'tag dl', '<span></span><div class="bar"><i></i></div>', box);
  const st = stops ? el('div', 'tag small', '', box) : null;
  const hr = hours ? el('div', 'tag small', '', box) : null;
  const ht = heat ? el('div', 'tag heat', '<span></span><div class="thermo"><i></i></div>', box) : null;
  const pk = el('div', 'pockets');
  let sig = '';
  function up() {
    const s = [r.cash, r.energy, r.day, r.chapter, r.stops, r.hours, Math.round(r.heat), r.relics.join(), r.mints, r.pockets].join('|');
    if (s === sig) return;
    sig = s;
    cash.textContent = fmt(r.cash);
    en.innerHTML = [...Array(r.maxEnergy)].map((_, i) => `<i class="${i < r.energy ? 'on' : ''}"></i>`).join('');
    en.title = `Energy ${r.energy} of ${r.maxEnergy}`;
    day.textContent = `Ch ${r.chapter + 1} \u00B7 Day ${r.day}/${r.days}`;
    const bi = buyInCost();
    dl.querySelector('span').textContent = `Buy-in ${fmt(bi)}`;
    dl.querySelector('i').style.width = Math.min(100, r.cash / bi * 100) + '%';
    if (st) st.textContent = `${r.stops} stop${r.stops === 1 ? '' : 's'} left`;
    if (hr) hr.textContent = `${r.hours} h left`;
    if (ht) { ht.querySelector('span').textContent = 'Heat: ' + heatLevel(r.heat); ht.querySelector('i').style.width = r.heat + '%'; ht.classList.toggle('hot', r.heat >= 50); }
    pk.innerHTML = ''; pk.classList.toggle('many', r.pockets + (r.mints ? 1 : 0) > 5);
    for (let i = 0; i < r.pockets; i++) {
      const id = r.relics[i];
      const b = el('button', 'pocket' + (id ? ' r-' + RELICS[id].rar : ''), id ? `<img src="${icon(RELICS[id].icon)}" alt="${RELICS[id].name}">` : '', pk);
      b.type = 'button';
      if (id) b.onclick = () => showRelic(id); else b.onclick = () => modal('Empty pocket', '<p>Find pocket junk at the pawn shop, from strangers, or by beating a boss.</p>');
    }
    if (r.mints) {
      const m = el('button', 'pocket mints', `<img src="${icon('mint')}" alt="Fortune Mints"><b>${r.mints}</b>`, pk);
      m.onclick = () => modal('Fortune Mints', '<p>Each one cancels your next losing bet. They come from the Last Stop Diner truck.</p>', [['Close']], { icon: icon('mint') });
    }
  }
  up(); ticks.push(up);
  return up;
}
