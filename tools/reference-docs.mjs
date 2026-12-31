/**
 * Writes the reference pages of docs/ from the code, so they say what it does:
 *   docs/SETTINGS.md          every setting of config.yaml, with its note and default
 *   docs/COMMANDS.md          every chat command, by GM level
 *   docs/SCRIPT-FUNCTIONS.md  every function a script can call
 * Run it from the repository's folder after changing any of them:  node tools/reference-docs.mjs
 * (`node tools/reference-docs.mjs <config.yaml>` takes the settings from another copy of the file.)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const JAVA = 'src/main/java/';
const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\s+/g, ' ').trim();
const MADE = '<!-- Written by tools/reference-docs.mjs from the code: change it there, not here. -->\n';

// ---------------------------------------------------------------- settings
/** What config.yaml says nothing of itself, or says at length. */
const SAID = {
  AUTHENTICATED_CLIENT: 'Only your own Voyage-Client may connect: every connection has to send `CLIENT_KEY` first, which its relay does with `Server.AuthenticatedClient` and `Server.ClientKey` in its `client.conf`. The original client, copies of the web client hosted elsewhere, bots and tools can then not connect. Change the key on both sides together and restart both; keep it long and random. With this on and no key, nobody can connect. Someone turned away sees "This client is not made for this server."',
  GMSERVER: 'Nothing looks at it', MAP_DAMAGE_OVERTIME_COUNT: 'How many of those intervals pass between two losses of HP, on a map that doesn\'t say itself',
  DB_HOST: 'Where the database is. With Docker, `docker-compose.yml` says it',
  DB_USER: 'Its user. With Docker, `docker-compose.yml` says it', DB_PASS: 'Its password. With Docker, `docker-compose.yml` says it',
  SHUTDOWNHOOK: 'Save everything and log everyone out when the server is stopped from outside', USE_MTS: 'The Player Shop (MTS), where players sell to each other', USE_FAMILY_SYSTEM: 'Families', USE_DUEY: 'Duey, who delivers parcels',
  USE_MAXRANGE_ECHO_OF_HERO: 'Echo of Hero reaches the whole map', USE_REFRESH_RANK_MOVE: 'The arrows beside a rank (up or down) start over each time the ranking is made', TIMEZONE: 'The time zone the server lives in, by name, such as `America/New_York`',
  EXP_SPLIT_COMMON_MOD: 'How much of a monster\'s EXP is split among the party by level', EXP_SPLIT_MVP_MOD: 'How much of it goes to who did the most damage', CREATE_GUILD_COST: 'Mesos to found a guild', CHANGE_EMBLEM_COST: 'Mesos to change its emblem',
  EXPAND_GUILD_BASE_COST: 'Mesos to make room for more members, the first time', EXPAND_GUILD_TIER_COST: 'What that goes up by each time', EXPAND_GUILD_MAX_COST: 'The most it ever costs', PET_AUTOMP_RATIO: 'As above, for MP',
  EVENT_END_TIMESTAMP: 'Until when `PQ_BONUS_EXP_RATE` counts, as a Unix time in milliseconds', MINIMUM_GM_LEVEL_TO_TRADE: 'From which level a GM can trade with players', MINIMUM_GM_LEVEL_TO_USE_STORAGE: 'From which level a GM can use the storage',
  MINIMUM_GM_LEVEL_TO_USE_DUEY: 'From which level a GM can send parcels', MINIMUM_GM_LEVEL_TO_DROP: 'From which level a GM can drop items and mesos', USE_DEBUG_SHOW_PACKET: 'Writes every packet, in and out, to the console',
  NPCS_SCRIPTABLE: 'NPCs that have no script by the game\'s own files but have one in `scripts/npc`: the number, and the words to click. Used with `USE_NPCS_SCRIPTABLE`',
};
const noteOf = (r) => SAID[r.key] || r.note.replace(/\s*(Thanks to|Suggestion thanks to|thanks to)\b.*$/i, '');
function settings() {
  const lines = (process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : read('config.yaml')).split(/\r?\n/);
  const from = lines.findIndex((l) => /^server:/.test(l)), sections = [];
  let now = null, last = null, ahead = null;   // ahead: the note that stands over a setting of its own (AUTHENTICATED_CLIENT)
  for (const l of lines.slice(from + 1)) {
    let m;
    if (!l.trim()) { last = null; continue; }
    if ((m = l.match(/^\s*#+\s?(.*)$/))) {
      // a comment on its own line: a new section, unless it goes on with the note of the setting above it
      if (last && (/^\s{12,}#/.test(l) || m[1].length > 80)) { last.note += ` ${m[1].trim()}`; continue; }
      if (/^[A-Z_]{6,} - /.test(m[1])) { ahead = m[1].replace(/^[A-Z_]+ - /, '').trim(); continue; }
      if (ahead !== null) { ahead += ` ${m[1].trim()}`; continue; }
      if (now && !now.rows.length) now.intro += ` ${m[1].trim()}`; else { now = { name: m[1].trim(), intro: '', rows: [] }; sections.push(now); }
      continue;
    }
    if ((m = l.match(/^\s+([A-Z][A-Z0-9_]*):\s*("(?:[^"\\]|\\.)*"|[^#]*?)\s*(?:#+\s*(.*))?$/))) {
      if (!now) { now = { name: 'Settings', intro: '', rows: [] }; sections.push(now); }
      last = { key: m[1], value: m[2].trim(), note: [ahead, (m[3] || '').trim()].filter(Boolean).join(' ') };
      if (!last.value && lines[lines.indexOf(l) + 1]?.match(/^\s{6,}/)) last.value = 'a list';
      ahead = null;
      now.rows.push(last);
    }
  }
  const world = [], w0 = lines.findIndex((l) => /^\s+- flag:/.test(l));
  for (const l of lines.slice(w0, w0 + 14)) { const m = l.match(/^\s+(?:- )?([a-z_]+):\s*([^#]*?)\s*(?:#(.*))?$/); if (!m) break; world.push([m[1], m[2], m[3] || '']); }
  const said = { flag: 'The mark beside its name: 0 none, 1 event, 2 new, 3 hot', server_message: 'What scrolls along the top of the screen in the game', event_message: 'What the world says of itself on the list of worlds', why_am_i_recommended: 'What it says when it is recommended', channels: 'How many channels it has', exp_rate: 'EXP is given this many times over', meso_rate: 'So are mesos', drop_rate: 'How many times likelier drops are' };
  const n = sections.reduce((a, s) => a + s.rows.length, 0);
  return `# Settings of the server\n\n${MADE}
\`config.yaml\` has every setting of the game server: ${n} of them, besides the worlds. Change one in the file, or on the **Server** tab of the [admin page](ADMIN-PAGE.md), which keeps the file's notes and leaves a copy of how it was in \`config.yaml.before-admin\`. **The server reads the file as it starts, so restart it after a change.**

What belongs to your machine and not to the game (where the assets are, passwords, ports) is in \`.env\` and \`docker-compose.yml\` when you use Docker: see [Installing](INSTALL.md#settings-of-the-machine). Those win over the same settings here.

- A switch is \`true\` or \`false\`.
- Text stands in double quotes: \`"voyage"\`.
- Times are in milliseconds unless the note says otherwise: 1000 is a second, 60000 a minute.
- The notes are the file's own, a few of them older than this server.

## Worlds

Under \`worlds:\`, one block for each world, in order. \`WORLDS\` below says how many of them are opened. A value a world doesn't have is 1.

| Key | Scania, as it comes | What it is |
|---|---|---|
${world.map(([k, v, c]) => `| \`${k}\` | \`${cell(v)}\` | ${cell(c.replace(/^NOTE:\s*/, '') || said[k] || '')} |`).join('\n')}

Each world needs the ports of its channels opened: world 1 has 7575 and up, world 2 has 7675 and up, and so on.

${sections.filter((s) => s.rows.length).map((s) => `## ${s.name.replace(/ Configurations?$/, '').replace(/^Any NPC ids.*/, 'NPCs with scripts').replace(/^Login timeout by.*/, 'Login timeout').replace(/[.:]$/, '')}\n\n${s.intro.trim() ? `${cell(s.intro)}\n\n` : ''}| Setting | As it comes | What it does |\n|---|---|---|\n${s.rows.map((r) => `| \`${r.key}\` | \`${cell(r.value) || '""'}\` | ${cell(noteOf(r))} |`).join('\n')}`).join('\n\n')}
`;
}

// ---------------------------------------------------------------- commands
/** How the commands are typed that don't say it themselves when typed wrong. */
const TYPED = {
  gacha: '<gachapon>', gm: '<message>', reportbug: '<message>', str: '[<points>]', dex: '[<points>]', int: '[<points>]', luk: '[<points>]', whatdropsfrom: '<monster>', whodrops: '<item>', bomb: '[<playername>]',
  clearsavelocs: '[<playername>]', mobskill: '<skill> <level>', checkdmg: '<playername>', healperson: '<playername>', hurt: '<playername>', notice: '<message>', startevent: '[<players>]', cake: '[<HP>]',
  pmobremove: '[<mobid>]', pnpcremove: '[<npcid>]', servermessage: '<message>', clearquest: '<questid>',
};
function commands() {
  const src = read(`${JAVA}client/command/CommandsExecutor.java`), levels = new Map();
  for (const m of src.matchAll(/^\s*addCommand\((?:new String\[\]\{([^}]*)\}|"([^"]+)")(?:,\s*(\d))?,\s*(\w+)\.class\)/gm)) {
    const names = m[1] ? [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]) : [m[2]], lv = Number(m[3] || 0);
    if (!levels.has(lv)) levels.set(lv, []);
    levels.get(lv).push({ names, cls: m[4] });
  }
  const files = {};
  const dir = path.join(ROOT, JAVA, 'client/command/commands');
  for (const d of fs.readdirSync(dir)) for (const f of fs.readdirSync(path.join(dir, d))) files[f.replace('.java', '')] = fs.readFileSync(path.join(dir, d, f), 'utf8');
  const about = (c) => {
    const s = files[c.cls] || '', what = s.match(/setDescription\("((?:[^"\\]|\\.)*)"\)/)?.[1].replace(/\\"/g, '"') || '';
    const how = [...s.matchAll(/[Ss]yntax:\s*((?:[^"\\]|\\.)*)"/g)].map((x) => x[1].replace(/\\"/g, '"').replace(/\\r|\\n|#[a-z]/g, '').replace(/\s+\((?![a-z]+\|).*$/, '').replace(/\. .*$/, '').trim()).filter(Boolean);
    return [what, [...new Set(how)]];
  };
  const names = { 0: 'Everyone', 1: 'GM level 1', 2: 'GM level 2', 3: 'GM level 3', 4: 'GM level 4', 5: 'GM level 5', 6: 'GM level 6' };
  const all = [...levels.values()].flat().length;
  return `# Chat commands\n\n${MADE}
Typed into the chat line of the game. There are ${all}. Players' commands begin with \`@\`, those of a GM with \`!\`. A GM can use every command of the levels below too, and **@help** lists what you can use.

What stands in \`<...>\` is for you to fill in, without the brackets. What stands in \`[...]\` can be left out.

## Who is a GM

The GM level is a character's, from 0 (a player) to 6. **Admin**, the character of the account made on the first start, has 6. To change someone's:

- on the [admin page](ADMIN-PAGE.md), **Players**, **GM level**, at once for a player in the game;
- in the game, \`!setgmlevel <player> <level>\`, for a GM of level 6;
- in the database, \`gm\` in the table \`characters\`, while the player is logged out.

A GM below level 4 can't trade with players, drop anything or use the storage and Duey: \`MINIMUM_GM_LEVEL_TO_...\` in [config.yaml](SETTINGS.md#gm-security) says from which level.

${[...levels].sort((a, b) => a[0] - b[0]).map(([lv, list]) => `## ${names[lv]}\n\n| Command | What it does | How it is typed |\n|---|---|---|\n${list.map((c) => { const [what, said] = about(c), h = lv ? '!' : '@', how = said.length ? said : TYPED[c.names[0]] ? [`${h}${c.names[0]} ${TYPED[c.names[0]]}`] : []; return `| ${c.names.map((n) => `\`${h}${n}\``).join(', ')} | ${cell(what)} | ${how.map((x) => `\`${x.replace(/\|/g, '\\|')}\``).join('<br>') || ''} |`; }).join('\n')}`).join('\n\n')}

## Adding one

A command is a class in \`src/main/java/client/command/commands/gm<level>/\`, and a line in \`CommandsExecutor.java\` that says its name and its level:

\`\`\`java
public class HelloCommand extends Command {
    {
        setDescription("Say hello.");
    }

    @Override
    public void execute(Client c, String[] params) {
        c.getPlayer().yellowMessage("Hello, " + c.getPlayer().getName() + "!");
    }
}
\`\`\`

\`\`\`java
addCommand("hello", HelloCommand.class);          // everyone: @hello
addCommand("hello", 3, HelloCommand.class);       // GM level 3 and up: !hello
\`\`\`

Then build the server again: \`docker compose up -d --build\`.
`;
}

// ---------------------------------------------------------------- what scripts can call
const CLASSES = [
  ['scripting/AbstractPlayerInteraction', 'In every script', 'What `cm`, `qm`, `pi`, `rm` and `ms` can all do: the player, items, quests, maps, the party.'],
  ['scripting/npc/NPCConversationManager', 'NPCs: `cm`', 'Scripts of NPCs, in `scripts/npc`. Item scripts have it as `im`.'],
  ['scripting/quest/QuestActionManager', 'Quests: `qm`', 'Scripts of quests, in `scripts/quest`. It has everything `cm` has as well.'],
  ['scripting/portal/PortalPlayerInteraction', 'Portals: `pi`', 'Scripts of portals, in `scripts/portal`.'],
  ['scripting/reactor/ReactorActionManager', 'Reactors: `rm`', 'Scripts of reactors, in `scripts/reactor`.'],
  ['scripting/map/MapScriptMethods', 'Maps: `ms`', 'Scripts of maps, in `scripts/map/onUserEnter` and `scripts/map/onFirstUserEnter`.'],
  ['scripting/event/EventManager', 'Events: `em`', 'The event itself, there for every script of `scripts/event`.'],
  ['scripting/event/EventInstanceManager', 'One run of an event: `eim`', 'One party (or expedition) doing it.'],
];
function functions() {
  const part = ([file, name, what]) => {
    const src = read(`${JAVA}${file}.java`), cls = file.split('/').pop(), by = new Map();
    for (const m of src.matchAll(/^    public (?:static |final |synchronized )*([\w<>\[\], ?.]+?) (\w+)\(([^)]*)\)/gm)) {
      const [, ret, fn, args] = m;
      if (fn === cls || /^(new|class)$/.test(ret)) continue;
      const list = args.replace(/\bfinal /g, '').replace(/\s+/g, ' ').trim().split(/,\s*(?![^<]*>)/).filter(Boolean);
      const words = list.map((a) => { const i = a.lastIndexOf(' '), type = a.slice(0, i), n = a.slice(i + 1); return /^(int|short|byte|long|double|float|Integer|Short|Double)$/.test(type) ? n : type === 'String' ? `"${n}"` : /^boolean$/.test(type) ? `${n}?` : /^List|\[\]$/.test(type) ? `[${n}]` : n; });
      if (!by.has(fn)) by.set(fn, { ret: ret.trim(), forms: [] });
      by.get(fn).forms.push(`${fn}(${words.join(', ')})`);
    }
    const kind = (r) => (r === 'void' ? '' : /^(int|short|byte|long|double|float|Integer)$/.test(r) ? 'a number' : r === 'boolean' ? 'true or false' : r === 'String' ? 'text' : /^(List|Collection)|\[\]$/.test(r) ? 'a list' : r === 'Object' ? 'anything' : `\`${r.replace(/<.*/, '')}\``);
    return `## ${name}\n\n${what}\n\n| Function | Gives back |\n|---|---|\n${[...by].map(([, f]) => `| ${f.forms.map((x) => `\`${x}\``).join('<br>')} | ${kind(f.ret)} |`).join('\n')}`;
  };
  return `# What scripts can call\n\n${MADE}
How to write scripts is in [Scripts](SCRIPTS.md); this is the list to look things up in. A \`"name"\` stands for text, \`name?\` for true or false, \`[name]\` for a list, anything else for a number (or what the name says: a map, a player). A function with several forms can be called in any of them.

What isn't here can still be reached: \`cm.getPlayer()\` gives the character (\`client.Character\`), \`cm.getMap()\` the map (\`server.maps.MapleMap\`), and every public function of those can be called on them. \`Java.type('server.life.LifeFactory')\` gives any class of the server.

${CLASSES.map(part).join('\n\n')}
`;
}

for (const [file, text] of [['SETTINGS', settings()], ['COMMANDS', commands()], ['SCRIPT-FUNCTIONS', functions()]]) {
  fs.writeFileSync(path.join(ROOT, 'docs', `${file}.md`), text);
  console.log(`docs/${file}.md: ${text.split('\n').length} lines`);
}
