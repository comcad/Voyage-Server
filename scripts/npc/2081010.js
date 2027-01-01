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
Moose
Warps to exit map etc.
*/

const shield = 1092041;
const hall = 924000000;
const ground = 924000001;
const wayBack = 924000002;

let step = 0;

function start() {
    if (cm.getMapId() == hall) {
        cm.sendNext("I have to let you know one thing before sending you to the training field. You have to hold #b#t1092041##k that I gave you in shield training field. Otherwise, you're dead.");
    } else if (cm.getMapId() == ground) {
        cm.sendYesNo("Do you want to get out of here?");
    } else {
        cm.sendNext("I'll let you out. You have to give #t1092041# back.");
    }
}

function action(mode, type, selection) {
    if (mode < 1) {
        cm.dispose();
        return;
    }

    if (cm.getMapId() == ground) {
        cm.warp(wayBack, 0);
        cm.dispose();
    } else if (cm.getMapId() == wayBack) {
        takeShield();
        cm.warp(240010400, "st00");
        cm.dispose();
    } else if (step++ == 0) {
        cm.sendSimple("Don't forget #rto hold shield#k before you get there!\r\n#b#L0# I want to get #t1092041#.#l\r\n#L1# Let me go in to #m924000001#.#l\r\n#L2# Let me out.#l");
    } else {
        choose(selection);
        cm.dispose();
    }
}

function choose(selection) {
    if (selection == 0) {
        if (cm.haveItem(shield)) {
            cm.sendOk("You already have #t1092041##k. No need more.");
            return;
        }
        takeShield();
        if (!cm.canHold(shield)) {
            cm.sendOk("I couldn't give you #t1092041##k as there's no blank in Equipment box. Make a blank and try again.");
            return;
        }
        cm.gainItem(shield, 1);
        cm.sendOk("I gave you #t1092041#. Check inventory. You have to be equipped with it!");
    } else if (selection == 1) {
        if (cm.getEventManager("SkillTrials").getIv().invokeFunction("enter", "blocking", cm.getPlayer()) !== "") {
            cm.sendOk("Other characters are on request. You can't enter.");
        }
    } else {
        cm.warp(wayBack, 0);
    }
}

// the shield he lends: taken back from the hand and from the bag
function takeShield() {
    if (cm.haveItemWithId(shield, true)) {
        cm.removeAll(shield);
        cm.playerMessage(5, "Shield for learning skill was removed.");
    }
}
