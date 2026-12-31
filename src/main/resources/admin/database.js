/**
 * Database: phpMyAdmin, in the page. It logs in to the database by itself (DB_USER and DB_PASS in docker-compose.yml);
 * only somebody signed in here gets to it.
 */
import { h, fill } from './ui.js';
import { api } from './api.js';

const HOME = '/database/index.php?route=/database/structure&db=voyage';

export function databaseTab(host) {
  let there = false;
  async function show() {
    if (there) return;
    let about;
    try { about = await api('/database'); } catch (e) { fill(host, h('p', { class: 'error', role: 'alert' }, e.message), h('div', null, h('button', { type: 'button', onclick: show }, 'Try again'))); return; }
    if (!about.there) {
      fill(host, h('section', { class: 'card' }, h('h2', null, 'Database'), h('p', null, about.why), h('p', { class: 'muted' }, `The server is logged in to ${about.url} as ${about.user}.`), h('div', null, h('button', { type: 'button', onclick: show }, 'Try again'))));
      return;
    }
    there = true;
    const frame = h('iframe', { class: 'db-frame', src: HOME, title: 'phpMyAdmin' });
    fill(host,
      h('div', { class: 'db-bar' }, h('span', null, 'Logged in as ', h('strong', null, about.user)),
        h('span', { class: 'muted' }, 'Players who are online are saved over what you change here: edit theirs while they are logged out. Shops, drops and the like are read again after a restart.'),
        h('a', { href: HOME, target: '_blank', rel: 'noopener' }, 'Open in its own tab')),
      frame);
  }
  return { show };
}
