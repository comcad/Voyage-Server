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
 * @event: Holiday PQ
 */

// GMS-like event string data thanks to iHealForLove

const PacketCreator = Java.type('tools.PacketCreator');

var isPq = true;
var minPlayers = 3, maxPlayers = 6;
var minLevel = 61, maxLevel = 200;
var entryMap = 889100021;
var exitMap = 889100022;
var recruitMap = 889100020;
var clearMap = 889100022;

var minMapId = 889100021;
var maxMapId = 889100021;

var eventTime = 10;     // 10 minutes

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
    var itemSet = [4032094, 4032095];
    eim.setExclusiveItems(itemSet);
}

function setEventRewards(eim) {
    var itemSet, itemQty, evLevel, expStages;

    evLevel = 3;    //Rewards at Hard difficulty
    itemSet = [1302080, 1002033, 2022153, 2022042, 2020006, 2020009, 2020016, 2020024, 4010006, 4010007, 4020004, 4020005, 4003002];
    itemQty = [1, 1, 1, 5, 20, 15, 10, 10, 2, 4, 4, 4, 1];
    eim.setEventRewards(evLevel, itemSet, itemQty);

    evLevel = 2;    //Rewards at Normal difficulty
    itemSet = [1302080, 1002033, 2012005, 2012006, 2020002, 2020025, 2020026, 4010003, 4010004, 4010005, 4020002, 4020003, 4020007];
    itemQty = [1, 1, 15, 15, 15, 10, 10, 3, 3, 3, 3, 3, 3];
    eim.setEventRewards(evLevel, itemSet, itemQty);

    evLevel = 1;    //Rewards at Easy difficulty
    itemSet = [1002033, 2012005, 2012006, 2020002, 2022006, 2022002, 4010000, 4010001, 4010002, 4020000, 4020001, 4020006];
    itemQty = [1, 15, 15, 10, 5, 5, 2, 2, 2, 2, 2, 2];
    eim.setEventRewards(evLevel, itemSet, itemQty);

    expStages = [210, 620, 500, 1400, 950, 2200];    //bonus exp given on CLEAR stage signal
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
    var eim = em.newInstance("Holiday3_" + lobbyid);
    eim.setProperty("level", level);
    eim.setProperty("stage", "0");
    eim.setProperty("missingDrops", "0");
    eim.setProperty("snowmanLevel", "1");
    eim.setProperty("snowmanStep", "0");
    eim.setProperty("bossDead", "false");

    var mapobj = eim.getInstanceMap(entryMap);
    mapobj.resetPQ(level);
    mapobj.allowSummonState(true);
    spawnSnowman(mapobj, 9400317 + (5 * level));

    respawnStages(eim);
    absorbVigor(eim);
    eim.startEventTimer(eventTime * 60000);
    setEventRewards(eim);
    setEventExclusives(eim);
    return eim;
}

function afterSetup(eim) {}

function respawnStages(eim) {
    eim.getInstanceMap(entryMap).instanceMapRespawn();
    eim.schedule("respawnStages", 1000);     // (each monster keeps its own time)
}

function spawnSnowman(mapobj, mobId) {
    const LifeFactory = Java.type('server.life.LifeFactory');
    const Point = Java.type('java.awt.Point');
    mapobj.spawnMonsterOnGroundBelow(LifeFactory.getMonster(mobId), new Point(-180, 15));
}

function getSnowman(eim) {
    return eim.getInstanceMap(entryMap).getMonsterById(9400316 + (5 * eim.getIntProperty("level")) + eim.getIntProperty("snowmanLevel"));
}

// how far each size of the snowman reaches to the left and to the right of where it stands
const snowmanReach = [[56, 50], [51, 82], [64, 87], [127, 164], [192, 126]];

// the snowman takes in every Snow Vigor lying on it, all at once
function absorbVigor(eim) {
    if (eim.isEventCleared() || eim.getProperty("snowmanLevel") == null) {     // over
        return;
    }
    eim.schedule("absorbVigor", 1000);

    var snowman = getSnowman(eim);
    if (snowman == null || eim.getIntProperty("snowmanLevel") >= 5) {
        return;
    }

    var mapobj = eim.getInstanceMap(entryMap);
    var reach = snowmanReach[eim.getIntProperty("snowmanLevel") - 1];
    var real = 0, fake = 0;
    var drops = mapobj.getItems();
    for (var i = 0; i < drops.size(); i++) {
        var drop = drops.get(i);
        var id = drop.getItemId();
        var dx = drop.getPosition().x - snowman.getPosition().x;
        var dy = snowman.getPosition().y - drop.getPosition().y;
        // (only what a player laid down: a monster killed beside the snowman leaves its Vigor to be picked up)
        if ((id != 4032094 && id != 4032095) || !drop.isPlayerDrop() || dx < -reach[0] || dx > reach[1] || dy < -30 || dy > 130) {
            continue;
        }

        drop.lockItem();
        try {
            if (drop.isPickedUp()) {
                continue;
            }
            mapobj.pickItemDrop(PacketCreator.removeItemFromMap(drop.getObjectId(), 0, 0), drop);
        } finally {
            drop.unlockItem();
        }

        if (id == 4032094) {
            real += drop.getItem().getQuantity();
        } else {
            fake += drop.getItem().getQuantity();
        }
    }

    for (var i = 0; i < fake; i++) {
        snowmanSnackFake(eim);
    }
    if (real > 0) {
        snowmanSnack(eim, snowman, real);
    }
}

function snowmanHeal(eim) {
    if (eim.getProperty("snowmanLevel") == null) {     // over
        return;
    }

    var difficulty = eim.getIntProperty("level");
    var snowman = getSnowman(eim);
    if (snowman == null || eim.isEventCleared()) {
        return;
    }

    snowman.heal(200 + 200 * difficulty, 0);
    eim.schedule("snowmanHeal", 10 * 1000);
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

function changedMap(eim, player, mapid) {
    if (mapid < minMapId || mapid > maxMapId) {
        if (eim.isEventTeamLackingNow(true, minPlayers, player)) {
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
    if (eim.isEventTeamLackingNow(true, minPlayers, player)) {
        eim.unregisterPlayer(player);
        end(eim);
    } else {
        eim.unregisterPlayer(player);
    }
}

function playerDisconnected(eim, player) {
    if (eim.isEventTeamLackingNow(true, minPlayers, player)) {
        eim.unregisterPlayer(player);
        end(eim);
    } else {
        eim.unregisterPlayer(player);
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

function giveRandomEventReward(eim, player) {
    eim.giveEventReward(player);
}

function clearPQ(eim) {
    eim.setEventCleared();
    eim.giveEventPlayersStageReward(2 * eim.getIntProperty("level"));
    eim.showClearEffect();

    eim.applyEventPlayersItemBuff(2022438);
}

function isScrooge(mob) {
    var mobid = mob.getId();
    return mobid >= 9400319 && mobid <= 9400321;
}

function monsterKilled(mob, eim) {
    try {
        if (eim.isEventCleared()) {
            return;
        } else if (isScrooge(mob)) {
            eim.setProperty("bossDead", "true");     // the leader brings the news to the Snow Spirit
            return;
        }

        var rnd = Math.random();
        var forceDrop = false;
        if (rnd >= 0.42) {   // 42% chance of dropping token
            var miss = eim.getIntProperty("missingDrops");
            if (miss < 5) {
                eim.setIntProperty("missingDrops", miss + 1);
                return;
            }

            forceDrop = true;
        }

        var mapObj = mob.getMap();
        const Item = Java.type('client.inventory.Item');
        var itemObj = new Item((forceDrop || Math.random() < 0.77) ? 4032094 : 4032095, 0, 1);   // 77% chance of not fake
        var dropper = eim.getPlayers().get(0);

        mapObj.spawnItemDrop(mob, dropper, itemObj, mob.getPosition(), true, false);
        eim.setIntProperty("missingDrops", 0);
    } catch (err) {
    } // PQ not started yet
}

function allMonstersDead(eim) {}

function friendlyKilled(mob, eim, hasKiller) {
    if (!hasKiller) {   // it only grows
        return;
    }

    eim.setIntProperty("snowmanStep", 0);
    var smaller = mob.getStats().getRevives();
    if (smaller == null || smaller.isEmpty()) {
        end(eim);
    } else {
        eim.setIntProperty("snowmanLevel", smaller.get(0) - (9400316 + (5 * eim.getIntProperty("level"))));
    }
}

function snowmanEvolve(eim, snowman) {
    var mapobj = eim.getInstanceMap(entryMap);
    var difficulty = eim.getIntProperty("level");
    var curLevel = eim.getIntProperty("snowmanLevel");

    mapobj.killMonster(snowman, null, false, 2);
    eim.setIntProperty("snowmanLevel", curLevel + 1);
    spawnSnowman(mapobj, 9400317 + (5 * difficulty) + curLevel);

    if (curLevel >= 4) {
        mapobj.allowSummonState(false);
        mapobj.killAllMonstersNotFriendly();
        eim.giveEventPlayersStageReward(2 * difficulty - 1);

        // the grown snowman lets fall what wakes the reactor that calls Scrooge
        const Item = Java.type('client.inventory.Item');
        const Point = Java.type('java.awt.Point');
        mapobj.spawnItemDrop(getSnowman(eim), eim.getPlayers().get(0), new Item(4032200, 0, 1), new Point(-188, 130), true, false);
    }
}

// called by the reactors "Check the condition of Scrooge!"
function summonScrooge(eim) {
    const LifeFactory = Java.type('server.life.LifeFactory');
    const Point = Java.type('java.awt.Point');
    snowmanHeal(eim);
    eim.getInstanceMap(entryMap).spawnMonsterOnGroundBelow(LifeFactory.getMonster(9400318 + eim.getIntProperty("level")), new Point(-180, 15));
}

function snowmanSnack(eim, snowman, count) {
    var difficulty = eim.getIntProperty("level");
    var snowmanLevel = eim.getIntProperty("snowmanLevel");
    var step = eim.getIntProperty("snowmanStep") + count;

    snowman.heal(count * (difficulty == 3 ? 600 : 200 + (200 * snowmanLevel)), 0);
    for (var i = 0; i < count; i++) {
        eim.dropMessage(6, "The snowman absorbed the Snow Vigor!");
    }

    if (step > 2 + (difficulty * snowmanLevel)) {
        step = 0;
        snowmanEvolve(eim, snowman);
    }

    eim.setIntProperty("snowmanStep", step);
}

function snowmanSnackFake(eim) {
    var step = eim.getIntProperty("snowmanStep");
    if (step > 0) {
        eim.setIntProperty("snowmanStep", step - 1);
    }

    eim.dropMessage(5, "The snowman absorbed a Fake Snow Vigor!");
}


function cancelSchedule() {}

function dispose(eim) {}

