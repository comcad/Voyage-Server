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
 * @npc: Agent Kitty
 * @map: 970030000 - Hidden Street - Exclusive Training Center
 * @func: Boss Rush PQ Reward Announcer
 */

const AGENT_POINTS = 9707;     // where a character's points and hats are kept
const HAT_POINTS = 200;

var status = -1;
var choice;

function start() {
    action(1, 0, 0);
}

function points() {
    var kept = cm.getPlayer().getAreaInfo(AGENT_POINTS);
    return (kept == null ? "0;0" : "" + kept).split(";").map(Number);
}

function action(mode, type, selection) {
    if (mode == -1 || (mode == 0 && type > 0)) {
        cm.dispose();
        return;
    }
    status++;

    var mapId = cm.getMapId();
    if (mapId == 970030000) {
        atTheCenter(selection);
    } else if (mapId <= 970030010) {
        atTheRestingSpot();
    } else if (status == 0) {
        cm.sendYesNo("Do you wish to abandon this instance?");
    } else {
        cm.warp(970030000);
        cm.dispose();
    }
}

function atTheRestingSpot() {
    var eim = cm.getEventInstance();
    if (!cm.isEventLeader()) {
        cm.sendOk("Wait for your party leader to give me the signal to proceed. If you want to quit, walk through the portal and you will be transported out.");
        cm.dispose();
    } else if (!eim.isEventTeamTogether()) {
        cm.sendOk("Please wait for your party to reassemble before proceeding.");
        cm.dispose();
    } else if (status == 0) {
        cm.sendYesNo("Are you ready to proceed to the next stages? Walk through the portal if you think you're done. Now, do you REALLY want to proceed?");
    } else {
        var restSpot = ((cm.getMapId() - 1) % 5) + 1;
        var lobby = eim.getIntProperty("lobby");
        eim.restartEventTimer([10, 15, 20, 30, 20][restSpot - 1] * 60000);
        eim.warpEventTeam((lobby < 12 ? 970030100 + lobby : 970040100 + lobby - 12) + 500 * restSpot);
        cm.dispose();
    }
}

function atTheCenter(selection) {
    if (status == 0) {
        cm.sendSimple("Agent Kitty trains parties of 3 to 6. #bYour agent points: " + points()[0] + "#k\r\n#b#L0#My party is ready.#l\r\n#L1#I want to trade in my agent points.#l\r\n#L2#I would like to hear more details.#l");
        return;
    }

    if (selection == 0) {
        enterTraining();
    } else if (selection == 1) {
        giveHat();
    } else {
        cm.sendOk("In here the strongest monsters of Maple World wait one after the other, from Mano to Pianus. Once a boss is beaten, the portal on the right gives you agent points: 1 for the first boss, 2 for the second and so on. After every 5 bosses there is a place to rest.\r\n\r\nFor every #b" + HAT_POINTS + "#k points you earn there is a #b#t1002797##k, and the fifth time it is the real #b#t1002800##k.\r\n\r\n#bAgent Meow#k trains those who come alone, #bAgent Kitty#k parties of 3 to 6 whose levels are no more than 30 apart.");
    }
    cm.dispose();
}

function giveHat() {
    var have = points();
    if (have[1] >= 5) {
        cm.sendOk("You already have everything I can give you, agent.");
    } else if (have[0] < HAT_POINTS * (have[1] + 1)) {
        cm.sendOk("You have #b" + have[0] + "#k agent points. Come back when you have #b" + HAT_POINTS * (have[1] + 1) + "#k.");
    } else {
        var last = have[1] == 4, hat = last ? 1002800 : 1002797;
        if (!cm.canHold(hat, 1)) {
            cm.sendOk("Please make some room in your Equip inventory first.");
            return;
        }
        cm.getPlayer().updateAreaInfo(AGENT_POINTS, have[0] + ";" + (have[1] + 1));
        cm.gainItem(hat, 1, false, true, last ? -1 : 3 * 24 * 60 * 60 * 1000);
        cm.sendOk("Well done, agent! Here is your #b#t" + hat + "##k.");
    }
}

function enterTraining() {
    if (cm.getParty() == null) {
        cm.sendOk("You can take part only if you are in a party.");
        return;
    }
    if (!cm.isLeader()) {
        cm.sendOk("Your party leader must talk to me to start.");
        return;
    }

    var em = cm.getEventManager("BossRushPQ");
    if (em.getEligibleParty(cm.getParty()).size() == 0) {
        cm.sendOk("I train parties of #b3 to 6#k members who are all here and whose levels are no more than #b30#k apart.");
        return;
    }
    for (var i = 12; i < 30; i++) {
        if (em.startInstance(i, cm.getParty(), cm.getPlayer().getMap(), 1)) {
            return;
        }
    }
    cm.sendOk("All the training rooms are in use. Please try again later, or on another channel.");
}
