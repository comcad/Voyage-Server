# Installing the server

What you need: the assets folder, and Docker. Without Docker: Java 21 and MySQL 8.

## 1. The assets folder

The server has none of the game's data itself. It reads the folder that the [Voyage-Wz-Extractor](https://github.com/comcad/Voyage-Wz-Extractor) makes from your own version 83 `.wz` files. The client, the editor and the bots read the same one, so you make it once:

```sh
git clone https://github.com/comcad/Voyage-Wz-Extractor
cd Voyage-Wz-Extractor
node wz-extract.mjs <the folder with your .wz files> ../voyage-assets
```

You then have, side by side:

```
voyage-assets/
Voyage-Server/
Voyage-Client/
Voyage-Editor/
```

They can be anywhere else too: each project has a setting for where the assets are.

## 2. With Docker

```sh
git clone https://github.com/comcad/Voyage-Server.git
cd Voyage-Server
cp .env.example .env
```

Open `.env` and give it an admin password. Then:

```sh
docker compose up -d --build
docker compose logs -f
```

The first start takes a few minutes: it builds the server, makes the database with all its tables, fills in the game's shops and drops, and makes the account **admin**. It is ready when the log says `The Voyage server is now online`.

One container holds everything: MySQL, phpMyAdmin and the game server.

### Settings of the machine

`.env`, beside `docker-compose.yml`:

| Key | As it comes | What it is |
|---|---|---|
| `VOYAGE_ASSETS` | `../voyage-assets` | The assets folder. It is mounted read-only: the server can't change it |
| `VOYAGE_ADMIN_PASSWORD` | empty | The password of the [admin page](ADMIN-PAGE.md), and of the account **admin** as it is made. Empty: no page and no account. Make it long |
| `VOYAGE_ADMIN_PORT` | `8585` | The admin page's port on this machine |
| `VOYAGE_BOT_API_KEY` | empty | The key [Voyage-Bots](https://github.com/comcad/Voyage-Bots) uses. Empty: bots can't log in |

`docker-compose.yml`, under `environment:`:

| Key | As it comes | What it is |
|---|---|---|
| `DB_USER` | `voyage` | The database's user name: letters, digits, `_`, `.` and `-`, 32 at most |
| `DB_PASS` | `voyage` | Its password. Write a `$` as `$$` |

To change the database's login later, change it there and run `docker compose up -d`. The login is made, or gets its new password, as the container starts, and the one it replaces goes. The data stays.

What is mounted, so a change needs a restart and no rebuild:

| On your machine | What it is |
|---|---|
| `config.yaml` | [Every setting of the game](SETTINGS.md) |
| `scripts/` | [NPCs, quests, portals, events](SCRIPTS.md) |
| `database/docker-db-data/` | The database's files. **Everybody's characters are in here: never delete it** |

### Everyday commands

| To | Do |
|---|---|
| Restart after a change to `config.yaml` or `scripts/` | `docker compose restart`, or **Restart** on the admin page |
| Build again after a change to the Java code, or after `git pull` | `docker compose up -d --build` |
| See what it says | `docker compose logs -f` |
| Stop it | `docker compose down`. It saves everyone first, which can take a while |

## 3. Without Docker

1. Make a MySQL 8 database called `voyage`, and a user that may do everything in it.
2. In `config.yaml`: `DB_HOST`, `DB_USER`, `DB_PASS`, and the port in `DB_URL_FORMAT`. `ASSETS_PATH` is the assets folder. `ADMIN_PORT: 8585` and `ADMIN_PASSWORD` turn the admin page on.
3. Build and start:

   ```sh
   ./mvnw package -Dmaven.test.skip     # mvnw.cmd on Windows
   ./launch.sh                          # launch.bat on Windows
   ```

The tables are made on the first start. The admin page has no **Database** tab this way: phpMyAdmin comes with the Docker image. Use a database program of your own.

The environment variables `ASSETS_PATH`, `ADMIN_PORT`, `ADMIN_PASSWORD`, `DB_HOST`, `DB_USER`, `DB_PASS` and `BOT_API_KEY` win over `config.yaml`.

## 4. Ports

| Port | What it is for | Who needs it |
|---|---|---|
| 8484 | Logging in | The machine Voyage-Client runs on |
| 7575 to 7577 | World 1, channels 1 to 3 | The same |
| 7675 and up, 7775 and up... | World 2, world 3... | The same |
| 8585 | The admin page | You. **Keep it off the internet** |
| 3307 | The database | This machine only |

Players' browsers never reach the server themselves: they talk to Voyage-Client, and its relay talks to the server. So only the client's machine has to get to 8484 and the channels. If both run on one machine, nothing has to be open to the outside but the client's port.

A channel's port is 7575, and 100 for each world and 1 for each channel after the first: world 2, channel 3 is 7677.

## 5. Point the client at it

In Voyage-Client's `conf/client.conf`:

```toml
Relay.Servers = "voyage=host.docker.internal"    # the client in Docker, the server on the same machine
Relay.Servers = "voyage=127.0.0.1"               # the client without Docker, the server on the same machine
Relay.Servers = "voyage=192.168.1.10"            # the server on another machine: its address
```

Restart the client, open it in a browser, and log in as **admin** with the password from `.env`. The character **Admin** is GM level 6.

Everyone else makes an account by logging in with a name that has none yet. Turn that off with `AUTOMATIC_REGISTER: false`; accounts are then made with **New account** on the admin page.

## More worlds and channels

1. On the admin page's **Server** tab, set how many worlds there are, and each world's channels, rates and messages. Or do it in `config.yaml`: `WORLDS`, and the blocks under `worlds:`.
2. Open the ports, in `docker-compose.yml`:

   ```yaml
      - "7575-7577:7575-7577"     # world 1, three channels
      - "7675-7679:7675-7679"     # world 2, five channels
   ```
3. `docker compose up -d`.

How many players a world takes is `CHANNEL_LOAD` times its channels.

## Only your own client

Anyone who can reach the ports can connect with any client. To let only your own Voyage-Client in, set the same long random key on both sides and restart both:

```yaml
# config.yaml
AUTHENTICATED_CLIENT: true
CLIENT_KEY: "the key"
```

```toml
# Voyage-Client's conf/client.conf
Server.AuthenticatedClient = true
Server.ClientKey = "the key"
```

The key stays between the two servers; players never see it. Bots and other clients can't connect any more.

## Updating

```sh
git pull
docker compose up -d --build
```

What an update changes in the database is done as the server starts. Make a [backup](DATABASE.md#backing-up) first. If `git pull` complains about `config.yaml`, you and the update both changed it: keep your copy beside it, take the new one (`git checkout config.yaml`), and put your changes in again.

Update the client and the editor along with it: what one of them learns, the others often need too.
