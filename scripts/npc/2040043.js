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
@	Author : Twdtwd
@       Author : Ronan
@
@	NPC = Blue Balloon
@	Map = Hidden-Street <Stage 8>
@	NPC MapId = 922010800
@	Function = LPQ - 8 Stage
@
@	Description: Used to find the combo to unlock the next door. Players stand on 5 different crates to guess the combo.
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

const stage = 8;
const explained = "Here's the information about the 8th stage. Here you will find many platforms to climb on. #b5#k of them will be connected to the #bportal that leads to the next stage#k. To pass, place #b5 of your party members on the correct platforms#k.\r\nA word of warning: You'll need to stand firmly in the center of the platform for your answer to count as correct. Also remember that only 5 members can stay on the platforms. When this happens, the leader of the party must #bdouble-click me to know if the answer's correct or not#k. Good luck!";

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
    var answer = eim.getProperty("answer");

    if (answer == null) {
        var spots = [];
        for (var i = 0; i < 9; i++) {
            spots.splice(Math.floor(Math.random() * (spots.length + 1)), 0, i < 5 ? 1 : 0);
        }
        eim.setProperty("answer", spots.join(""));
        tell("Welcome to the 8th stage. Here you will find many platforms to climb on. #b5#k of them will be connected to the #bportal that leads to the next stage#k. To pass, place #b5 of your party members on the correct platforms#k.\r\nA word of warning: You'll need to stand firmly in the center of the platform for your answer to count as correct. Also remember that only 5 members can stay on the platforms. When this happens, the leader of the party must #bdouble-click me to know if the answer's correct or not#k. Good luck!");
        return;
    }

    var now = [], count = 0;
    for (var i = 0; i < 9; i++) {
        now.push(cm.getMap().getNumPlayersInArea(i));
        count += now[i];
    }

    if (count != 5) {
        tell("I don't think you've found the 5 correct platforms yet. Please think of a different combination. Remember that you need to have 5 members of your party on the platforms, right in the center, for the answer to be valid. Keep trying!");
        return;
    }

    if (now.join("") == answer) {
        clear();
    } else {
        eim.showWrongEffect();
    }
    cm.dispose();
}
