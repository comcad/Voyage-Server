# Events, party quests and bosses

Everything that a group goes through together is an **event**: a script in `scripts/event`. The server starts each of them, once for every channel, when it starts.

| Word | In a script | What it is |
|---|---|---|
| The event | `em` | The party quest itself. There is one for each channel |
| A run | `eim` | One group doing it, with maps of their own. Several can be on at once |

## How a party quest goes

1. The leader talks to an NPC. Its script finds the event and asks it to begin:

   ```js
   var em = cm.getEventManager("MyPQ");
   if (cm.getParty() == null || !cm.isLeader()) {
       cm.sendOk("The leader of your party must talk to me.");
   } else if (!em.startInstance(cm.getParty(), cm.getMap(), 1)) {
       cm.sendOk("Your party can't go in: too many or too few, a level that doesn't fit, or somebody is inside already.");
   }
   cm.dispose();
   ```

2. The event picks who may come (`getEligibleParty`), makes a run (`setup`), and brings everyone in (`playerEntry`).
3. Things happen: a monster dies, a clock runs out, someone leaves. For each, the server calls a function of the script.
4. It ends: `clearPQ` when they made it, `end` when not. `eim.dispose()` lets the maps go.

## A whole one

A party of 2 to 6, level 30 and up, has ten minutes to kill everything on a map. Save it as `scripts/event/MyPQ.js` and type `!reloadevents`.

```js
var minPlayers = 2, maxPlayers = 6;
var minLevel = 30, maxLevel = 200;
var recruitMap = 100000000;     // where the party has to stand
var entryMap = 990001000;       // where it takes place: a map of yours
var exitMap = 100000000;        // where they go after it
var eventTime = 10;             // minutes

function init() {}

function getMaxLobbies() {      // how many parties at once, in one channel
    return 1;
}

function getEligibleParty(party) {
    var eligible = [], hasLeader = false, list = party.toArray();
    for (var i = 0; i < list.length; i++) {
        var ch = list[i];
        if (ch.getMapId() == recruitMap && ch.getLevel() >= minLevel && ch.getLevel() <= maxLevel) {
            if (ch.isLeader()) {
                hasLeader = true;
            }
            eligible.push(ch);
        }
    }
    if (!hasLeader || eligible.length < minPlayers || eligible.length > maxPlayers) {
        eligible = [];
    }
    return Java.to(eligible, Java.type('net.server.world.PartyCharacter[]'));
}

function setup(level, lobbyid) {
    var eim = em.newInstance("MyPQ" + lobbyid);
    eim.getInstanceMap(entryMap).resetPQ(level);
    eim.startEventTimer(eventTime * 60000);
    return eim;
}

function afterSetup(eim) {}

function playerEntry(eim, player) {
    player.changeMap(eim.getMapInstance(entryMap), 0);
}

function allMonstersDead(eim) {
    eim.showClearEffect(entryMap);
    eim.giveEventPlayersExp(5000);
    eim.setEventCleared();
    eim.startEventTimer(10000);          // ten seconds to pick things up, then everyone leaves
}

function scheduledTimeout(eim) {         // the clock ran out
    end(eim);
}

function changedMap(eim, player, mapid) {
    if (mapid != entryMap) {             // walked out
        eim.unregisterPlayer(player);
        if (eim.getPlayerCount() < 1) {
            eim.dispose();
        }
    }
}

function playerExit(eim, player) {
    eim.unregisterPlayer(player);
    player.changeMap(exitMap, 0);
}

function end(eim) {
    var players = eim.getPlayers();
    for (var i = 0; i < players.size(); i++) {
        playerExit(eim, players.get(i));
    }
    eim.dispose();
}

function clearPQ(eim) { end(eim); }
function playerDead(eim, player) {}
function playerRevive(eim, player) { return true; }
function playerDisconnected(eim, player) { return 0; }
function leftParty(eim, player) { playerExit(eim, player); }
function disbandParty(eim) { end(eim); }
function changedLeader(eim, leader) {}
function monsterKilled(mob, eim) {}
function monsterValue(eim, mobId) { return 1; }
function playerUnregistered(eim, player) {}
function cancelSchedule() {}
function dispose(eim) {}
```

Leave none of these functions out: the server calls them by name.

`scripts/event/0_EXAMPLE.js` has them all with a word on each. To make one with several stages, read a real one that is near to what you want: `KerningPQ.js` and `HenesysPQ.js` are the simplest.

### What a run remembers

`eim.setProperty("stage", "2")`, `eim.getProperty("stage")`, `eim.setIntProperty`, `eim.getIntProperty`. An NPC inside gets at the run with `cm.getEventInstance()`.

### The banners

`eim.showClearEffect()` shows Clear and plays its sound, `eim.showWrongEffect()` shows Wrong. Both can be given a map.

## A boss that comes by itself

`scripts/event/AreaBossMano.js` and its like put a boss on a map and look again every few hours:

```js
var setupTask;

function init() {
    setupTask = em.schedule("start", 0);
}

function start() {
    var map = em.getChannelServer().getMapFactory().getMap(104000400);
    if (map.getMonsterById(2220000) == null) {
        const LifeFactory = Java.type('server.life.LifeFactory');
        const Point = Java.type('java.awt.Point');
        map.spawnMonsterOnGroundBelow(LifeFactory.getMonster(2220000), new Point(279, -496));
    }
    setupTask = em.schedule("start", 3 * 60 * 60 * 1000);       // in three hours
}

function cancelSchedule() {
    if (setupTask != null) {
        setupTask.cancel(true);
    }
}

function dispose() {}
```

## Expeditions

Zakum, Horntail and the like take more than a party. One player opens an **expedition** at the NPC, others sign up, and the leader begins it. Who may join is in `server/expeditions/ExpeditionType.java`:

| Expedition | Players | Level |
|---|---|---|
| Balrog, easy | 3 to 6 | 50 to 70 |
| Balrog | 6 to 30 | 50 and up |
| Zakum | 6 to 30 | 50 and up |
| Horntail | 6 to 30 | 80 and up |
| Scarlion and Targa | 6 to 30 | 100 and up |
| Showa's boss | 3 to 30 | 100 and up |
| Pink Bean | 6 to 30 | 120 and up |
| Crimsonwood Keep | 10 to 20 | 90 and up |
| Ariant Coliseum | 2 to 6 | 21 to 30 |

`!expeds` shows the ones going on. With `USE_ENABLE_SOLO_EXPEDITIONS` in [Settings](SETTINGS.md) one player is enough, which helps while testing. How often a day someone may enter is only counted with `USE_ENABLE_DAILY_EXPEDITIONS`.

## The ones there are

Party quests, by their script in `scripts/event`. Players and levels as the scripts have them.

| Script | What it is | Players | Level | Minutes |
|---|---|---|---|---|
| `HenesysPQ` | Moon Bunny's rice cakes | 3 to 6 | 10 and up | 10 |
| `KerningPQ` | Kerning City | 4 | 21 to 30 | 30 |
| `LudiPQ` | Ludibrium | 6 | 35 to 50 | 60 |
| `LudiMazePQ` | Ludibrium's maze | 3 to 6 | 51 to 70 | 15 |
| `EllinPQ` | Ellin Forest | 3 to 5 | 45 to 55 | 30 |
| `OrbisPQ` | Orbis, the Goddess's tower | 6 | 51 to 70 | 60 |
| `PiratePQ` | Herb Town, Lord Pirate | 3 to 6 | 55 to 100 | |
| `MagatiaPQ_A`, `MagatiaPQ_Z` | Magatia, for either society | 4 | 71 to 85 | 45 |
| `AmoriaPQ` | Amoria | 6 | 40 and up | 75 |
| `TreasurePQ` | The treasure map | 4 to 6 | 140 and up | 45 |
| `CWKPQ` | Crimsonwood Keep | 10 to 20 | 90 and up | |
| `HolidayPQ_1` to `_3` | The holiday quest | 3 to 6 | 10 to 30, 31 to 60, 61 and up | 15, 20, 10 |
| `CafePQ_1` to `_6` | The internet café | 3 to 6 | 21 to 120 | 45 |
| `BossRushPQ` | Boss rush | 3 to 6 | any | |
| `GuildQuest` | Sharenian, for guilds | 6 to 30 | any | 90 |
| `ZakumPQ`, `HorntailPQ` | The way to Zakum, the way to Horntail | 1 to 6 | 50 and up, 80 and up | 30 |

Fights: `ZakumBattle`, `HorntailBattle`, `PinkBeanBattle`, `BalrogBattle`, `BalrogBattle_Easy`, `ScargaBattle`, `ShowaBattle`, `PapulatusBattle`, `LatanicaBattle`, `DelliBattle`, `ElementalBattle`, `TD_Battle1` to `5`. Bosses of an area: `AreaBoss...`. Ships, trains and lifts: `Boats`, `Trains`, `Subway`, `Cabin`, `Genie`, `Hak`, `AirPlane`, `Elevator`. Job advancement: `3rdJob_...`, `4j...`.

`SkillTrials` holds the trials of the fourth job's skill quests, such as guarding Tylus, in one table: the rooms, the time, and who may come in (a party or not, how many, which jobs). One group at a time is in each. A door or an NPC asks it with `invokeFunction("enter", name, player)`; the answer is empty when they are in, else what stands in the way.

Monster Carnival, Ariant, the Dojo and Nett's Pyramid are partly in Java: `server/partyquest`.

## Testing one alone

- `!warp <mapid>` gets you to the NPC, `!level` and `!job` make you fit.
- `minPlayers = 1` in the script and `!reloadevents` let you in by yourself. Put it back after.
- `!killall` clears a map, `!pos` says where you stand, `!timermap <seconds>` shows a clock.
- If a run hangs, leave the map and `!reloadevents`.
