# Voyage Server: the documentation

How the game server works, how to run it, and how to change and add things. Start with [Installing](INSTALL.md) if it isn't running yet.

## Running it

| Guide | What is in it |
|---|---|
| [Installing](INSTALL.md) | From nothing to logging in, with Docker or without; ports, passwords, more worlds, updating |
| [The admin page](ADMIN-PAGE.md) | Restarting, settings, players, bans, the console, the database, in your browser |
| [Settings](SETTINGS.md) | Every setting of `config.yaml` |
| [Chat commands](COMMANDS.md) | Every `@` and `!` command, by GM level, and how to add one |
| [The database](DATABASE.md) | What each table keeps, changing it safely, backups, moving it |
| [When something goes wrong](TROUBLESHOOTING.md) | What you see, why, and what to do |

## Making things

| Guide | What is in it |
|---|---|
| [What you can change, and where](MAKING-THINGS.md) | Start here: which of the editor, a script, the database or a setting does what you want |
| [The customs folder](CUSTOMS.md) | How changed and new things reach the server, file by file, and when it reads them |
| [Drops, shops and rates](DROPS-SHOPS-RATES.md) | What monsters and reactors drop, what NPCs sell, how rates count |
| [Scripts](SCRIPTS.md) | NPCs, quests, portals, reactors, maps and items that do what you say, with examples to copy |
| [What scripts can call](SCRIPT-FUNCTIONS.md) | Every function, to look up |
| [Events, party quests and bosses](EVENTS.md) | How a run for a party works, one made from start to finish, and the ones there are |

## Working on it

| Guide | What is in it |
|---|---|
| [How it works](HOW-IT-WORKS.md) | From start-up to a player's click: the parts of the source, packets, adding to them |
| [Features](feature_list.md) | The list that came from upstream |
| [Upstream's README](UPSTREAM-README.md) | Cosmic's own |

The other projects have theirs: [Voyage-Client](https://github.com/comcad/Voyage-Client/tree/main/docs), and [Voyage-Editor](https://github.com/comcad/Voyage-Editor/tree/main/docs), where most things are made without writing any code.
