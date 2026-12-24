// The Island: Thaddeus Vault's three-round gauntlet. Win two rounds to become the richest man alive.
// Find a hidden reference from each of the other four games in one run and some old friends turn up
// to let you replay a lost round.
import { scenes, go, sfx } from '../core.js';
import { G, save, fmt, chance, shuffle, ISLAND, character } from '../state.js';
import { el, btn, at, modal } from '../ui.js';
import { hud } from '../hud.js';
import { venueBg } from '../venues.js';
import { crossover } from '../meta.js';
import * as P from '../paper.js';

const ROUNDS = { shell: 'The golden shell game', dice: 'Dice with solid gold dice', blackjack: 'Blackjack from a gold shoe', baccarat: 'Baccarat on the beach', vpoker: 'A video poker duel', poker: 'Heads-up poker' };
const VAULT_RELICS = [
  ['The Monocle of Scrutiny', 'Every watcher on the island is sharper.'],
  ['Solid Gold Dice', 'Vault\u2019s dice roll a little better for Vault.'],
  ['The Infinite Wallet', 'Vault never runs out. You only have to win.'],
];

scenes.island = {
  enter({ result } = {}) {
    const r = G.run;
    if (!r.island) {
      const pool = Object.keys(ROUNDS).filter(k => !(k === 'poker' && r.char === 'mae'));
      r.island = { games: shuffle(pool).slice(0, 3), round: 0, wins: 0, losses: 0, replay: crossover(), log: [] };
      save();
      this.intro(); return;
    }
    const I = r.island;
    if (result !== undefined) {
      const g = I.games[I.round];
      if (!result && I.replay) {
        I.replay = false; save();
        modal('Old friends', '<p>A cat named Meatball, a cactus holding a cracked phone, an arcade cabinet on a hand truck and an old man with a slab walk up the beach. \u201CWe\u2019ve seen him cheat,\u201D says the cabinet, somehow. Vault agrees to replay the round.</p>', [['Replay it', () => go(g, { vault: { round: I.round } }), 'green']]);
        return;
      }
      I.log.push(result); if (result) I.wins++; else I.losses++; I.round++;
      save();
    }
    if (I.wins >= 2) { r.ended = 'win'; r.peak = Math.max(r.peak, ISLAND.vaultFortune + r.cash); save(); sfx('win'); go('end', { win: true }); return; }
    if (I.losses >= 2) { save(); go('end', { win: false }); return; }
    this.board();
  },
  intro() {
    const body = `<p>Thaddeus Vault meets you on the dock in a gold bathrobe. \u201CSo you\u2019re the one buying up my newspapers. Three games. Win two and you can have it all: the island, the fortune, the title. Lose two and you can have the ferry ride home.\u201D</p>
      <p><b>His pocket relics:</b></p>${VAULT_RELICS.map(([n, d]) => `<p>\u2022 <b>${n}</b>: ${d}</p>`).join('')}
      ${G.run.island.replay ? '<p><i>You have a feeling some old friends are nearby\u2026</i></p>' : ''}`;
    modal('The Island', body, [['Let\u2019s play', () => this.board(), 'green']]);
    this.board();
  },
  board() {
    const r = G.run, I = r.island;
    document.querySelectorAll('.isl').forEach(e => e.remove());
    hud();
    const c = at(el('div', 'card isl', `<h2>Vault\u2019s gauntlet</h2><p>Win two of three rounds. Nothing is staked: it\u2019s all or nothing.</p>
      ${I.games.map((g, i) => `<p>${i < I.round ? (I.log[i] ? '\u2705' : '\u274C') : i === I.round ? '\u27A1\uFE0F' : '\u2B1C'} Round ${i + 1}: ${ROUNDS[g]}</p>`).join('')}
      <p><small>Score: you ${I.wins} \u2013 ${I.losses} Vault</small></p>`), 40, 80, 420);
    c.style.setProperty('--r', '-1deg');
    const row = el('div', 'row', '', c);
    btn(`Play round ${I.round + 1}`, () => go(I.games[I.round], { vault: { round: I.round } }), { cls: 'big green', parent: row });
  },
  draw(g, t) {
    venueBg(g, t, 'island');
    P.person(g, 760, 470, { tag: 'vault', coat: '#f2c94c', hat: 'fedora', hatCol: '#1a1a1a', skin: '#f0c8a8', mustache: '#d8d8d8', scale: 1.3, dir: -1, arm: -1.2 + Math.sin(t * 2) * 0.2 });
    P.benny(g, 560, 480, { scale: 1, ...character().look });
    P.text(g, `Vault\u2019s fortune: ${fmt(ISLAND.vaultFortune)}`, 700, 70, { size: 22, col: '#fff', stroke: P.INK, sw: 5 });
  },
};
