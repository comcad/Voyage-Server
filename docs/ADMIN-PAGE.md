# The admin page

A page in your browser to look after the server: `http://<the server's machine>:8585`. It is there once it has a password: `VOYAGE_ADMIN_PASSWORD` in `.env`, or `ADMIN_PORT` and `ADMIN_PASSWORD` in `config.yaml` without Docker.

> [!CAUTION]
> Whoever gets in can do anything to your server, and the password goes over plain HTTP. Keep the port off the internet. From elsewhere, reach it through a tunnel, `ssh -L 8585:127.0.0.1:8585 you@server`, and open `http://localhost:8585`; or put it behind HTTPS.

## Server

- **How it is doing**: online or still starting, for how long, how much memory it uses, where the game data comes from, and who is playing in each world and channel.
- **Restart** and **Shut down**. Both save everyone and log them out. After a restart the server is back by itself; after a shutdown you start it yourself (`docker compose up -d`).
- **A notice** to everyone in the game.
- **The worlds**: how many, and for each its channels, its rates (EXP, mesos, drops, bosses' drops, quests, fishing, travel) and its messages.
- **The console**: what the server writes, as it writes it. Look here when something doesn't work.
- **Every other setting** of `config.yaml`, with its note. They are explained in [Settings](SETTINGS.md).

Saving writes `config.yaml` line by line and keeps its notes. How it was is kept as `config.yaml.before-admin`. Settings count from the next restart.

## Players

Every character, online or not: its account, level, job, map, world, channel, and when it was last there. Search by the name of the character or the account, filter by status, world, job, level and GM, and click a column to sort by it.

| Button | What it does |
|---|---|
| **Kick** | Logs the player out |
| **Ban** | For minutes, hours, days, or for good. The player is told for how long |
| **Unban** | Lets a banned account in again |
| **GM level** | 0 (a player) to 6, at once for someone in the game. [What each can do](COMMANDS.md) |
| **New account** | An account with a name and a password, to test with or when players can't make their own |

## Database

[phpMyAdmin](https://www.phpmyadmin.net), logged in already: look at and change any table, run SQL, import and export. It only opens for someone signed in on the admin page. **Look** makes it light or dark.

- Change a player's rows **while the player is logged out**. The game keeps what it knows of someone who is in, and saves over your change.
- [The database](DATABASE.md) says what is in which table.
- Before a big change, **Export** first.

It comes with the Docker image, and isn't there without Docker.

## The account it makes

On the first start with a password set, the server makes the account **admin** with that password, and the character **Admin** at GM level 6. That is done once. If you change the password in `.env` later, the page has the new one but the account keeps its old one.
