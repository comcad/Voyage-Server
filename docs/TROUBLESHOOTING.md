# When something goes wrong

Look at the console first: `docker compose logs --tail 100`, or the admin page's **Server** tab. It nearly always says what it is.

## It doesn't start

| What you see | Why, and what to do |
|---|---|
| `No ASSETS_PATH: the game data is read from the wz folder` | It didn't find the assets. Look at `VOYAGE_ASSETS` in `.env`; it counts from the folder of `docker-compose.yml` |
| `Failed to initiate a connection to the database` | Without Docker: `DB_HOST`, `DB_USER`, `DB_PASS` or the port in `config.yaml`. With Docker: look at the `[database]` lines above it |
| `DB_USER can have letters, digits, and _ . -` | Another sign is in the name. Change it in `docker-compose.yml` |
| Something about a *checksum* or *validation* of a change set | A file in `src/main/resources/db` that had run already was changed. Put it back as it was, and add a new file for the change |
| `port is already allocated` | Something else has 8484, 7575 to 7577, 8585 or 3307. Stop it, or change the left number in `docker-compose.yml` |
| It stops at an error in `config.yaml` | A quote or the spaces before a line. `config.yaml.before-admin` is how it was before the admin page last changed it |
| The first start takes minutes | It builds, and fills the database. Later ones take seconds |

## Nobody can log in

| What you see | Why, and what to do |
|---|---|
| The client says it can't reach the server | The client's `Relay.Servers` names the wrong place. In Docker, `127.0.0.1` is the client's own container: use `host.docker.internal` or the machine's address |
| Logging in works, choosing a channel doesn't | The channel's port (7575 and up) isn't open to the client's machine, or isn't in `docker-compose.yml` |
| "This client is not made for this server." | `AUTHENTICATED_CLIENT` is on, and the client doesn't send the same key |
| "Already logged in" | The server still has them. **Kick** on the admin page; or wait a minute |
| No account is made for a new name | `AUTOMATIC_REGISTER` is `false` |
| The password of **admin** in `.env` doesn't work | It counts when the account is made, once. Change it in the game or the database |

## In the game

| What you see | Why, and what to do |
|---|---|
| Can't talk to any NPC any more | A script ended without `dispose`. `@dispose` frees you. Then find the script in the console |
| An NPC does nothing | It has no script and no shop, or its script has a mistake: the console names it |
| Something new from the editor isn't there | Was it **published**, and were server and client restarted? [When it is read](CUSTOMS.md#when-it-is-read) |
| It is there for players, but the server doesn't know it | The server and the editor use different assets folders. The first lines of the console say which folder the server reads |
| A map can't be entered | It has no portal of type 0 (`sp`), or its file is wrong: the console says |
| A monster drops nothing | `!whatdropsfrom` shows its list. With none in the editor and none in the database, it has nothing |
| A quest can't be handed in | Look at what it asks for in the editor. `!completequest <id>` ends it for you |
| Someone is stuck on a map | `!warphere <name>`, or [in the database](DATABASE.md#useful-sql) |
| A party quest says somebody is inside, and nobody is | `!reloadevents` |
| Everyone is late or freezes together | The machine or the line is busy. `docker stats` shows the first |

## The admin page

| What you see | Why, and what to do |
|---|---|
| It isn't there | No password is set, or the port is another. The console says when it begins |
| **Database** stays empty | Without Docker there is none. Otherwise look for `[phpmyadmin]` in the log |
| Changes to a character are gone | The player was in the game, which saved over them. Log them out first |

## Asking for help

On [Discord](https://discord.gg/SCVxm6tB4g), say what you did, what you saw, and the lines of the console around it. Take passwords and keys out first.
