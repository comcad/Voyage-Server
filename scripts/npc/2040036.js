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
/*
@	Author : Raz
@       Author : Ronan
@
@	NPC = Red Balloon
@	Map = Hidden-Street <Stage 1>
@	NPC MapId = 922010100
@	Function = LPQ - 1st Stage
@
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
        pages = null;
        next();
    } else {
        cm.dispose();
    }
}

const stage = 1;
const explained = "Here's the information about the 1st stage. You will see monsters at different points on the map. These monsters have an item called #b#t4001022##k, which opens the entrance to another dimension. With it, you can take a step closer to the top of Eos Tower, where the door to the other dimension will open and, finally, you'll find the culprit behind it all.\r\nDefeat the monsters, collect #b25 #t4001022#s#k and give them to the leader of your party, who will in turn give them to me. This will take you to the next stage. Good luck!";
const welcome = "Hello! Welcome to the 1st stage. Walk around the map and you'll find various types of monsters roaming the place. Defeat them all, collect #b25 #t4001022#s#k and bring them to me. Combine the collected #t4001022#s and hand them to the leader of your party, who in turn will hand them to me. You may be familiar with these monsters, but they may be more powerful than you expect. So be careful!";

var eim;

function start() {
    eim = cm.getEventInstance();

    if (eim == null) {
        cm.dispose();
    } else if (!cm.isEventLeader()) {
        tell(explained);
    } else if (eim.getProperty(stage + "stageclear") != null) {
        tell("Wow! Congratulations on completing the mission for this stage. Please use the portal you see up ahead and proceed to the next stage. Best of luck to you!");
    } else {
        check();
    }
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else {
        told(mode);
    }
}

function clear() {
    eim.setProperty(stage + "stageclear", "true");
    eim.showClearEffect(true);
    eim.linkToNextStage(stage, "lpq", cm.getMapId());  // the EXP, and the portal to the next map
}

function check() {
    if (eim.getProperty("welcomed") == null) {
        eim.setProperty("welcomed", "true");
        tell(welcome);
        return;
    }

    if (!cm.haveItem(4001022, 25)) {
        tell(welcome);
        return;
    }

    cm.gainItem(4001022, -25);
    clear();
    tell("The portal that leads to the next stage is now open.");
}
