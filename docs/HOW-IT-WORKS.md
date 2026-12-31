# How the server works

For those who want to change the Java source, or to know what goes on.

```
Browser  ── WebSocket ──  Voyage-Client  ── TCP ──  Voyage-Server  ──  MySQL
                               │                          │
                               └──────  voyage-assets  ───┘
                                          └── customs  ◄── Voyage-Editor
```

The server decides everything that matters: damage is checked, drops are thrown, prices looked up. The client shows it. When you add something, never believe what the client sends.

## The source

`src/main/java`:

| Package | What is in it |
|---|---|
| `net.server` | `Server`, where it all begins; worlds, channels, guilds, parties |
| `net.netty` | The connections: `LoginServer` on 8484, a `ChannelServer` for each channel |
| `net.encryption`, `net.packet`, `net.opcodes` | How packets are locked, read and written, and their numbers |
| `net.server.handlers`, `net.server.channel.handlers` | One class for each thing a client can ask for: some 150 |
| `net.server.admin` | The admin page, and what the editor and the bots ask |
| `client` | `Client`, a connection; `Character`, a player; jobs, skills, buffs, the bags, pets |
| `client.command` | [Chat commands](COMMANDS.md) |
| `client.processor` | Things done to a character: AP, SP, storage, making |
| `server.maps` | `MapleMap` and all that is on one: portals, reactors, drops, mist, shops |
| `server.life` | Monsters and NPCs, their skills, what they drop |
| `server.quest` | Quests: what they need and give |
| `server.partyquest`, `server.events`, `server.expeditions` | Carnival, Ariant, the Pyramid; Snowball, Coconut, Ola; who is on an expedition |
| `server` | Items (`ItemInformationProvider`), effects (`StatEffect`), shops, the Cash Shop, trades |
| `scripting` | Runs [scripts](SCRIPTS.md), and what they can call |
| `provider` | Reads the game data. `provider.json` is Voyage's own: the assets' JSON, `customs` first |
| `database` | Sets the tables up |
| `config` | `config.yaml` |
| `constants` | Numbers and names of the game |
| `tools` | `PacketCreator`, which writes nearly every packet sent; helpers |

## Starting

`Server.init()`, in this order:

1. The console for the admin page.
2. The database: connect, make or change tables, and the admin account.
3. Skills, Cash Shop, quests and skill books, all at once.
4. Everybody is marked as logged out, coupons and name changes are dealt with.
5. The worlds and their channels.
6. The event scripts, for each channel. Only then can anyone log in.
7. Port 8484 opens: `The Voyage server is now online`.
8. The admin page.

Maps, monsters, items and scripts are read when they are first needed, and kept.

## A click, from start to finish

Someone uses the smile on F1:

1. The client sends a packet: a number for *face expression*, and which one.
2. `net.netty` unlocks it and looks the number up in `RecvOpcode`.
3. `PacketProcessor` knows which handler belongs to it: `FaceExpressionHandler`.
4. The handler reads the packet, checks that the player has what it takes, and tells the character.
5. The character's map sends everyone else on it `PacketCreator.facialExpression(...)`, under a number of `SendOpcode`.

### Adding a packet

1. Its numbers in `RecvOpcode` and `SendOpcode`. The client needs the same.
2. A handler:

   ```java
   public final class WaveHandler extends AbstractPacketHandler {
       @Override
       public void handlePacket(InPacket p, Client c) {
           int how = p.readInt();
           if (how < 0 || how > 3) {
               return;                       // never believe a client
           }
           Character chr = c.getPlayer();
           chr.getMap().broadcastMessage(chr, PacketCreator.wave(chr, how), false);
       }
   }
   ```
3. A line in `PacketProcessor` that ties the two together.
4. The function in `PacketCreator` that writes the answer. Read in the client in the same order it is written here, or everything after it is off.

## Time and threads

- `TimerManager` does things later or again and again: monsters coming back, buffs ending, ranking, saving.
- Each connection's packets are handled one after another; different players at the same time. What two players can reach together (a map, a trade, a guild) is guarded with locks. A handler that changes a player begins with `c.tryacquireClient()` and ends with `c.releaseClient()`.
- Scripts run on the thread of who triggered them. One that never ends holds that player up.

## Saving

A character is saved on logging out, on changing channel, on a shutdown and a restart, and every now and then in between (`USE_AUTOSAVE`). If the machine loses power, what came after the last of these is lost.

## Building

```sh
./mvnw package -Dmaven.test.skip       # the jar
./mvnw test                            # the tests
docker compose up -d --build           # build it and run it
```

After changing `config.yaml`'s keys, commands, or what scripts can call, run `node tools/reference-docs.mjs`: it writes [Settings](SETTINGS.md), [Chat commands](COMMANDS.md) and [What scripts can call](SCRIPT-FUNCTIONS.md) again.

A new setting is a line in `config.yaml` and a field of the same name in `config/ServerConfig.java`.

## From upstream

Voyage-Server is a fork of [Cosmic](https://github.com/P0nk/Cosmic). Only what Voyage needs is different, so changes of theirs can be brought in: see the README's FAQ. It is under the [AGPL-3.0](../LICENSE): if you run a changed one for others, offer them its source.
