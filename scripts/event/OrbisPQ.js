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
 * @event: Orbis PQ
 */

var isPq = true;
var minPlayers = 6, maxPlayers = 6;    // to start
var stayPlayers = 5;       // with fewer than this the run is over
var minLevel = 51, maxLevel = 70;
var entryMap = 920010000;
var exitMap = 920011200;
var recruitMap = 200080101;
var clearMap = 920011300;

var minMapId = 920010000;
var maxMapId = 920011300;

var eventTime = 60;     // 60 minutes
var bonusTime = 1;      // in the treasure storage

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
    var itemSet = [4001044, 4001045, 4001046, 4001047, 4001048, 4001049, 4001050, 4001051, 4001052, 4001053, 4001054, 4001055, 4001056, 4001057, 4001058, 4001059, 4001060, 4001061, 4001062, 4001063, 4001074];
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
    var eim = em.newInstance("Orbis" + lobbyid);
    eim.setPartyQuest(1203);
    eim.setProperty("level", level);

    eim.setRepeatExpShare(0.7);

    eim.getInstanceMap(920010000).resetPQ(level);
    eim.getInstanceMap(920010100).resetPQ(level);
    eim.getInstanceMap(920010200).resetPQ(level);
    eim.getInstanceMap(920010300).resetPQ(level);
    eim.getInstanceMap(920010400).resetPQ(level);
    eim.getInstanceMap(920010500).resetPQ(level);
    eim.getInstanceMap(920010600).resetPQ(level);
    eim.getInstanceMap(920010601).resetPQ(level);
    eim.getInstanceMap(920010602).resetPQ(level);
    eim.getInstanceMap(920010603).resetPQ(level);
    eim.getInstanceMap(920010604).resetPQ(level);
    eim.getInstanceMap(920010700).resetPQ(level);
    eim.getInstanceMap(920010800).resetPQ(level);
    eim.getInstanceMap(920010900).resetPQ(level);
    eim.getInstanceMap(920010910).resetPQ(level);
    eim.getInstanceMap(920010911).resetPQ(level);
    eim.getInstanceMap(920010912).resetPQ(level);
    eim.getInstanceMap(920010920).resetPQ(level);
    eim.getInstanceMap(920010921).resetPQ(level);
    eim.getInstanceMap(920010922).resetPQ(level);
    eim.getInstanceMap(920010930).resetPQ(level);
    eim.getInstanceMap(920010931).resetPQ(level);
    eim.getInstanceMap(920010932).resetPQ(level);
    eim.getInstanceMap(920011000).resetPQ(level);
    eim.getInstanceMap(920011100).resetPQ(level);
    eim.getInstanceMap(920011200).resetPQ(level);
    eim.getInstanceMap(920011300).resetPQ(level);

    respawnStages(eim);

    // the lobby's records and the garden's pots are somewhere else each time
    shuffle(eim.getInstanceMap(920010400), [[2002004, 2002010]]);
    shuffle(eim.getInstanceMap(920010800), [[2001000, 2001001], [2002003, 2002003]]);

    // the music player takes any record
    eim.getInstanceMap(920010400).getReactorByName("music").setEventState(-1);

    // now and then a jail has a second box
    [920010912, 920010922, 920010932].forEach((jail, i) => {
        if (Math.random() < 0.2) {
            eim.getInstanceMap(jail).getReactorByName("party3_box0" + (i + 1)).forceHitReactor(1);
        }
    });

    // Eak's light and Minerva's statue take their item (a Magic Cloud, the Root of Life) only in a late state, and the
    // states before it have no events, which the map's reactors are loaded without: nothing could move them on. They
    // start where they wait for their item.
    eim.getInstanceMap(920010000).getReactorByName("eak").forceHitReactor(20);
    eim.getInstanceMap(920010100).getReactorByName("minerva").forceHitReactor(6);

    eim.startEventTimer(eventTime * 60000);
    setEventExclusives(eim);

    return eim;
}

function shuffle(map, ranges) {
    var list = new (Java.type('java.util.ArrayList'))();
    ranges.forEach(r => list.addAll(map.getReactorsByIdRange(r[0], r[1])));
    map.shuffleReactors(list);
}

// Wonky's blessing: a warrior, a magician, a bowman and a thief in the party
function afterSetup(eim) {
    var players = eim.getPlayers(), jobs = [];
    for (var i = 0; i < players.size(); i++) {
        jobs.push(Math.floor(players.get(i).getJob().getId() / 100));
    }

    if ([1, 2, 3, 4].every(job => jobs.includes(job))) {
        var rnd = Math.floor(Math.random() * 4);
        eim.applyEventPlayersItemBuff(2022090 + rnd);
        eim.dropMessage(6, "For fulfilling Wonky's request, your " + ["MAGIC AND WEAPON ATTACK", "MAGIC AND WEAPON DEFENSE", "ACCURACY AND AVOIDABILITY", "SPEED AND JUMP"][rnd] + " have been increased for 30 minutes.");
    }
}

function respawnStages(eim) {
    // the entrance's cloud boxes come back once broken: only some can be reached before Eak takes the party up, and
    // he wants 20 Magic Clouds at once
    var map = eim.getMapInstance(920010000);
    for (var i = 1; i <= 20; i++) {
        var r = map.getReactorByName("cloud" + i);
        if (r != null && r.getState() != 0) {
            r.forceHitReactor(0);
        }
    }
    eim.schedule("respawnStages", 30 * 1000);
}

function playerEntry(eim, player) {
    var map = eim.getMapInstance(entryMap);
    player.changeMap(map, map.getPortal(0));

    var texttt = "Hi, my name is Eak, the Chamberlain of the Goddess. Don't be alarmed; you won't be able to see me right now. Back when the Goddess turned into a block of stone, I simultaneously lost my own power. If you gather up the power of the Magic Cloud of Orbis, however, then I'll be able to recover my body and re-transform back to my original self. Please collect #b20#k Magic Clouds and bring them back to me. Right now, you'll only see me as a tiny, flickering light.";
    player.getAbstractPlayerInteraction().npcTalk(2013001, texttt);
}

function scheduledTimeout(eim) {
    if (eim.isEventCleared()) {
        eim.warpEventTeam(clearMap);
    } else {
        end(eim);
    }
}

function playerUnregistered(eim, player) {
    player.cancelEffect(2022090);
    player.cancelEffect(2022091);
    player.cancelEffect(2022092);
    player.cancelEffect(2022093);
}

function playerExit(eim, player) {
    eim.unregisterPlayer(player);
    player.changeMap(exitMap, 0);
}

function playerLeft(eim, player) {
    if (!eim.isEventCleared()) {
        playerExit(eim, player);
    }
}

function changedMap(eim, player, mapid) {
    if (mapid < minMapId || mapid > maxMapId || mapid == exitMap) {
        if (eim.isEventTeamLackingNow(true, stayPlayers, player)) {
            eim.unregisterPlayer(player);
            end(eim);
        } else {
            eim.unregisterPlayer(player);
        }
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
    if (eim.isEventTeamLackingNow(true, stayPlayers, player)) {
        eim.unregisterPlayer(player);
        end(eim);
    } else {
        eim.unregisterPlayer(player);
    }
}

function playerDisconnected(eim, player) {
    if (eim.isEventTeamLackingNow(true, stayPlayers, player)) {
        eim.unregisterPlayer(player);
        end(eim);
    } else {
        eim.unregisterPlayer(player);
    }
}

function leftParty(eim, player) {
    if (eim.isEventTeamLackingNow(false, stayPlayers, player)) {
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

function giveRandomEventReward(eim, player) {
    eim.giveEventReward(player);
}

function clearPQ(eim) {
    eim.setEventCleared();
    eim.restartEventTimer(bonusTime * 60000);
}

function monsterKilled(mob, eim) {
    // the last Cellion of the storage has the statue's second piece
    if (mob.getId() == 9300040 && eim.getProperty("lastCellion") == "" + mob.getObjectId()) {
        const Item = Java.type('client.inventory.Item');
        mob.getMap().spawnItemDrop(mob, eim.getPlayers().get(0), new Item(4001045, 0, 1), mob.getPosition(), true, false);
    }
}

function allMonstersDead(eim) {}

function cancelSchedule() {}

function dispose(eim) {}
