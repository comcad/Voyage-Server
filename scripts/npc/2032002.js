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
/* Aura
 *
 * Adobis's Mission I: Unknown Dead Mine (280010000)
 *
 * The event's "zakum" says how the first trial was cleared: "yes" with 30 paper documents or more, "no" without
*/

const cleared = "You have safely passed the test and gotten the #b#t4001018##k to me. Now, enter the portal next to me, and every member of the party will receive the refined #b#t4001018##k, #b#t4031061##k.";
const story = ["You are the one who wanted to investigate the Dead Mine. You need to gather up the necessary items to reach the point of your final goal: meeting the boss of the Zakum Dungeon. To obtain that item, you'll first need to acquire the materials for that item, right? You can get one of the materials, #b#t4001018##k, right here. It won't be easy, though ...",
    "Here, there is an entrance that leads to numerous caves. Once inside the cave, you'll see some boxes. Destroy them all, and collect #b7 of #t4001016#s#k. The box cannot be destroyed using attack skills; only the regular, basic attack works. Afterwards, gather up the 7 keys, move into the innermost room, where the treasure chest is. Drop the keys there to obtain #b#t4001018##k. It'll take some time after dropping the keys to obtain it, so be patient.",
    "Of course, not every box contains #t4001016#. You'll all run into some very unexpected circumstances, so please be aware of that. Every once in a while, in the middle of going through the boxes, #t4001015# will pop out. Gather those up, too, and something good will definitely happen. You need to collect at least 30 #t4001015#s. This is all I can tell you, for now."];

var page = -1, step = null;

function start() {
    var eim = cm.getEventInstance();
    if (eim == null) {
        cm.warp(280090000, 0);
        cm.dispose();
        return;
    }

    var result = eim.getProperty("zakum");
    if (result == "yes") {
        cm.sendOk(cleared + " Since you also have collected more than #b30 #t4001015#s#k in the process, you are also eligible to receive #b#t2030007##k. The portal is open now.");
        cm.dispose();
    } else if (result == "no") {
        cm.sendOk(cleared + " The portal is open now.");
        cm.dispose();
    } else {
        action(1, 0, 0);
    }
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else if (step) {
        step(mode, selection);
    } else {
        page += mode == 1 ? 1 : -1;
        if (page < 0) {
            cm.dispose();
        } else if (page == 0) {
            cm.sendNext(story[page]);
        } else if (page < story.length) {
            cm.sendNextPrev(story[page]);
        } else {
            step = chosen;
            cm.sendSimple("Anything do you want to ask?\r\n#b#L0# I brought #t4001018##k.#l\r\n#b#L1# Forget the quest, I'm out of here.#l");
        }
    }
}

function say(text) {
    cm.sendOk(text);
    cm.dispose();
}

function chosen(mode, selection) {
    if (mode != 1) {
        cm.dispose();
    } else if (selection == 1) {
        step = quit;
        cm.sendYesNo("If you quit in the middle of a mission, you'll have to start all over again ... not only that, but since it's a party quest, even if one player decides to leave, it may be difficult to clear the level. Are you SURE you want to leave?");
    } else if (!cm.isPartyLeader()) {
        say("Once you have obtained #b#t4001018##k by dropping 7 #b#t4001016#s#k at the huge chest in the cave, please hand the item over to the party leader. Once the leader of the party has #b#t4001018##k in possession and talks to me, that'll signal that you have cleared Level 1.");
    } else if (!cm.haveItem(4001018)) {
        say("I guess you haven't gotten #b#t4001018##k yet. Please go through the various treasure chests in here within the time limit, collect #b7 of #t4001016#s#k, and drop them all at the treasure chest in the innermost part of the cave to collect #b#t4001018##k. Once you have obtained the item, please hand it to me.");
    } else {
        var papers = cm.getItemQuantity(4001015);
        step = (mode) => handIn(mode, papers);
        cm.sendYesNo(papers == 0 ? "You brought back #b1 #t4001018##k safely, but it doesn't look like you have brought #b#t4001015# back. Is this all your party has gathered up?"
            : "You have brought back #b1 #t4001018##k and #b" + papers + " #t4001015#s#k. Is this all the items your party members have gathered up?");
    }
}

function handIn(mode, papers) {
    var eim = cm.getEventInstance();
    if (mode != 1) {
        say("All the items collected from the cave by the party members should be given to the party leader, who'll give them all to me. Please double-check.");
    } else if (eim == null || !cm.haveItem(4001018) || papers > 0 && !cm.haveItem(4001015, papers)) {
        say(papers == 0 ? "Please check and see if you have #b1 #t4001018##k with you." : "Please check and see if you really have #b1 #t4001018##k and #b" + papers + " #t4001015##k with you.");
    } else {
        cm.gainItem(4001018, -1);
        if (papers > 0) {
            cm.gainItem(4001015, -papers);
        }
        eim.setProperty("zakum", papers >= 30 ? "yes" : "no");
        say("Alright. Using the portal that's been made down there, you can return to the map where Adobis is. While using the portal, I'll be handing out #b#t4031061##k made out of #b#t4001018##k you've all given me to each and every member of the party. Congratulations on clearing Level 1. See you around ...");
    }
}

function quit(mode) {
    if (mode != 1) {
        cm.dispose();
        return;
    }
    step = (mode) => {
        if (mode == 1) {
            cm.setQuestProgress(100200, 7000, "fail");
            cm.warp(280090000, 0);
        }
        cm.dispose();
    };
    cm.sendNext("Alright, I'll send you to the Exit Map. #b#p2030011##k will be there standing. Go talk to him; He'll let you out. So long ...");
}
