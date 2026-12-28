/*
    This file is part of the HeavenMS MapleStory Server
    Copyleft (L) 2016 - 2019 RonanLana

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License as
    published by the Free Software Foundation version 3 as published by
    the Free Software Foundation. You may not use, modify or distribute
    this program under any other version of the GNU Affero General Public
    License.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.

    You should have received a copy of the GNU Affero General Public License
    along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

/**
 * @author: Ronan
 * @event: Pirate PQ
 */

var isPq = true;

var minPlayers = 3, maxPlayers = 6;
var minLevel = 55, maxLevel = 100;
var entryMap = 925100000;
var exitMap = 925100700;
var recruitMap = 251010404;
var clearMap = 925100600;

var minMapId = 925100000;
var maxMapId = 925100500;

var eventTime = 4;     // 4 minutes

const maxLobbies = 1;

function init() {
    setEventRequirements();
}

function getMaxLobbies() {
    return maxLobbies;
}

function setEventRequirements() {
    var reqStr = "";

    reqStr += "\r\n    Number of players: ";
    if (maxPlayers - minPlayers >= 1) {
        reqStr += minPlayers + " ~ " + maxPlayers;
    } else {
        reqStr += minPlayers;
    }

    reqStr += "\r\n    Level range: ";
    if (maxLevel - minLevel >= 1) {
        reqStr += minLevel + " ~ " + maxLevel;
    } else {
        reqStr += minLevel;
    }

    reqStr += "\r\n    Time limit: ";
    reqStr += eventTime + " minutes";

    em.setProperty("party", reqStr);
}

function setEventExclusives(eim) {
    var itemSet = [4001117, 4001119, 4001120, 4001121, 4001122, 4001123];
    eim.setExclusiveItems(itemSet);
}

function getEligibleParty(party) {      //selects, from the given party, the team that is allowed to attempt this event
    var eligible = [];
    var hasLeader = false;

    if (party.size() > 0) {
        var partyList = party.toArray();

        for (var i = 0; i < party.size(); i++) {
            var ch = partyList[i];

            if (ch.getMapId() == recruitMap && ch.getLevel() >= minLevel && ch.getLevel() <= maxLevel) {
                if (ch.isLeader()) {
                    hasLeader = true;
                }
                eligible.push(ch);
            }
        }
    }

    if (!(hasLeader && eligible.length >= minPlayers && eligible.length <= maxPlayers)) {
        eligible = [];
    }
    return Java.to(eligible, Java.type('net.server.world.PartyCharacter[]'));
}

function setup(level, lobbyid) {
    var eim = em.newInstance("Pirate" + lobbyid);
    eim.setPartyQuest(1204);
    eim.setProperty("level", level);

    eim.setProperty("curStage", "0");
    eim.setProperty("marks", "0");          // see Guon (2094002)
    eim.setProperty("openedChests", "0");
    eim.setProperty("hints", "[]");

    [925100000, 925100100, 925100200, 925100201, 925100202, 925100300, 925100301, 925100302, 925100400, 925100500].forEach(map => eim.getInstanceMap(map).resetPQ(level));
    [925100000, 925100200, 925100300].forEach(map => eim.getInstanceMap(map).shuffleReactors());

    // on the way to the ship there are more of them than the map has by itself
    summon(eim, 925100000, 9300108, [[-930, 220], [-630, 220], [-330, 220], [0, 220]]);
    summon(eim, 925100000, 9300109, [[-720, 220], [-420, 220], [-120, 220], [-1250, 0], [-950, 0]]);
    summon(eim, 925100000, 9300110, [[-820, 0], [-520, 0], [-242, 0], [50, 0]]);
    summon(eim, 925100000, 9300111, [[7, 0], [20, 0], [307, 0], [100, 220], [300, 220]]);

    // the head of the ship is empty until Guon is asked
    [9300114, 9300115, 9300116].forEach(mob => eim.getInstanceMap(925100100).setMobGen(mob, false));

    decks.forEach(deck => {
        summon(eim, deck, 9300123, [[300, 220], [0, 220], [300, 220], [600, 220], [200, 9], [500, 9], [800, 9]]);
        summon(eim, deck, 9300124, [[150, 220], [450, 220], [750, 220], [1200, 9], [1500, 9], [1800, 9]]);
        summon(eim, deck, 9300125, [[1050, 220], [1350, 220], [1650, 220], [1950, 220], [1350, 9], [1650, 9]]);
    });

    respawnStages(eim);

    startStage(eim, 1);
    setEventExclusives(eim);
    return eim;
}

const Point = Java.type('java.awt.Point');
const decks = [925100200, 925100300];
const servants = [925100202, 925100302];

// a stage: its maps, minutes, and what is said how many seconds after it began
const enraged = "The enraged pirates are looking for strangers intruding the ship. You'll need to defeat all the pirates and run through the deck.";
const hurry = "Time's running out. Quickly dispatch all the monsters and move on to the next spot.";
const stages = {
    1: {maps: [925100000], minutes: 4, hints: [[3, "The Pirate Ship is about to take off. Please defeat all the monsters within the time limit and hop on the ship."]]},
    2: {maps: [925100100], minutes: 6, hints: [[10, "Guon is searching for fellow travelers."], [340, "Time's running out. Quickly complete your mission and move on to the next spot."]]},
    3: {maps: [925100200, 925100201], minutes: 6, hints: [[10, enraged], [280, hurry]]},
    4: {maps: [925100300, 925100301], minutes: 6, hints: [[10, enraged], [280, hurry]]},
    5: {maps: [925100400], minutes: 6, hints: [[10, "Find the key and lock the door of the deck so the pirates won't be able to escape the place."], [280, hurry]]},
    6: {maps: [925100500], minutes: 8, hints: [[10, "The intimidating presence of the captain of the Pirate Ship, Lord Pirate, can be seen from afar."], [280, hurry]]}
};
const servantsTime = 60, servantsOpen = 50;     // seconds: in their room, and for others to follow

/** Three at each place. */
function summon(eim, mapid, mobid, places) {
    var map = eim.getInstanceMap(mapid);
    places.forEach(place => {
        for (var i = 0; i < 3; i++) {
            spawn(eim, map, mobid, place[0], place[1]);
        }
    });
}

function spawn(eim, map, mobid, x, y) {
    var mob = em.getMonster(mobid);
    eim.registerMonster(mob);
    map.spawnMonsterOnGroundBelow(mob, new Point(x, y));
}

function startStage(eim, stage) {
    eim.setIntProperty("curStage", stage);
    eim.restartEventTimer(stages[stage].minutes * 60000);
    servants.forEach(map => {
        on(eim, map).forEach(player => servantsClock(eim, player, map));     // (they have a clock of their own)
    });
    stages[stage].hints.forEach(hint => later(eim, hint[0], stages[stage].maps, hint[1]));
}

function later(eim, seconds, maps, text) {
    var hints = JSON.parse(eim.getProperty("hints"));
    hints.push([Date.now() + seconds * 1000, maps, text]);
    eim.setProperty("hints", JSON.stringify(hints));
    eim.schedule("sayHints", seconds * 1000 + 100);
}

const slack = 1000;     // what is scheduled can come this much early

function sayHints(eim) {
    var now = Date.now() + slack, hints = JSON.parse(eim.getProperty("hints"));
    eim.setProperty("hints", JSON.stringify(hints.filter(hint => hint[0] > now)));
    hints.filter(hint => hint[0] <= now).forEach(hint => say(eim, hint[1], hint[2]));
}

/** The players on a map. */
function on(eim, map) {
    return Java.from(eim.getInstanceMap(map).getCharacters().toArray());
}

function say(eim, maps, text) {
    maps.forEach(map => eim.getInstanceMap(map).broadcastStringMessage(6, text));
}

function afterSetup(eim) {
    var players = eim.getPlayers(), levels = 0, over70 = 0;
    for (var i = 0; i < players.size(); i++) {
        levels += players.get(i).getLevel();
        over70 += players.get(i).getLevel() > 70 ? 1 : 0;
    }
    eim.setIntProperty("over70", over70);
    eim.setIntProperty("level", Math.floor(levels / Math.max(players.size(), 1)));
}

function respawnStages(eim) {
    eim.getMapInstance(925100100).instanceMapRespawn();
    eim.getMapInstance(925100400).instanceMapRespawn();
    servants.forEach(map => {
        if (on(eim, map).length > 0) {
            eim.getMapInstance(map).instanceMapRespawn();
        }
    });
    eim.schedule("respawnStages", 10 * 1000);
}

function playerEntry(eim, player) {
    var map = eim.getMapInstance(entryMap);
    player.changeMap(map, map.getPortal(0));
}

function scheduledTimeout(eim) {
    end(eim);
}

function playerUnregistered(eim, player) {}

function playerExit(eim, player) {
    eim.unregisterPlayer(player);
    player.changeMap(exitMap, 0);
}

function playerLeft(eim, player) {
    if (!eim.isEventCleared()) {
        playerExit(eim, player);
    }
}

function changedMapInside(eim, mapid) {
    var stage = eim.getIntProperty("curStage") + 1;
    if (stage > 6 || mapid != stages[stage].maps[0]) {
        return;
    }

    startStage(eim, stage);
    if (stage == 3 || stage == 4) {
        // now and then Lord Pirate has a look himself, when nobody is over level 70
        if (eim.getIntProperty("over70") == 0 && eim.getProperty("peeked") == null && Math.random() < 0.2) {
            eim.setProperty("peeked", "1");
            spawn(eim, eim.getInstanceMap(mapid), 9300107, 1648, 30);
        }
    } else if (stage == 6) {
        var chests = eim.getIntProperty("openedChests");
        if (chests > 0) {
            say(eim, [925100400, 925100500], chests > 1
                ? "Lord Pirate has made an appearance. He seems very ticked off by the fact that the treasures in the chest have all disappeared."
                : "Lord Pirate has made an appearance. He seems ticked off by the fact that the treasures have been emptied out from a treasure chest.");
        }
        spawn(eim, eim.getInstanceMap(mapid), [9300119, 9300105, 9300106][Math.min(chests, 2)], 630, 213);
    }
}

// ---- Lord Pirate's servants: a room for a minute, open to the others for 50 seconds

/** Whether the room can (still) be entered; the first one opens it. */
function enterServants(eim, player, mapid) {
    var key = "servants" + mapid, since = eim.getProperty(key);
    if (since != null) {
        return Date.now() - Number(since) < servantsOpen * 1000;
    }

    eim.setProperty(key, "" + Date.now());
    say(eim, [mapid - 2, mapid - 1], player.getName() + " has entered Lord Pirate's Servant " + (mapid == servants[0] ? "I" : "II") + ". You'll be able to enter the said map for the next 50 seconds.");
    eim.getMapInstance(mapid).instanceMapRespawn();
    later(eim, 1, [mapid], "The disciples of Lord pirate have arrived, all of them very adept at hiding.");
    later(eim, servantsTime - 10, [mapid], "Time's running out. Please leave this place immediately.");
    eim.schedule("closeServants", servantsTime * 1000);
    return true;
}

function servantsLeft(eim, mapid) {
    return Math.max(0, Math.ceil((Number(eim.getProperty("servants" + mapid)) + servantsTime * 1000 - Date.now()) / 1000));
}

function servantsClock(eim, player, mapid) {
    player.sendPacket(Java.type('tools.PacketCreator').getClock(servantsLeft(eim, mapid)));
}

/** Whoever is still in there when the minute is over is out of the quest. */
function closeServants(eim) {
    servants.forEach(map => {
        if (eim.getProperty("servants" + map) != null && servantsLeft(eim, map) <= slack / 1000) {
            on(eim, map).forEach(player => player.changeMap(exitMap, 0));
        }
    });
}

function afterChangedMap(eim, player, mapid) {
    if (servants.includes(mapid)) {
        servantsClock(eim, player, mapid);
    }
}

function changedMap(eim, player, mapid) {
    if (mapid < minMapId || mapid > maxMapId) {
        if (eim.isEventTeamLackingNow(true, minPlayers, player)) {
            eim.unregisterPlayer(player);
            end(eim);
        } else {
            eim.unregisterPlayer(player);
        }
    } else {
        changedMapInside(eim, mapid);
    }
}

function changedLeader(eim, leader) {
    var mapid = leader.getMapId();
    if (!eim.isEventCleared() && (mapid < minMapId || mapid > maxMapId)) {
        end(eim);
    }
}

function playerDead(eim, player) {}

function playerRevive(eim, player) { // player presses ok on the death pop up.
    if (eim.isEventTeamLackingNow(true, minPlayers, player)) {
        eim.unregisterPlayer(player);
        end(eim);
    } else {
        eim.unregisterPlayer(player);
    }
}


function playerDisconnected(eim, player) {
    if (eim.isEventTeamLackingNow(true, minPlayers, player)) {
        end(eim);
    } else {
        playerExit(eim, player);
    }
}

function leftParty(eim, player) {
    if (eim.isEventTeamLackingNow(false, minPlayers, player)) {
        end(eim);
    } else {
        playerLeft(eim, player);
    }
}

function disbandParty(eim) {
    if (!eim.isEventCleared()) {
        end(eim);
    }
}

function monsterValue(eim, mobId) {
    return 1;
}

function end(eim) {
    var party = eim.getPlayers();
    for (var i = 0; i < party.size(); i++) {
        playerExit(eim, party.get(i));
    }
    eim.dispose();
}

/** Wu Yang's thanks: less for a party with someone over level 70. */
function clearPQ(eim) {
    if (eim.isEventCleared()) {
        return;
    }
    eim.stopEventTimer();
    eim.setEventCleared();

    var level = eim.getIntProperty("level"), exp = 42000;
    if (eim.getIntProperty("over70") > 0) {
        exp = level <= 70 ? 35000 : level <= 80 ? 28000 : level <= 90 ? 20000 : 10000;
    }
    if (exp < 35000) {
        say(eim, [925100500], "One of the members of your party is over Level 70, and therefore, the EXP earned for quest-clearing will decrease a bit.");
    }
    eim.giveEventPlayersExp(exp);

    // how often each has defeated him, for the hats
    var players = eim.getPlayers();
    for (var i = 0; i < players.size(); i++) {
        var count = Number(players.get(i).getAreaInfo(7040) || 0);
        players.get(i).updateAreaInfo(7040, "" + Math.min(count + 1, 500));
    }

    eim.warpEventTeam(clearMap);
}

function monsterKilled(mob, eim) {
    if ([9300119, 9300105, 9300106].includes(mob.getId())) {
        mob.getMap().broadcastStringMessage(5, "Miss Wu has been saved from Lord Pirate");
        eim.spawnNpc(2094001, new Point(759, 233), mob.getMap());
    }
}

function allMonstersDead(eim) {}

function cancelSchedule() {}

function dispose(eim) {}
