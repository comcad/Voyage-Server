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
 * @event: Sharenian Guild PQ
 */

var isPq = true;
var minPlayers = 6, maxPlayers = 30;
var minLevel = 1, maxLevel = 255;
var entryMap = 990000000;
var exitMap = 990001100;
var recruitMap = 101030104;
var clearMap = 990001000;

var minMapId = 990000000;
var maxMapId = 990001101;

var waitTime = 180;     // seconds until the door to Sharenian opens
var eventTime = 5580;   // seconds in all: these, and 90 minutes
var bonusTime = 40;     // seconds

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

    reqStr += "\r\n    All members of the same guild";

    reqStr += "\r\n    Time limit: ";
    reqStr += (eventTime - waitTime) / 60 + " minutes";

    em.setProperty("party", reqStr);
}

function setEventExclusives(eim) {
    var itemSet = [1032033, 4001024, 4001025, 4001026, 4001027, 4001028, 4001029, 4001030, 4001031, 4001032, 4001033, 4001034, 4001035, 4001036, 4001037];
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

    var guildId = 0;

    if (party.size() > 0) {
        var partyList = party.toArray();

        for (var i = 0; i < party.size(); i++) {
            var ch = partyList[i];
            if (ch.isLeader()) {
                guildId = ch.getGuildId();
                break;
            }
        }

        for (var i = 0; i < party.size(); i++) {
            var ch = partyList[i];

            if (ch.getMapId() == recruitMap && ch.getLevel() >= minLevel && ch.getLevel() <= maxLevel && ch.getGuildId() == guildId) {
                if (ch.isLeader()) {
                    hasLeader = true;
                }
                eligible.push(ch);
            }
        }
    }

    if (!(hasLeader)) {
        eligible = [];
    }
    return Java.to(eligible, Java.type('net.server.world.PartyCharacter[]'));
}

function setup(level, lobbyid) {
    var eim = em.newInstance("Guild" + lobbyid);
    eim.setProperty("level", level);

    eim.setProperty("guild", 0);
    eim.setProperty("canJoin", 1);

    eim.getInstanceMap(990000000).resetPQ(level);
    eim.getInstanceMap(990000100).resetPQ(level);
    eim.getInstanceMap(990000200).resetPQ(level);
    eim.getInstanceMap(990000300).resetPQ(level);
    eim.getInstanceMap(990000301).resetPQ(level);
    eim.getInstanceMap(990000400).resetPQ(level);
    eim.getInstanceMap(990000401).resetPQ(level);
    eim.getInstanceMap(990000410).resetPQ(level);
    eim.getInstanceMap(990000420).resetPQ(level);
    eim.getInstanceMap(990000430).resetPQ(level);
    eim.getInstanceMap(990000431).resetPQ(level);
    eim.getInstanceMap(990000440).resetPQ(level);
    eim.getInstanceMap(990000500).resetPQ(level);
    eim.getInstanceMap(990000501).resetPQ(level);
    eim.getInstanceMap(990000502).resetPQ(level);
    eim.getInstanceMap(990000501).shuffleReactors();
    eim.getInstanceMap(990000502).shuffleReactors();
    eim.getInstanceMap(990000600).resetPQ(level);
    eim.getInstanceMap(990000610).resetPQ(level);
    eim.getInstanceMap(990000611).resetPQ(level);
    eim.getInstanceMap(990000620).resetPQ(level);
    eim.getInstanceMap(990000630).resetPQ(level);
    eim.getInstanceMap(990000631).resetPQ(level);
    eim.getInstanceMap(990000640).resetPQ(level);
    eim.getInstanceMap(990000641).resetPQ(level);
    eim.getInstanceMap(990000700).resetPQ(level);
    eim.getInstanceMap(990000800).resetPQ(level);
    eim.getInstanceMap(990000900).resetPQ(level);
    eim.getInstanceMap(990001000).resetPQ(level);
    eim.getInstanceMap(990001100).resetPQ(level);
    eim.getInstanceMap(990001101).resetPQ(level);

    respawnStages(eim);

    eim.setProperty("start", "" + Date.now());
    eim.startEventTimer(eventTime * 1000);
    eim.schedule("tellThreeMinutes", 1000);
    eim.schedule("tellOneMinute", 120 * 1000);
    eim.schedule("tellHalfMinute", 150 * 1000);
    eim.schedule("openDoor", waitTime * 1000);

    setEventRewards(eim);
    setEventExclusives(eim);

    return eim;
}

function tellAtDoor(eim, message) {
    const PacketCreator = Java.type('tools.PacketCreator');
    eim.getInstanceMap(entryMap).broadcastMessage(PacketCreator.serverNotice(0, message));
}

function tellThreeMinutes(eim) {
    tellAtDoor(eim, "The door to Sharenian will open in 3 minutes. Be prepared to enter the instance.");
}

function tellOneMinute(eim) {
    const PacketCreator = Java.type('tools.PacketCreator');
    tellAtDoor(eim, "The door to Sharenian will open in 1 minute. Be prepared to enter the instance.");
    eim.getInstanceMap(entryMap).broadcastMessage(PacketCreator.serverNotice(7, "#e<Guild Quest Notice>#n\n\nSearch through the remains of the legendary Sharenian empire and find clues on #e#rRubian#k#n and its whereabouts. \n\n1.   The Guild Quest will be canceled if less than #r6#k Guild Members enter the instance before the door to Sharenian opens.\n2.   During the Guild Quest, if the participating members of the guild reach below #r6#k, the quest will end prematurely. Good luck!", 9040011));
}

function tellHalfMinute(eim) {
    tellAtDoor(eim, "The door to Sharenian will open in 30 seconds. Be prepared to enter the instance.");
}

function openDoor(eim) {
    eim.setProperty("canJoin", 0);
    tellAtDoor(eim, "The door to Sharenian has opened!");
    eim.getInstanceMap(entryMap).getPortal("join00").setScriptName("guildwaitingenter");

    if (!isLeaderHere(eim)) {
        endSoon(eim, 0x4B);
    } else if (eim.getPlayerCount() < minPlayers) {
        endSoon(eim, 0x4A);
    }
}

function isLeaderHere(eim) {
    return eim.getPlayers().stream().anyMatch(chr => chr.getId() == eim.getLeaderId());
}

// Too few are left (0x4A), or who registered the guild is gone (0x4B): it's over in 5 seconds
function endSoon(eim, notice) {
    if (eim.getProperty("ending") != null || eim.isEventCleared()) {
        return;
    }
    eim.setProperty("ending", "1");

    const GuildPackets = Java.type('net.server.guild.GuildPackets');
    var packet = GuildPackets.genericGuildMessage(notice);
    eim.getPlayers().forEach(chr => chr.sendPacket(packet));
    eim.schedule("end", 5000);
}

// Guild points, once for each part of the quest
function gainGuildPoints(eim, player, part, points) {
    if (eim.setProperty("points_" + part, "1", true) == null && player.getGuild() != null) {
        player.getGuild().gainGP(points);
    }
}

// A Longinus Spear is back in its place; with the fourth the door in the Hall of the Knight opens and the castle trembles
function placeSpear(eim) {
    var gate = eim.getInstanceMap(990000400).getReactorByName("speargate");
    gate.forceHitReactor(gate.getState() + 1);

    if (gate.getState() == 4) {
        const PacketCreator = Java.type('tools.PacketCreator');
        [990000400, 990000410, 990000420, 990000430, 990000431, 990000440].forEach(
            id => eim.getInstanceMap(id).broadcastMessage(PacketCreator.trembleEffect(0, 1000)));
    }
}

function afterSetup(eim) {
    var leader = em.getChannelServer().getPlayerStorage().getCharacterById(eim.getLeaderId());
    if (leader != null) {
        eim.setProperty("guild", "" + leader.getGuildId());
    }
}

function respawnStages(eim) {}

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

function changedMap(eim, player, mapid) {
    if (mapid < minMapId || mapid > maxMapId || (mapid == exitMap && !eim.isEventCleared())) {
        left(eim, player);
    }
}

// Someone left the quest: before the door has opened others may still come in
function left(eim, player) {
    eim.unregisterPlayer(player);
    if (eim.getPlayerCount() == 0) {
        eim.dispose();
    } else if (eim.getIntProperty("canJoin") == 0) {
        if (player.getId() == eim.getLeaderId()) {
            endSoon(eim, 0x4B);
        } else if (eim.getPlayerCount() < minPlayers) {
            endSoon(eim, 0x4A);
        }
    }
}

function afterChangedMap(eim, player, mapid) {}

function changedLeader(eim, leader) {}

function playerDead(eim, player) {}

function playerRevive(eim, player) {
    return true;    // at the start of the way to the castle, as the maps say
}

function playerDisconnected(eim, player) {
    left(eim, player);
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

    eim.warpEventTeam(clearMap);
    eim.startEventTimer(bonusTime * 1000);
}

function monsterKilled(mob, eim) {}

function allMonstersDead(eim) {}

function cancelSchedule() {}

function dispose(eim) {
    em.schedule("reopenGuildQuest", em.getLobbyDelay() * 1.5 * 1000);
}

function reopenGuildQuest() {
    em.endGuildTurn();
    em.callNextGuild();
}