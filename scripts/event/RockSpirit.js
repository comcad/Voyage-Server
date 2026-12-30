/* 
 * This file is part of the OdinMS Maple Story Server
    Copyright (C) 2008 Patrick Huy <patrick.huy@frz.cc> 
                       Matthias Butz <matze@odinms.de>
                       Jan Christian Meyer <vimes@odinms.de>

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License version 3
    as published by the Free Software Foundation. You may not use, modify
    or distribute this program under any other version of the
    GNU Affero General Public License.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.

    You should have received a copy of the GNU Affero General Public License
    along with this program.  If not, see <http://www.gnu.org/licenses/>.
 */

var entryMap;
var exitMap;
var otherMap;

var minMapId = 103040410;
var maxMapId = 103040460;

var minPlayers = 1;
var fightTime = 60;
var timer = 1000 * 60 * fightTime;

function init() {
    exitMap = em.getChannelServer().getMapFactory().getMap(103040400);
    entryMap = em.getChannelServer().getMapFactory().getMap(103040410);
    otherMap = em.getChannelServer().getMapFactory().getMap(103040420);
}

function setup(level, lobbyid) {
    var eim = em.newInstance("RockSpirit_" + lobbyid);
    eim.setProperty("level", level);
    eim.setProperty("boss", "0");

    respawn(eim);
    eim.startEventTimer(timer);
    return eim;
}

function afterSetup(eim) {}

function respawn(eim) {
    var map = eim.getMapInstance(entryMap.getId());
    var map2 = eim.getMapInstance(otherMap.getId());
    map.allowSummonState(true);
    map2.allowSummonState(true);
    map.instanceMapRespawn();
    map2.instanceMapRespawn();
    eim.schedule("respawn", 10000);
}


function playerEntry(eim, player) {
    var amplifierMap = eim.getMapInstance(entryMap.getId());
    player.changeMap(amplifierMap, 1);
    eim.schedule("timeOut", timer);
}

function playerRevive(eim, player) {
    player.respawn(eim, exitMap);
    return false;
}

function playerDead(eim, player) {}

function playerDisconnected(eim, player) {
    if (eim.isEventTeamLackingNow(true, minPlayers, player)) {
        eim.unregisterPlayer(player);
        end(eim);
    } else {
        eim.unregisterPlayer(player);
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

function monsterValue(eim, mobId) {
    return -1;
}

function end(eim) {
    var party = eim.getPlayers();
    for (var i = 0; i < party.size(); i++) {
        playerExit(eim, party.get(i));
    }
    eim.dispose();
}

function leftParty(eim, player) {}

function disbandParty(eim) {}

function playerUnregistered(eim, player) {}

function playerExit(eim, player) {
    eim.unregisterPlayer(player);
    player.changeMap(exitMap, exitMap.getPortal(0));
}

function cancelSchedule() {}

function dispose() {}

function clearPQ(eim) {}

// The Spirit of Rock plays one of ten songs as he dies. Maestro Rho has three samples for each player and asks which of
// them it was (quest/2293.js).
function monsterKilled(mob, eim) {
    if (mob.getId() != 4300013) {
        return;
    }

    const PacketCreator = Java.type('tools.PacketCreator');
    var song = Math.floor(Math.random() * 10);
    mob.getMap().broadcastMessage(PacketCreator.environmentChange("quest2288/" + song, 4));

    var players = eim.getPlayers();
    for (var i = 0; i < players.size(); i++) {
        var player = players.get(i);
        player.sendPacket(PacketCreator.earnTitleMessage("Remember the song that is playing now!!!"));

        if (player.getQuestStatus(2293) != 2) {
            var samples = [];
            while (samples.length < 2) {
                var other = Math.floor(Math.random() * 10);
                if (other != song && samples.indexOf(other) < 0) {
                    samples.push(other);
                }
            }
            var place = Math.floor(Math.random() * 3);
            samples.splice(place, 0, song);
            player.getQuest(2293).setProgress(0, samples.join("") + (place + 1));
        }
    }
}

function allMonstersDead(eim) {}

function timeOut(eim) {
    end(eim);
}

// ---------- FILLER FUNCTIONS ----------

function scheduledTimeout(eim) {}

function changedLeader(eim, leader) {}

