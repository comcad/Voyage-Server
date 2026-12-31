# Chat commands

<!-- Written by tools/reference-docs.mjs from the code: change it there, not here. -->

Typed into the chat line of the game. There are 175. Players' commands begin with `@`, those of a GM with `!`. A GM can use every command of the levels below too, and **@help** lists what you can use.

What stands in `<...>` is for you to fill in, without the brackets. What stands in `[...]` can be left out.

## Who is a GM

The GM level is a character's, from 0 (a player) to 6. **Admin**, the character of the account made on the first start, has 6. To change someone's:

- on the [admin page](ADMIN-PAGE.md), **Players**, **GM level**, at once for a player in the game;
- in the game, `!setgmlevel <player> <level>`, for a GM of level 6;
- in the database, `gm` in the table `characters`, while the player is logged out.

A GM below level 4 can't trade with players, drop anything or use the storage and Duey: `MINIMUM_GM_LEVEL_TO_...` in [config.yaml](SETTINGS.md#gm-security) says from which level.

## Everyone

| Command | What it does | How it is typed |
|---|---|---|
| `@help`, `@commands` | Show available commands. |  |
| `@droplimit` | Check drop limit of current map. |  |
| `@checkgm` | Check the GM level of the current character. |  |
| `@time` | Show current server time. |  |
| `@credits` | Show credits. These people made the server possible. |  |
| `@uptime` | Show server online time. |  |
| `@gacha` | Show gachapon rewards. | `@gacha <gachapon>` |
| `@dispose` | Dispose to fix NPC chat. |  |
| `@changel` | Change language settings. | `!changel <0=ptb, 1=esp, 2=eng>` |
| `@equiplv` | Show levels of all equipped items. |  |
| `@showrates` | Show all world/character rates. |  |
| `@rates` | Show your rates. |  |
| `@online` | Show all online players. |  |
| `@gm` | Send a message to the game masters. | `@gm <message>` |
| `@reportbug` | Send in a bug report. | `@reportbug <message>` |
| `@points` | Show point total. | `@points (rp\|vp\|all)` |
| `@joinevent` | Join active event. |  |
| `@leaveevent` | Leave active event. |  |
| `@ranks` | Show player rankings. |  |
| `@str` | Assign AP into STR. | `@str [<points>]` |
| `@dex` | Assign AP into DEX. | `@dex [<points>]` |
| `@int` | Assign AP into INT. | `@int [<points>]` |
| `@luk` | Assign AP into LUK. | `@luk [<points>]` |
| `@enableauth` | Enable PIC code by resetting the cooldown. |  |
| `@toggleexp` | Toggle enable/disable all exp gain. |  |
| `@mylawn` | Claim ownership of the current map. |  |
| `@bosshp` | Show HP of bosses on current map. |  |
| `@mobhp` | Show HP of mobs on current map. |  |

## GM level 1

| Command | What it does | How it is typed |
|---|---|---|
| `!whatdropsfrom` | Show what items drop from a mob. | `!whatdropsfrom <monster>` |
| `!whodrops` | Show what drops an item. | `!whodrops <item>` |
| `!buffme` | Activate GM buffs on self. |  |
| `!goto` | Warp to a predefined map. | `@goto <map name>` |

## GM level 2

| Command | What it does | How it is typed |
|---|---|---|
| `!recharge` | Recharge and refill all USE items. |  |
| `!whereami` | Show info about objects on current map. |  |
| `!hide` | Hide from players. |  |
| `!unhide` | Toggle Hide. |  |
| `!sp` | Set available SP. | `!sp [<playername>] <newsp>` |
| `!ap` | Set available AP. | `!ap [<playername>] <newap>` |
| `!empowerme` | Activate all useful buffs. |  |
| `!buffmap` | Give GM buffs to the whole map. |  |
| `!buff` | Activate a buff. | `!buff <buffid>` |
| `!bomb` | Bomb a player, dealing damage. | `!bomb [<playername>]` |
| `!dc` | Disconnect a player. | `!dc <playername>` |
| `!cleardrops` | Clear drops by player. |  |
| `!clearslot` | Clear all items in an inventory tab. | `!clearslot <all, equip, use, setup, etc or cash.>` |
| `!clearsavelocs` | Clear saved locations for a player. | `!clearsavelocs [<playername>]` |
| `!warp` | Warp to a map. | `!warp <mapid>` |
| `!warphere`, `!summon` | Move a player to your location. | `!warphere <playername>` |
| `!warpto`, `!reach`, `!follow` | Warp to a player. | `!reach <playername>` |
| `!gmshop` | Open the GM shop. |  |
| `!heal` | Fully heal your HP/MP. |  |
| `!item` | Spawn an item into your inventory. | `!item <itemid> <quantity>`<br>`!item <itemid> <expiration>` |
| `!drop` | Spawn an item onto the ground. | `!drop <itemid> <quantity>`<br>`!drop <itemid> <expiration>` |
| `!level` | Set your level. | `!level <newlevel>` |
| `!levelpro` | Set your level, one by one. | `!levelpro <newlevel>` |
| `!setslot` | Set amount of inventory slots in all tabs. | `!setslot <newlevel>` |
| `!setstat` | Set all primary stats to new value. | `!setstat <newstat>` |
| `!maxstat` | Max out all character stats. |  |
| `!maxskill` | Max out all job skills. |  |
| `!resetskill` | Set all skill levels to 0. |  |
| `!search` | Search String.wz. | `!search <type> <name>`<br>`'!search [type] [name]', where [type] is MAP, QUEST, NPC, ITEM, MOB, or SKILL.` |
| `!jail` | Move a player to the jail. | `!jail <playername> [<minutes>]` |
| `!unjail` | Free a player from jail. | `!unjail <playername>` |
| `!job` | Change job of a player. | `!job <job id> <opt: IGN of another person>` |
| `!unbug` | Unbug self. |  |
| `!id` | Search in handbook. | `!id <type> <query>` |
| `!gachalist` | Show gachapon rewards. |  |
| `!loot` | Loots all items that belong to you. |  |
| `!mobskill` | Apply a mob skill to all mobs on the map. Args: &lt;mob skill id&gt; &lt;skill level&gt; | `!mobskill <skill> <level>` |

## GM level 3

| Command | What it does | How it is typed |
|---|---|---|
| `!debuff` | Put a debuff on all nearby players. | `!debuff SLOW\|SEDUCE\|ZOMBIFY\|CONFUSE\|STUN\|POISON\|SEAL\|DARKNESS\|WEAKEN\|CURSE` |
| `!fly` | Enable/disable fly feature. | `!fly <on/off>` |
| `!spawn` | Spawn mob(s) on your location. | `!spawn <mobid> [<mobqty>]` |
| `!mutemap` | Toggle mute players in the map. |  |
| `!checkdmg` | Show stats and damage of a player. | `!checkdmg <playername>` |
| `!inmap` | Show all players in the map. |  |
| `!reloadevents` | Reload all event data. |  |
| `!reloaddrops` | Reload all drop data. |  |
| `!reloadportals` | Reload all portal scripts. |  |
| `!reloadmap` | Reload the map. |  |
| `!reloadshops` | Reload popup shops and NPC shops. |  |
| `!hpmp` | Set HP/MP of a player. | `!hpmp [<playername>] <value>` |
| `!maxhpmp` | Set base HP/MP of a player. | `!maxhpmp [<playername>] <value>` |
| `!music` | Play a song. | `!music <song>` |
| `!monitor` | Toggle monitored packet logging of a character. | `!monitor <ign>` |
| `!monitors` | Show all characters being monitored for packet logging |  |
| `!ignore` | Toggle ignore a character from auto-ban alerts. | `!ignore <ign>` |
| `!ignored` | Show all characters being ignored in auto-ban alerts. |  |
| `!pos` | Show current position and foothold. |  |
| `!togglecoupon` | Toggle enable/disable a coupon. | `!togglecoupon <itemid>` |
| `!togglewhitechat` | Toggle white GM chat. |  |
| `!fame` | Set new fame value of a player. | `!fame <playername> <gainfame>` |
| `!givenx` | Give NX to a player. | `!givenx [nx, mp, np] [<playername>] <gainnx>` |
| `!givevp` | Give vote points to a player. | `!givevp <playername> <gainvotepoint>` |
| `!givems` | Give mesos to a player. | `!givems [<playername>] <gainmeso>` |
| `!giverp` | Give reward points to a player. | `!giverp <playername> <gainrewardpoint>` |
| `!expeds` | Show all ongoing boss expeditions. |  |
| `!kill` | Kill a player. | `!kill <playername>` |
| `!seed` | Drop all seeds inside Henesys PQ. |  |
| `!maxenergy` | Set dojo energy to max value. |  |
| `!killall` | Kill all mobs in the map. |  |
| `!notice` | Send a blue message to everyone on the server. | `!notice <message>` |
| `!rip` | Send a RIP notice. |  |
| `!openportal` | Open a portal on the map. | `!openportal <portalid>` |
| `!closeportal` | Close a portal. | `!closeportal <portalid>` |
| `!pe` | Handle synthesized packets from file, and handle them as if sent from a client |  |
| `!startevent` | Start an event on current map. | `!startevent [<players>]` |
| `!endevent` | Close entry for ongoing event. |  |
| `!startmapevent` | Start a "classic" event on current map. |  |
| `!stopmapevent` | Stop ongoing "classic" event. |  |
| `!online2` | Show all online players. |  |
| `!ban` | Ban a player. | `!ban <IGN> <Reason>` |
| `!unban` | Unban a player. | `!unban <playername>` |
| `!healmap` | Heal all HP/MP of all players in the map. |  |
| `!healperson` | Heal all HP/MP of a player. | `!healperson <playername>` |
| `!hurt` | Nearly kill a player. | `!hurt <playername>` |
| `!killmap` | Kill all players in the map. |  |
| `!night` | Set sky background to black. |  |
| `!npc` | Spawn an NPC on your location. | `!npc <npcid>` |
| `!face` | Change face of a player. | `!face [<playername>] <faceid>` |
| `!hair` | Change hair of a player. | `!hair [<playername>] <hairid>` |
| `!startquest` | Start a quest. | `!startquest <questid>` |
| `!completequest` | Complete an active quest. | `!completequest <questid>` |
| `!resetquest` | Reset a completed quest. | `!resetquest <questid>` |
| `!timer` | Set timer on a player in current map. | `!timer <playername> <seconds>\|remove` |
| `!timermap` | Set timer on all players in current map. | `!timermap <seconds>\|remove` |
| `!timerall` | Set a server wide timer. | `!timerall <seconds>\|remove` |
| `!warpmap` | Warp all characters on current map to a new map. | `!warpmap <mapid>` |
| `!warparea` | Warp all nearby players to a new map. | `!warparea <mapid>` |

## GM level 4

| Command | What it does | How it is typed |
|---|---|---|
| `!servermessage` | Set scrolling server message. | `!servermessage <message>` |
| `!proitem` | Spawn an item with custom stats. | `!proitem <itemid> <stat value> [<spdjmp value>]` |
| `!seteqstat` | Set stats of all equips in inventory. | `!seteqstat <stat value> [<spdjmp value>]` |
| `!exprate` | Set world exp rate. | `!exprate <newrate>` |
| `!mesorate` | Set world meso rate. | `!mesorate <newrate>` |
| `!droprate` | Set world drop rate. | `!droprate <newrate>` |
| `!bossdroprate` | Set world boss drop rate. | `!bossdroprate <newrate>` |
| `!questrate` | Set world quest rate. | `!questrate <newrate>` |
| `!travelrate` | Set world travel rate. | `!travelrate <newrate>` |
| `!fishrate` | Set fishing rate. | `!fishrate <newrate>` |
| `!itemvac` | Loot all drops on the map. |  |
| `!forcevac` | Loot all drops on the map. |  |
| `!zakum` | Spawn Zakum on your location. |  |
| `!horntail` | Spawn Horntail on your location. |  |
| `!pinkbean` | Spawn Pink Bean on your location. |  |
| `!pap` | Spawn Papulatus on your location. |  |
| `!pianus` | Spawn Pianus (R) on your location. |  |
| `!cake` | Spawn Cake boss with specified HP. | `!cake [<HP>]` |
| `!playernpc` | Spawn a player NPC of an online player. | `!playernpc <playername>` |
| `!playernpcremove` | Remove a "lv 200" player NPC. | `!playernpcremove <playername>` |
| `!pnpc` | Spawn a permanent NPC on your location. | `!pnpc <npcid>` |
| `!pnpcremove` | Remove a permanent NPC on the map. | `!pnpcremove [<npcid>]` |
| `!pmob` | Spawn a permanent mob on your location. | `!pmob <mobid> [<mobtime>]` |
| `!pmobremove` | Remove all permanent mobs of the same type on the map. | `!pmobremove [<mobid>]` |

## GM level 5

| Command | What it does | How it is typed |
|---|---|---|
| `!debug` | Show a debug message. | `!debug <type>` |
| `!set` | Store value in an array, for testing. |  |
| `!showpackets` | Toggle show received packets in console. |  |
| `!showmovelife` | Toggle show move life in console. |  |
| `!showsessions` | Show online sessions. |  |
| `!iplist` | Show IP of all players. |  |

## GM level 6

| Command | What it does | How it is typed |
|---|---|---|
| `!setgmlevel` | Set GM level of a player. | `!setgmlevel <playername> <newlevel>` |
| `!warpworld` | Warp to a different world. | `!warpworld <worldid>` |
| `!saveall` | Save all characters. |  |
| `!dcall` | Disconnect all players (online or logged in). |  |
| `!mapplayers` | Show all players on the map. |  |
| `!getacc` | Show account name of an online player. | `!getacc <playername>` |
| `!shutdown` | Shut down the server. | `!shutdown [<time>\|NOW]` |
| `!clearquestcache` | Clear all quest cache. |  |
| `!clearquest` | Clear cache of a quest. | `!clearquest <questid>` |
| `!supplyratecoupon` | Set availability of coupons in Cash Shop. | `!supplyratecoupon <yes\|no>` |
| `!spawnallpnpcs` | Spawn player NPCs of all existing players. |  |
| `!eraseallpnpcs` | Remove all player NPCs. |  |
| `!addchannel` | Add a new channel to a world. | `@addchannel <worldid>` |
| `!addworld` | Add a new world. |  |
| `!removechannel` | Remove channel from a world. | `@removechannel <worldid>` |
| `!removeworld` | Remove a world. |  |
| `!devtest` | Runs devtest.js. Developer utility - test stuff without restarting the server. |  |

## Adding one

A command is a class in `src/main/java/client/command/commands/gm<level>/`, and a line in `CommandsExecutor.java` that says its name and its level:

```java
public class HelloCommand extends Command {
    {
        setDescription("Say hello.");
    }

    @Override
    public void execute(Client c, String[] params) {
        c.getPlayer().yellowMessage("Hello, " + c.getPlayer().getName() + "!");
    }
}
```

```java
addCommand("hello", HelloCommand.class);          // everyone: @hello
addCommand("hello", 3, HelloCommand.class);       // GM level 3 and up: !hello
```

Then build the server again: `docker compose up -d --build`.
