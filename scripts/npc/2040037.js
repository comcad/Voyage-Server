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
@	NPC = Orange Balloon
@	Map = Hidden-Street <Stage 2>
@	NPC MapId = 922010200
@	Function = LPQ - 2nd Stage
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

const stage = 2;
const explained = "Here's the information about the 2nd stage. You will see boxes all over the map. Break a box and you'll be sent to another map or rewarded with a #t4001022#. Search each box, collect #b15 #t4001022#s#k and bring them all to me. Combine the collected #t4001022#s and hand them to the leader of your party, who in turn will hand them to me.\r\nBy the way, even if you're sent somewhere else, you may find other boxes there. So don't just leave the strange place you've been teleported to. Good luck!";
const welcome = "Hello! Welcome to the 2nd stage. Walk around the map and you'll find boxes scattered around the place. Break a box and you'll be sent to another map or rewarded with a #t4001022#. Search each box, collect #b15 #t4001022#s#k and bring them to me. Combine the collected #t4001022#s and hand them to the leader of your party, who in turn will hand them to me. Good luck!";

var eim;

function start() {
    eim = cm.getEventInstance();

    if (eim == null) {
        cm.dispose();
    } else if (!cm.isEventLeader()) {
        tell(explained);
    } else if (eim.getProperty(stage + "stageclear") != null) {
        tell("Congratulations on completing the mission for this stage. Please use the portal you see up ahead and proceed to the next stage.");
    } else if (!eim.getPlayers().stream().allMatch(player => player.getMapId() == cm.getMapId())) {
        tell("I don't think all the members of your party are present. You'll need to bring everyone over from the previous stage to continue. Please find the members that are missing.");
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
    if (!cm.haveItem(4001022, 15)) {
        tell(welcome);
        return;
    }

    cm.gainItem(4001022, -15);
    clear();
    tell("The portal that leads to the next stage is now open.");
}
