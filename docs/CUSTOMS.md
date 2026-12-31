# The customs folder

Nothing you make ever changes the game's own files. What is changed or new goes into one folder inside the assets, `voyage-assets/customs`, laid out like the assets themselves. The server looks there first, and in the assets only when it isn't there:

```
voyage-assets/
├── Map/Map/Map1/100000000.img.json          # Henesys as the game has it
└── customs/
    ├── Map/Map/Map1/100000000.img.json      # yours: this one is used
    └── Map/Map/Map9/990000001.img.json      # one the game never had: used as well
```

Take a file out of `customs` and the game's own is back. [Voyage-Editor](https://github.com/comcad/Voyage-Editor/tree/main/docs) writes these files when you click **Publish** and takes them out with **Unpublish**. The client reads the same folder, so what players see and what the server does stay the same.

> [!IMPORTANT]
> Don't change a file by hand that the editor wrote: it writes them again from its own records. Use **JSON...** in the editor instead. A file you put there yourself is left alone.

## What the server reads there

| File | What it is |
|---|---|
| `Map/`, `Npc/`, `Mob/`, `Reactor/`, `Item/`, `Character/`, `Quest/`, `Skill/`, `Etc/`, `String/` | The game's data, file by file in place of the assets' own: maps, NPCs, monsters, reactors, items, equips, quests, skills, names |
| `Etc/CustomJobs.img.json` | Classes of your own: their jobs, levels and quests |
| `Etc/CustomCashShop.img.json` | What is different in the Cash Shop: new entries, prices, what is off sale |
| `UI/CustomUI.img.json` | Only for the tabs added to a class's Skills window, so points can be put in those skills |
| `scripts/` | Scripts, in place of the server's own `scripts/` or beside them |
| `server/mob-drops.json` | What monsters drop, for those listed, in place of the database |
| `server/reactor-drops.json` | The same for reactors |
| `server/admin-shops.json` | What NPCs sell and buy |
| `server/player.json` | Hair, faces and skin colours of your own, and which NPC or coupon gives them |
| `server/editor-key` | How the editor and the server know each other. Keep it private |

`customs/scripts` and `customs/server` are for the server alone: the client never hands them out.

Everything else in there (`Locale/`, pictures, sounds, most of `UI/`) is for the client.

## When it is read

| What | When |
|---|---|
| Drops of monsters | When a monster of that kind is first needed after a start, then after `!reloaddrops` |
| Drops of reactors, NPCs' shops, beauty parlours, coupons for styles | At once |
| The Cash Shop: prices, order, what is on sale | At once, for whoever opens the shop next |
| Scripts of NPCs, quests, items and reactors | The next time they are used |
| Scripts of portals | After `!reloadportals` |
| Scripts of events | After `!reloadevents` |
| Maps | When a map is first opened after a start. `!reloadmap` makes the one you are on again |
| Items, equips, monsters, quests, skills, classes | After a restart |
| Languages | The server never reads them: the client puts them in place of what the server says |

When in doubt, restart: that takes everything in.

## A script of your own in customs

`customs/scripts/npc/9000000.js` runs in place of the server's `scripts/npc/9000000.js`. That goes for every kind but one: an event is only started when the server's own `scripts/event` has a file of that name, which the one in customs then stands in for.

Put scripts there when they belong to something you made: the editor's **Export zip** finds them and takes them along. Put them in `scripts/` when they belong to your server.

## Files that are wrong

The server doesn't stop for a bad file:

- An NPC, monster or reactor on a map that has no valid number, or that doesn't exist, is left out. The console says which. The map still opens.
- A map needs a portal of type 0, called `sp`: without it nobody can arrive.
- A file that isn't valid JSON is named in the console, and what needed it goes without.

[The JSON guide](https://github.com/comcad/Voyage-Editor/blob/main/docs/JSON.md) explains every field of every file.
