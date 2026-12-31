# The database

MySQL, called `voyage`. It has every account and character, and the lists the game's files don't have: drops, shops, the Maker's recipes.

## Getting at it

- The admin page's **Database** tab: phpMyAdmin, logged in already.
- Any database program on the server's own machine: `127.0.0.1`, port 3307, with `DB_USER` and `DB_PASS` from `docker-compose.yml`. From elsewhere, through a tunnel: `ssh -L 3307:127.0.0.1:3307 you@server`.
- `docker exec -it voyage-server mysql -uvoyage -p voyage`.

## The rules

1. **Log the player out first.** The server keeps a character in memory while it is in the game and saves over what you changed.
2. **Back up before anything big.**
3. Never delete `database/docker-db-data`: that *is* the database.
4. To take out a character or an account, do it in the game or on the admin page. Its things are spread over some thirty tables.

## Backing up

```sh
docker exec voyage-server mysqldump -uroot --single-transaction voyage > voyage-$(date +%F).sql
```

If you set `DB_USER` to `root` with a password, add `-p`. **Export** on the Database tab does the same by clicking.

Once a day by itself, with cron:

```
0 5 * * * docker exec voyage-server mysqldump -uroot --single-transaction voyage | gzip > /backups/voyage-$(date +\%F).sql.gz
```

### Putting one back

```sh
docker exec -i voyage-server mysql -uroot voyage < voyage-2027-01-01.sql
docker compose restart
```

That puts back everything as it was then, for everyone: what happened since is gone.

### Moving to another machine

Make a backup, install the server there and start it once, put the backup back, restart. Take `config.yaml`, `.env` and your `voyage-assets/customs` along, and the editor's `data/`.

## The tables

### Accounts and characters

| Table | What it keeps |
|---|---|
| `accounts` | Name, password (only a print of it), PIN and PIC, NX, bans, character slots |
| `characters` | Name, level, job, stats, mesos, map, looks, guild, GM level (`gm`) |
| `inventoryitems` | Every item, in bags, worn, in storage: whose, which, how many, where |
| `inventoryequipment` | The stats of each equip among those |
| `skills`, `skillmacros`, `cooldowns` | What was learned, macros, what is still waiting |
| `keymap`, `quickslotkeymapped` | Keys and quick slots |
| `queststatus`, `questprogress`, `medalmaps` | Quests: begun, done, how far |
| `pets`, `petignores` | Pets, their closeness and level, what they leave alone |
| `storages` | The storage of each account |
| `buddies`, `notes`, `gifts`, `wishlists`, `famelog`, `savedlocations`, `trocklocations`, `monsterbook`, `area_info`, `eventstats`, `playerdiseases` | What the names say |
| `guilds`, `alliance`, `allianceguilds`, `bbs_threads`, `bbs_replies` | Guilds, alliances and their boards |
| `family_character`, `family_entitlement` | Families |
| `marriages`, `rings` | Weddings, couple and friendship rings |
| `dueypackages`, `dueyitems`, `fredstorage`, `inventorymerchant`, `mts_items`, `mts_cart`, `mts_history`, `mts_notices` | Parcels, Fredrick, hired merchants, the Player Shop |
| `ipbans`, `macbans`, `hwidbans`, `hwidaccounts`, `reports` | Bans and reports |
| `bosslog_daily`, `bosslog_weekly` | How often someone was at a boss |
| `namechanges`, `worldtransfers`, `nxcode`, `nxcode_items` | Asked for in the Cash Shop; codes for it |

### The game

| Table | What it keeps |
|---|---|
| `drop_data`, `drop_data_global`, `reactordrops` | [Drops](DROPS-SHOPS-RATES.md) |
| `shops`, `shopitems` | [Shops](DROPS-SHOPS-RATES.md#shops) |
| `makercreatedata`, `makerrecipedata`, `makerrewarddata`, `makerreagentdata` | The Maker |
| `monstercarddata` | Which monster a card is of |
| `plife` | NPCs and monsters put on maps in the game (`!pnpc`, `!pmob`) |
| `playernpcs`, `playernpcs_field`, `playernpcs_equip` | Players standing as NPCs |
| `nxcoupons`, `specialcashitems` | Rate coupons, marks in the Cash Shop |

## Useful SQL

```sql
-- everyone who is GM
SELECT name, gm FROM characters WHERE gm > 0;

-- the richest
SELECT name, meso, level FROM characters WHERE gm = 0 ORDER BY meso DESC LIMIT 20;

-- someone who is stuck, back to Henesys (log them out first)
UPDATE characters SET map = 100000000, spawnpoint = 0 WHERE name = 'SomeName';

-- who has an item, bags, worn and storage
SELECT c.name, SUM(i.quantity) FROM inventoryitems i JOIN characters c ON c.id = i.characterid
WHERE i.itemid = 2000000 GROUP BY c.name ORDER BY 2 DESC;

-- codes for the Cash Shop: look at how one is stored first
SELECT * FROM nxcode JOIN nxcode_items ON nxcode.id = nxcode_items.codeid LIMIT 5;
```

## How the tables are made and changed

The server does it as it starts, with Liquibase, from `src/main/resources/db`: `tables/` makes them, `data/` fills them, and `changelog-*.xml` says in what order. What was done once is written down in the database (`DATABASECHANGELOG`) and not done again.

To change a table or the data everyone starts with, add a new file with the next number and name it in the changelog. Never change one that is there: the server compares, and stops when one it has run is different.
