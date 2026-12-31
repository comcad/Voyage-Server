# What you can change, and where

There are four places. Take the first one in this list that does what you want.

| Where | For | What you need to know |
|---|---|---|
| [Voyage-Editor](https://github.com/comcad/Voyage-Editor/tree/main/docs) | Maps, items, equips, NPCs and what they say, monsters, quests, classes, skills, pets, looks, the UI, the Cash Shop, drops, shops, languages | Nothing: it is all clicking |
| [Settings](SETTINGS.md) | How the game as a whole behaves: rates, limits, what is on or off | Changing a number in a file |
| [The database](DATABASE.md) | Players' characters; the game's own drops and shops | Tables, or a little SQL |
| [Scripts](SCRIPTS.md) | An NPC, portal or event that does something nobody thought of | Some JavaScript |
| The Java source | Everything else | [How it works](HOW-IT-WORKS.md) |

## I want to...

| ...do this | Where |
|---|---|
| Give more EXP, mesos or drops | The admin page, **Server**, the world's rates. [How rates count](DROPS-SHOPS-RATES.md#rates) |
| Change what a monster drops | Editor, **Mobs**, the monster, **Drops** |
| Have every monster drop something | [The table `drop_data_global`](DROPS-SHOPS-RATES.md#something-every-monster-drops) |
| Change what an NPC sells | Editor, **NPCs**, the NPC, **Shop** |
| Make an NPC that talks, gives, warps | Editor, **NPCs**, **Dialogue**. For more than that, [a script](SCRIPTS.md#npcs) |
| Put an NPC or a monster on a map | Editor, **Maps**. Or in the game, until you take it off: `!pnpc <npcid>`, `!pmob <mobid>` |
| Make a quest | Editor, **Quests** |
| Make a new item, weapon, pet, chair, mount | Editor, **Items** |
| Make a new map | Editor, **Maps** |
| Make a class or a skill | Editor, **Jobs** and **Skills** |
| Sell something for NX | Editor, **Cash Shop** |
| Have a portal ask for something first | [A portal script](SCRIPTS.md#portals) |
| Make a party quest | [Events](EVENTS.md) |
| Have a boss appear every few hours | [An event with a clock](EVENTS.md#a-boss-that-comes-by-itself) |
| Change what a new character starts with | The Java source: `client/creator` |
| Make someone a GM | The admin page, **Players**. Or `!setgmlevel` |
| Give someone an item | `!item <itemid>`, then hand it over; or `!drop <itemid>` |
| Turn off a feature (families, Duey, the Player Shop...) | [Settings](SETTINGS.md), `USE_...` |
| Change what the server says | Editor, **Locale**, English |
| Have the game in another language | Editor, **Locale**, **New language...** |

## Finding numbers

Everything in the game has a number: maps, items, monsters, NPCs, quests, skills.

- In the editor, search by name on the tab it belongs to.
- In the game, `!search <type> <name>`, or `!id`.
- In `handbook/`, lists of everything by number, as text.
- `!whereami` says which map you are on, and what is on it.

## When a change shows

| You changed | It counts |
|---|---|
| Something in the editor | After **Publish** and a restart of the server and the client. The Cash Shop, languages, drops and shops need no restart: [the list](CUSTOMS.md#when-it-is-read) |
| `config.yaml` | After a restart |
| A script of an NPC, a quest, an item or a reactor | The next time someone uses it |
| A script of a portal | After `!reloadportals` |
| A script of an event | After `!reloadevents`. Don't do it while a party is in one |
| A script of a map | After a restart |
| Drops in the database | After `!reloaddrops` |
| Shops in the database | After `!reloadshops` |
| A character's rows in the database | The next time they log in, if they were logged out as you changed them |
| The Java source | After `docker compose up -d --build` |
