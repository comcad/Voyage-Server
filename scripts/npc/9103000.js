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
*	Author : Raz
*	Author : Ronan
*
*	NPC = 9103000 - Pierre
*	Map =  Ludibrium - Ludibrium Maze 16
*	NPC MapId = 809050015
*	Function = Gives LMPQ EXP reward
*
*/

/**
 * Pietri, Ludibrium Maze 16: counts the coupons and lets the party out
 */

var step = 0, coupons = 0;

var toMembers = [
    "Great job escaping the maze! Did you collect the coupons from the monsters standing in your way at the maze?",
    "Depending on how many coupons your party gathered, there may be a surprise bonus!",
    "Please tell #byour party leader#k to speak to me after gathering all the coupons from the party members."
];

function start() {
    var eim = cm.getEventInstance();

    if (eim == null) {
        cm.dispose();
    } else if (!eim.isEventTeamTogether()) {
        cm.sendOk("I don't believe all members of your party are present at the moment. Let me know when everyone is ready.");
        cm.dispose();
    } else if (!cm.isEventLeader()) {
        cm.sendNext(toMembers[0]);
    } else {
        coupons = cm.getItemQuantity(4001106);
        cm.sendYesNo("So you have gathered up #b" + coupons + " coupons#k with your collective effort. Are these all that your party has collected?");
    }
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else if (!cm.isEventLeader()) {
        tell(mode);
    } else if (mode == 0) {
        cm.sendOk(step == 0 ? "Please check once more, and let me know when you're ready."
                : "I am guessing you'd like to collect more coupons. Let me know if you wish to enter the Exit stage.");
        cm.dispose();
    } else if (step++ == 0) {
        cm.sendYesNo("Great work! If you gather up 30 Maze Coupons, then you'll receive a cool prize! Would you like to head to the exit?");
    } else {
        leave();
    }
}

function tell(mode) {
    step += mode == 1 ? 1 : -1;
    if (step < 0 || step >= toMembers.length) {
        cm.dispose();
    } else if (step == 0) {
        cm.sendNext(toMembers[step]);
    } else if (step == toMembers.length - 1) {
        cm.sendPrev(toMembers[step]);
    } else {
        cm.sendNextPrev(toMembers[step]);
    }
}

function leave() {
    var eim = cm.getEventInstance();

    // counted again: the box may have stood open while someone left or a coupon was dropped
    if (eim != null && !eim.isEventCleared() && eim.isEventTeamTogether()) {
        coupons = cm.getItemQuantity(4001106);
        cm.removeAll(4001106);
        eim.giveEventPlayersExp(50 * coupons);
        eim.setIntProperty("coupons", coupons);
        eim.clearPQ();
    }
    cm.dispose();
}
