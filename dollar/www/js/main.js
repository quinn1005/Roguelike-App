// Bottom Dollar: entry point.
import { start } from './core.js';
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

document.fonts.load('40px Chewy').then(() => document.fonts.load('700 16px Nunito')).catch(() => {}).finally(() => start('title'));
