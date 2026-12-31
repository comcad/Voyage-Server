# Drops, shops and rates

## What a monster drops

The server looks in two places, and the first that knows the monster decides:

1. `customs/server/mob-drops.json`, which the editor writes: **Mobs**, the monster, **Drops**, **Publish**.
2. The table `drop_data`.

If the editor has a list for a monster, that is the whole list: nothing is added from the database. In the editor, the button beside **Drops** starts yours from what the database has.

### The table `drop_data`

| Column | What it is |
|---|---|
| `dropperid` | The monster |
| `itemid` | The item. 0 is mesos |
| `minimum_quantity`, `maximum_quantity` | How many at once; for mesos, how much |
| `questid` | Only for those doing this quest. 0: for everybody |
| `chance` | Out of 1,000,000. 10000 is 1%, 1000000 always |

```sql
-- Snails (100100) drop a red potion (2000000), one time in twenty
INSERT INTO drop_data (dropperid, itemid, minimum_quantity, maximum_quantity, questid, chance)
VALUES (100100, 2000000, 1, 1, 0, 50000);
```

Then `!reloaddrops` in the game. `!whatdropsfrom <monster>` and `!whodrops <item>` show how it stands.

### Something every monster drops

The table `drop_data_global` is the same, with `continent` in place of the monster: -1 is everywhere, any other number the maps whose number begins with it (2 for 200000000 to 299999999). `comments` is for you. It is read as the server starts and with `!reloaddrops`.

### How a drop is decided

Each line of the list is thrown for by itself, so a monster can drop several things, or nothing:

- its chance is multiplied by the player's drop rate, or by the boss drop rate for a boss;
- mesos are multiplied by the player's meso rate;
- with `USE_SPAWN_RELEVANT_LOOT` on, a quest's item only falls for those who need it.

## Reactors

`customs/server/reactor-drops.json` from the editor (**Mobs**, **Reactors**, **What it does**), then the table `reactordrops`: `reactorid`, `itemid`, `chance`, `questid`. **Here `chance` is one in so many**: 1 is always, 20 is one time in twenty.

A reactor only drops these when its script says so (`rm.dropItems()`). One made in the editor has its script made with it.

## Shops

An NPC's shop comes from:

1. `customs/server/admin-shops.json`, from the editor (**NPCs**, the NPC, **Shop**). It opens the special shop window that also shows what the NPC buys. It counts at once.
2. The tables `shops` and `shopitems`.

| `shops` | |
|---|---|
| `shopid` | The shop's number |
| `npcid` | Whose it is |

| `shopitems` | |
|---|---|
| `shopid` | Which shop |
| `itemid` | The item |
| `price` | In mesos |
| `pitch` | In Perfect Pitch, when the price is 0 |
| `position` | Its place in the list, the lowest last. Leave gaps (104, 108, 112...) so something fits in between |

```sql
-- the shop of NPC 11100 also sells an item for 500 mesos
INSERT INTO shopitems (shopid, itemid, price, pitch, position)
SELECT shopid, 2000000, 500, 0, 100 FROM shops WHERE npcid = 11100;
```

Then `!reloadshops`.

An NPC that has a script runs the script instead. The script can open a shop itself: `cm.openShopNPC(<shopid>)` for one from the database, `cm.openAdminShop()` for the one from the editor.

### Recharging stars and bullets

What it costs to fill up a stack is `unitPrice` on the item, for each star or bullet that is missing. In the editor: **Items**, **Throwables**, **Recharge price**. Whether a stack stays when it is empty, to be filled up again, is **Rechargeable** there. The server decides both; the client only shows them.

## The Cash Shop

Made on the editor's **Cash Shop** tab. The server takes the price from its own files and never from the player's client. Nothing needs a restart but an item of your own that is new.

To give someone NX: `!givenx nx|mp|np <player> <amount>`.

## Rates

A world's rates are multipliers: `exp_rate: 2` gives twice the EXP. They are in `config.yaml` under `worlds:`, or on the admin page. For the moment only, until the next restart: `!exprate`, `!mesorate`, `!droprate`, `!bossdroprate`, `!questrate`, `!travelrate`, `!fishrate`.

A player's own rate is the world's, times what coupons they have on (2x EXP, 2x drop). `@rates` shows a player theirs; `@showrates` shows how they come about.

| Setting | What it changes |
|---|---|
| `boss_drop_rate` | Counts for bosses **in place of** `drop_rate`, not on top of it |
| `quest_rate` with `USE_QUEST_RATE` | Quests then give the world's rate times this, and not the player's own |
| `travel_rate` | Ships and trains take a so many times shorter time |
| `USE_ADD_RATES_BY_LEVEL` | Rates grow with a player's level |
| `USE_SUPPLY_RATE_COUPONS` | Whether rate coupons can be bought in the Cash Shop |
| `EXP_SPLIT_COMMON_MOD`, `EXP_SPLIT_MVP_MOD` | How a party shares a monster's EXP: 80% by level, 20% to who did the most |

[Settings](SETTINGS.md) has the rest.
