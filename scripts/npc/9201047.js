/*
	This file is part of the OdinMS Maple Story Server
    Copyright (C) 2008 Patrick Huy <patrick.huy@frz.cc>
		       Matthias Butz <matze@odinms.de>
		       Jan Christian Meyer <vimes@odinms.de>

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
 * The Glimmer Man, 1st stage of the Amorian Challenge (670010200) and its way out (670011000)
 * Has a mirror to be broken, and sends you home
 */

// Several pages in a row, then what follows them (nothing when the talk is ended early)
var pages, page, then;

function tell(lines, next) {
    pages = [].concat(lines);
    page = 0;
    then = next;
    turn();
}

function turn() {
    var last = page == pages.length - 1 && !then;
    if (last && page == 0) {
        cm.sendOk(pages[page]);
        cm.dispose();
    } else if (last) {
        cm.sendPrev(pages[page]);
    } else if (page > 0) {
        cm.sendNextPrev(pages[page]);
    } else {
        cm.sendNext(pages[page]);
    }
}

function told(mode) {
    page += mode == 1 ? 1 : -1;
    if (page < 0) {
        cm.dispose();
    } else if (page < pages.length) {
        turn();
    } else if (then) {
        var next = then;
        next();
    } else {
        cm.dispose();
    }
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else {
        told(mode);
    }
}

const HAMMER = 4031596, SHARD = 4031595;
var eim;

function start() {
    eim = cm.getEventInstance();

    if (cm.getMapId() == 670011000) {
        tell("I'll send you out of this area right now.", function () {
            cm.warp(670010000, "st00");
            for (var item = 4031592; item <= 4031597; item++) {
                cm.removeAll(item);
            }
            cm.dispose();
        });
    } else if (eim == null) {
        cm.dispose();
    } else {
        mirror(eim.getProperty("mirror"));
    }
}

function mirror(how) {
    if (how == "end") {
        tell("Alright, now I'll send you back up to see Amos!", function () {
            for (var gate = 0; gate < 3; gate++) {
                cm.getMap().getPortal("go0" + gate).setScriptName(null);
            }
            eim.getPlayers().stream().filter(chr => chr.getMapId() == 670010200).forEach(chr => chr.changeMap(670010200, "st01"));
            cm.dispose();
        });
    } else if (how != "ing") {
        tell(["Howdy. There's a special mirror I picked up in my travels at the center of the room. Called a Monster Mirror, and that sucker pops out enemies about as fast as you can kill them. To advance to the next room, find a way to break the mirror. Good luck!",
            "Well, the mirror can only be broken by a Wing Hammer. Killing all the monsters will cause the Magik Fierry to appear. It will drop the Wing Hammer. Drop it on the mirror and bring me back the pieces. Please be aware that the portals are gender-related, so what may work for female characters may not work for male characters. Now go on and look for the portal that'll take you to the next spot. Get going!"], function () {
            if (eim.getProperty("mirror") == null) {
                eim.setProperty("mirror", "ing");
            }
            cm.dispose();
        });
    } else if (!cm.isEventLeader()) {
        tell("Hey, I need the leader of your party to talk to me, no one else.");
    } else if (eim.getProperty("fierry") != null) {
        if (!cm.haveItem(SHARD)) {
            tell("Heh, my mirror works fine. You're not quite done yet...");
            return;
        }
        tell("Oh... you've shattered the Magik Mirror. Thank you. Now, go see Amos, and he can let you leave.", function () {
            if (cm.haveItem(SHARD) && eim.getProperty("mirror") == "ing") {
                cm.gainItem(SHARD, -1);
                eim.setProperty("mirror", "end");
                eim.setProperty("1stageclear", "true");
                eim.showClearEffect(670010200);
                eim.giveEventPlayersStageReward(1);
            }
            cm.dispose();
        });
    } else if (cm.getMap().countMonster(9400533, 9400535) == 0 && !cm.haveItem(HAMMER) && !cm.haveItem(SHARD)) {
        tell("You've done well my friend. You have cleaned the entire map from all those monsters that Mirror had summoned. But there still is one last monster standing, and it's special. Do your best til the last moment!", function () {
            if (eim.getProperty("fierry") == null) {
                eim.setProperty("fierry", "true");
                cm.getMap().spawnMonsterOnGroundBelow(9400518, 1000, 1340);
                eim.dropMessage(6, "A special Magik Fiarry has been summoned somewhere around the map.");
            }
            cm.dispose();
        });
    } else {
        tell("Hey, there still is some monsters standing.");
    }
}
