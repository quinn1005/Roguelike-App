// Bottom Dollar: entry point.
import { start, hooks } from './core.js';
import { music } from './audio.js';
import * as fx from './fx.js';
import { G } from './state.js';
import './art2.js';
import './scenes/title.js';
import './scenes/day.js';
import './scenes/gigs.js';
import './scenes/places.js';
import './scenes/bets.js';
import './scenes/night.js';
import './scenes/games.js';
import './scenes/races.js';
import './scenes/cards.js';
import './scenes/tables.js';
import './scenes/machines.js';
import './scenes/island.js';

// the soundtrack follows you around: a song per chapter's venue, a lazy one on the street
const VENUE_SONG = ['alley', 'backroom', 'bingo', 'casino', 'riverboat', 'strip', 'riviera'];
const STREET = ['morning', 'street', 'pawn', 'truck', 'todd', 'qb', 'shark', 'teller', 'event'];
const NIGHT = ['sleep', 'chapter', 'buyin'];
hooks.scene = (name, p) => {
  const r = G.run;
  fx.mood({ gold: 0, red: 0 });
  if (name === 'title' || name === 'end') { music.play('title'); music.base(0.55); return; }
  if (NIGHT.includes(name)) { music.play('night'); music.base(0.2); return; }
  if (STREET.includes(name) || name.startsWith('gig_') || (name === 'bet' && p.back !== 'private')) { music.play('street'); music.base(name.startsWith('gig_') ? 0.5 : 0.3); return; }
  if (!r) return;
  if (name === 'island' || p.vault) { music.play('island'); music.base(0.6); return; }
  music.play(VENUE_SONG[r.chapter] || 'casino');
  music.base(name === 'venue' ? 0.35 : p.boss ? 0.7 : 0.5);
};

document.fonts.load('40px Chewy').then(() => document.fonts.load('700 16px Nunito')).catch(() => {}).finally(() => start('title'));
