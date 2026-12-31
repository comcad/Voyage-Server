/**
 * Database: phpMyAdmin, in the page. It logs in to the database by itself (DB_USER and DB_PASS in docker-compose.yml);
 * only somebody signed in here gets to it. It is light or dark as this page is (the browser's setting), or as chosen here.
 */
import { h, fill } from './ui.js';
import { api } from './api.js';

const HOME = '/database/index.php?route=/database/structure&db=voyage';

const KEY = 'voyage-admin-db-look';
const LOOKS = [['', 'Like this page'], ['light', 'Light'], ['dark', 'Dark']];
const night = matchMedia('(prefers-color-scheme: dark)');

function look() {
  let v = '';
  try { v = localStorage.getItem(KEY) || ''; } catch { /* not kept then */ }
  return LOOKS.some(([id]) => id === v) ? v : '';
}
/** phpMyAdmin reads the look from this cookie (docker/phpmyadmin.php) for each page it makes. */
function tell(v = look()) {
  const dark = v ? v === 'dark' : night.matches;
  document.cookie = `voyage_db_look=${dark ? 'dark' : 'light'}; path=/database/; max-age=31536000; SameSite=Strict`;
  return dark;
}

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
    const frame = h('iframe', { class: `db-frame${tell() ? ' dark' : ''}`, src: HOME, title: 'phpMyAdmin' });
    const wear = (v) => {
      const dark = tell(v);
      if (frame.classList.toggle('dark', dark) === shown) return;
      shown = dark;
      try { const at = frame.contentWindow.location; if (at.pathname.startsWith('/database/')) at.replace(at.href.split('#')[0]); else frame.src = HOME; } catch { frame.src = HOME; }
    };
    let shown = frame.classList.contains('dark');
    // the browser's own change of light and dark: the page open now stays (something may be typed in it), the next one follows
    night.addEventListener('change', () => { if (!look()) { shown = null; tell(); } });
    const pick = h('select', { 'aria-label': 'Light or dark', onchange: () => { try { localStorage.setItem(KEY, pick.value); } catch { /* for this visit only */ } wear(pick.value); } },
      LOOKS.map(([id, name]) => h('option', { value: id, selected: id === look() }, name)));
    fill(host,
      h('div', { class: 'db-bar' }, h('span', null, 'Logged in as ', h('strong', null, about.user)),
        h('span', { class: 'muted' }, 'Players who are online are saved over what you change here: edit theirs while they are logged out. Shops, drops and the like are read again after a restart.'),
        h('label', null, 'Look', pick),
        h('a', { href: HOME, target: '_blank', rel: 'noopener' }, 'Open in its own tab')),
      frame);
  }
  return { show };
}
