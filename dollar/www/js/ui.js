// DOM helpers for the UI layer that sits over the canvas, in stage pixels.
import { ui, sfx, ticks } from './core.js';
import { G, RELICS, RARITY, fmt, cents, nice } from './state.js';
import { onFind } from './meta.js';
import { icon } from './paper.js';

export function el(tag, cls, html, parent = ui) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  parent.appendChild(e);
  return e;
}
export function at(e, x, y, w, h) {
  e.style.position = 'absolute'; e.style.left = x + 'px'; e.style.top = y + 'px';
  if (w != null) e.style.width = w + 'px';
  if (h != null) e.style.height = h + 'px';
  return e;
}
export function btn(label, onClick, { cls = '', parent = ui, r } = {}) {
  const b = el('button', 'btn ' + cls, label, parent);
  b.type = 'button';
  if (r != null) b.style.setProperty('--r', r + 'deg');
  b.addEventListener('click', e => { if (b.disabled) return; sfx('click'); onClick(e); });
  return b;
}
export function toast(msg, { cls = '', ms = 1200 } = {}) {
  const e = el('div', 'toast pass ' + cls, msg);
  setTimeout(() => e.remove(), ms);
  return e;
}
export function float(txt, x, y, col = '#5bbf6a') {
  const e = el('div', 'float pass', txt); at(e, x, y); e.style.color = col;
  setTimeout(() => e.remove(), 1300);
}
/** A paper card dialog. buttons: [[label, fn, cls]]; fn may return false to keep it open. */
export function modal(title, body, buttons = [['OK']], { icon: ic } = {}) {
  const wrap = el('div', 'modal');
  const c = el('div', 'card', '', wrap);
  c.style.setProperty('--r', (Math.random() * 2 - 1).toFixed(1) + 'deg');
  if (ic) el('img', 'micon', null, c).src = ic;
  if (title) el('h2', '', title, c);
  if (body) el('div', 'mbody', body, c);
  const row = el('div', 'row', '', c);
  for (const [label, fn, cls] of buttons) btn(label, () => { if (fn && fn() === false) return; wrap.remove(); }, { cls: cls || '', parent: row });
  return wrap;
}
export function relicHTML(id) {
  const R = RELICS[id];
  return `<div class="relic r-${R.rar}"><img src="${icon(R.icon)}" alt=""><div><b>${R.name}</b><small>${RARITY[R.rar].name}</small><p>${R.desc}</p></div></div>`;
}
export function showRelic(id) {
  const R = RELICS[id];
  modal(R.name, `<p class="rar r-${R.rar}">${RARITY[R.rar].name} · ${RARITY[R.rar].note}</p><p>${R.desc}</p>`, [['Close']], { icon: icon(R.icon) });
}
/** A button you have to hold down. Calls onDone when the hold completes. */
export function holdBtn(label, dur, { parent = ui, cls = '', onStart, onDone, onCancel } = {}) {
  const b = el('button', 'btn hold ' + cls, label, parent);
  b.type = 'button';
  let h = null;
  const reset = () => { h = null; b.style.setProperty('--p', 0); b.classList.remove('holding'); };
  b.addEventListener('pointerdown', e => {
    e.preventDefault(); if (b.disabled || h) return;
    h = { t: 0 }; b.classList.add('holding');
    try { b.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (onStart) onStart();
  });
  const cancel = () => { if (h) { reset(); if (onCancel) onCancel(); } };
  b.addEventListener('pointerup', cancel);
  b.addEventListener('pointercancel', cancel);
  ticks.push(dt => {
    if (!h) return;
    h.t += dt; b.style.setProperty('--p', Math.min(1, h.t / dur));
    // a rising tone while you hold: the longer you hold, the tenser it gets
    h.k = (h.k || 0) + dt; if (h.k > 0.075) { h.k = 0; sfx('tension', { pitch: 1 + Math.min(1, h.t / dur) * 2.2 }); }
    if (h.t >= dur) { reset(); onDone(); }
  });
  return { el: b, holding: () => !!h, stop: reset };
}
/** Stake picker: chips that add to the stake, plus half, max and clear. Chip sizes follow the table max. */
export function betPicker(parent, { max, min = 1, start, onChange } = {}) {
  const box = el('div', 'bet', '', parent);
  const show = el('div', 'stake', '', box);
  const chips = el('div', 'chips', '', box);
  let v = 0;
  const cap = () => Math.max(0, Math.min(max(), G.run.cash));
  const set = n => { v = Math.max(0, Math.min(cap(), Math.round(n))); show.innerHTML = `Bet <b>${cents(v)}</b><small>${min > 1 ? `min ${cents(min)} \u00B7 ` : ''}max ${cents(max())}</small>`; if (onChange) onChange(v); };
  const m = max(), steps = [...new Set([nice(m / 100), nice(m / 20), nice(m / 5)])];
  if (m <= 200) steps.splice(0, steps.length, 1, 5, 25, 100);
  for (const n of steps) btn('+' + cents(n), () => { sfx('chip', { vol: 0.6, pitch: 0.9 + Math.random() * 0.2 }); set(v + n); }, { cls: 'chip', parent: chips });
  btn('Half', () => set(Math.max(min, Math.floor(G.run.cash / 2))), { cls: 'chip cream', parent: chips });
  btn('Max', () => { sfx('chip'); sfx('chip', { at: 0.06, pitch: 1.1 }); set(cap()); }, { cls: 'chip cream', parent: chips });
  btn('Clear', () => set(0), { cls: 'chip cream', parent: chips });
  set(Math.min(start ?? Math.max(min, nice(m / 20)), cap()));
  return { get value() { return v; }, set, refresh: () => set(v), el: box, min };
}
/** A small banner along the top, for scrapbook finds and other asides. */
export function note(msg, ms = 2200) {
  const e = el('div', 'note pass', msg);
  setTimeout(() => e.remove(), ms);
  return e;
}
onFind(msg => note(msg));
/** An invisible tap target over part of the canvas (for hidden references). */
export function hotspot(x, y, w, h, fn) {
  const b = el('button', 'hotspot'); b.type = 'button'; b.setAttribute('aria-label', 'Something interesting');
  at(b, x, y, w, h); b.addEventListener('click', fn);
  return b;
}
export { fmt, cents };
