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
 * @event: Vs Balrog
 */

var isPq = true;
var minPlayers = 6, maxPlayers = 30;
var minLevel = 50, maxLevel = 255;
var entryMap = 105100300;
var exitMap = 105100100;
var recruitMap = 105100100;
var clearMap = 105100301;

var minMapId = 105100300;
var maxMapId = 105100301;

var minMobId = 8830000;
var maxMobId = 8830006;
var bossMobId = 8830003;

var eventTime = 30;         // 30 minutes
var releaseClawTime = 600;    // seconds until Balrog frees his left claw
var minHeldDamage = 50000;    // hit him for less than this until then and Mu Young pulls everyone out
var treasureTime = 2;         // minutes in the treasure room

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
    var itemSet = [];
    eim.setExclusiveItems(itemSet);
}

function setEventRewards(eim) {
    var itemSet, itemQty, evLevel, expStages;

    evLevel = 1;    //Rewards at clear PQ
    itemSet = [];
    itemQty = [];
    eim.setEventRewards(evLevel, itemSet, itemQty);

    expStages = [];    //bonus exp given on CLEAR stage signal
    eim.setEventClearStageExp(expStages);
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
    var eim = em.newInstance("Balrog" + lobbyid);
    eim.setProperty("level", level);
    eim.setProperty("boss", "0");
    eim.setProperty("treasure", "0");

    eim.getInstanceMap(105100300).resetPQ(level);
    eim.getInstanceMap(105100301).resetPQ(level);
    eim.schedule("releaseLeftClaw", releaseClawTime * 1000);

    respawnStages(eim);
    eim.startEventTimer(eventTime * 60000);
    setEventRewards(eim);
    setEventExclusives(eim);
    return eim;
}

function afterSetup(eim) {
    spawnBalrog(eim);
}

function respawnStages(eim) {}

function releaseLeftClaw(eim) {
    if (eim.isEventCleared() || eim.getPlayers().isEmpty()) {
        return;
    }

    var fight = eim.getObjectProperty("fight");
    if (fight.getHeldDamage() < minHeldDamage) {
        var players = eim.getPlayers();
        end(eim);
        for (var i = 0; i < players.size(); i++) {
            players.get(i).dropMessage(1, "Mu Young: That was a close call!! I can't believe you tried to fight Balrog when you are so weak... Draw Balrog's attention and continue hitting him for 10 minutes while I seal him up.");
        }
        return;
    }

    fight.wake();
    eim.getInstanceMap(entryMap).killMonster(8830006);
}

function monsterRevive(eim, mob) {
    if (mob.getId() == 8830001) {     // the left claw, free
        eim.getObjectProperty("fight").addPart(mob);
    }
}

function spawnBalrog(eim) {
    var mapObj = eim.getInstanceMap(entryMap);

    const BalrogFight = Java.type('server.life.BalrogFight');
    const Point = Java.type('java.awt.Point');
    eim.setObjectProperty("fight", new BalrogFight(mapObj, bossMobId, 8830000, 8830002, 8830006, new Point(412, 258)));
    mapObj.startMapEffect("Mu Young : Please keep Balrog from moving until I restore the power of the seal.", 5120025, 20000);
}

function lastWords(eim) {
    eim.getObjectProperty("fight").finish();
    eim.schedule("toTreasure", 3000);
}

function toTreasure(eim) {
    if (eim.getIntProperty("treasure") == 1) {
        return;
    }

    eim.setIntProperty("treasure", 1);
    eim.warpEventTeam(clearMap);
    eim.restartEventTimer(treasureTime * 60000);
}

function playerEntry(eim, player) {
    var map = eim.getMapInstance(entryMap);
    player.changeMap(map, map.getPortal(0));
}

function scheduledTimeout(eim) {
    if (eim.isEventCleared() && eim.getIntProperty("treasure") == 0) {     // time ran out over his last words
        toTreasure(eim);
        return;
    }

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

function changedMap(eim, player, mapid) {
    if (mapid < minMapId || mapid > maxMapId) {
        if (eim.isExpeditionTeamLackingNow(true, minPlayers, player)) {
            eim.unregisterPlayer(player);
            end(eim);
        } else {
            eim.unregisterPlayer(player);
        }
    }
}

function changedLeader(eim, leader) {}

function playerDead(eim, player) {}

function playerRevive(eim, player) { // player presses ok on the death pop up.
    if (eim.isExpeditionTeamLackingNow(true, minPlayers, player)) {
        eim.unregisterPlayer(player);
        end(eim);
    } else {
        eim.unregisterPlayer(player);
    }
}

function playerDisconnected(eim, player) {
    if (eim.isExpeditionTeamLackingNow(true, minPlayers, player)) {
        eim.unregisterPlayer(player);
        end(eim);
    } else {
        eim.unregisterPlayer(player);
    }
}

function leftParty(eim, player) {}

function disbandParty(eim) {}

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
    eim.stopEventTimer();
    eim.setEventCleared();
}

function isUnsealedBalrog(mob) {
    var balrogid = mob.getId() - 8830000;
    return balrogid >= 0 && balrogid <= 2;
}

/** Tristan's Successor (2244) wants him stopped 200 times. */
function countSealing(eim) {
    var players = eim.getPlayers();
    for (var i = 0; i < players.size(); i++) {
        var pi = players.get(i).getAbstractPlayerInteraction();
        if (players.get(i).getMapId() == entryMap && pi.isQuestStarted(2244)) {
            pi.setQuestProgress(2244, 0, pi.getQuestProgressInt(2244) + 1);
        }
    }
}

function monsterKilled(mob, eim) {
    if (isUnsealedBalrog(mob)) {
        var count = eim.getIntProperty("boss") + 1;
        eim.setIntProperty("boss", count);

        if (count == 3) {
            eim.setEventCleared();
            eim.restartEventTimer(eim.getTimeLeft());     // the clock runs on over his last words

            eim.dispatchRaiseQuestMobCount(bossMobId, entryMap);
            eim.dispatchRaiseQuestMobCount(9101003, entryMap); // thanks Atoot for noticing quest not getting updated after boss kill
            countSealing(eim);
            mob.getMap().broadcastBalrogVictory(eim.getLeader().getName());
            eim.schedule("lastWords", mob.getId() == 8830000 ? 7700 : 1500);     // once his body is down
        }
    }
}

function allMonstersDead(eim) {}

function cancelSchedule() {}

function dispose(eim) {
    var fight = eim.getObjectProperty("fight");
    if (fight != null) {
        fight.stop();
    }
}

