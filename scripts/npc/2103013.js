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
const Pyramid = Java.type("server.partyquest.Pyramid");
const GEMS = [4001322, 4001323, 4001324, 4001325];     // what opens the tomb, by mode
const MEDAL = 1142142, MEDAL_QUEST = 29932, MEDAL_KILLS = 50000;

var status = -1;
var topic = -1;
var alone;

function start() {
    action(1, 0, -1);
}

function action(mode, type, selection) {
    if (mode == -1 || (mode == 0 && (type == 4 || status == 0))) {
        cm.dispose();
        return;
    }
    status += mode == 0 ? -1 : 1;

    var mapId = cm.getMapId();
    if (mapId == 926010000) {
        atTheDunes(selection);
    } else if (mapId >= 926020001 && mapId <= 926020004) {
        afterTheTest(selection);
    } else if (mapId >= 926010001 && mapId <= 926010004) {
        atTheResult();
    } else if (status == 0) {
        cm.sendSimple("Do you want to forfeit the challenge and leave?\r\n\r\n#b#L0# Leave#l");
    } else {
        cm.getPlayer().setPartyQuest(null);
        cm.warp(926010000);
        cm.dispose();
    }
}

/** The mode someone passed and has not had the tomb or the gem for, or -1. */
function passedMode() {
    var kept = cm.getPlayer().getAreaInfo(Pyramid.PASSED_INFO);
    return kept == null || kept == "" ? -1 : parseInt(kept);
}

function atTheResult() {
    if (status == 0) {
        cm.sendYesNo("Your allotted time has passed. Do you want to leave now?");
    } else {
        cm.warp(passedMode() < 0 ? 926010000 : cm.getMapId() + 10000);
        cm.dispose();
    }
}

function afterTheTest(selection) {
    var passed = passedMode();
    if (passed < 0) {
        if (status == 0) {
            cm.sendSimple("Do you want to leave?\r\n\r\n#b#L0# Leave#l");
            return;
        }
        cm.warp(926010000);
    } else if (status == 0) {
        cm.sendSimple("Stop! You've succesfully passed Nett's test. By Nett's grace, you will now be given the opportunity to enter Pharaoh Yeti's Tomb. Do you wish to enter it now?\r\n\r\n#b#L0# Yes, I will go now.#l\r\n#L1# No, I will go later.#l");
        return;
    } else if (status == 1 && selection == 1) {
        cm.sendNext("I will give you Pharaoh Yeti's Gem. You will be able to enter Pharaoh Yeti's Tomb anytime with this Gem. Check to see if you have at least 1 empty slot in your Etc window.");
        return;
    } else if (status == 1) {
        if (cm.enterPharaohsTomb(passed)) {
            cm.getPlayer().updateAreaInfo(Pyramid.PASSED_INFO, "");
        } else {
            cm.sendOk("Every tomb is taken. Please come back a little later.");
        }
    } else if (cm.canHold(GEMS[passed], 1)) {
        cm.getPlayer().updateAreaInfo(Pyramid.PASSED_INFO, "");
        cm.gainItem(GEMS[passed], 1);
        cm.warp(926010000);
    } else {
        cm.showInfoText("You must have at least 1 empty slot in your Etc window to receive the reward.");
    }
    cm.dispose();
}

function atTheDunes(selection) {
    if (status == 0) {
        cm.sendSimple("I am Duarte.\r\n\r\n#b#L0# Ask about the Pyramid.#l\r\n#e#L1# Enter the Pyramid.#l#n\r\n\r\n#L2# Find a Party.#l\r\n\r\n#L3# Enter Pharaoh Yeti's Tomb.#l\r\n#L4# Ask about Pharaoh Yeti's treasures.#l\r\n#L5# Receive the <Protector of Pharaoh> Medal.#l");
        return;
    }
    if (status == 1 && selection >= 0) {
        topic = selection;
    }

    if (topic == 0) {
        aboutThePyramid();
    } else if (topic == 1) {
        enterThePyramid(selection);
    } else if (topic == 2) {
        cm.openUI(0x16);
        cm.showInfoText("Use the Party Search (Hotkey O) window to search for a party to join anytime and anywhere!");
        cm.dispose();
    } else if (topic == 3) {
        enterTheTomb(selection);
    } else if (topic == 4) {
        cm.sendOk("Inside Pharaoh Yeti's Tomb, you can acquire a #e#b#t2022613##k#n by proving yourself capable of defeating the #bPharaoh Jr. Yeti#k, the Pharaoh's clone. Inside that box lies a very special treasure. It is the #e#b#t1132012##k#n.\r\n#i1132012:# #t1132012#\r\n\r\n And if you are somehow able to survive Hell Mode, you will receive the #e#b#t1132013##k#n.\r\n\r\n#i1132013:# #t1132013#\r\n\r\n Though, of course, Nett won't allow that to happen.");
        cm.dispose();
    } else {
        giveTheMedal();
        cm.dispose();
    }
}

function aboutThePyramid() {
    if (status == 1) {
        cm.sendNext("This is the pyramid of Nett, the god of chaos and revenge. For a long time, it was buried deep in the desert, but Nett has ordered it to rise above ground. If you are unafraid of chaos and possible death, you may challenge Pharaoh Yeti, who lies asleep inside the Pyramid. Whatever the outcome, the choice is yours to make.");
    } else if (status == 2) {
        cm.sendNextPrev("Once you enter the Pyramid, you will be faced with the wrath of Nett. Since you don't look too sharp, I will offer you some advice and rules to follow. Remember them well.#b\r\n\r\n1. Be careful that your #e#rAct Gauge#b#n does not decrease. The only way to maintain your Gauge level is to battle the monsters without stopping.\r\n2. Those who are unable will pay dearly. Be careful to not cause any #rMiss#b.\r\n3. Be wary of the Pharaoh Jr. Yeti with the #v04032424# mark. Make the mistake of attacking him and you will regret it.\r\n4. Be wise about using the skill that is given to you for Kill accomplishments.");
    } else if (status == 3) {
        cm.sendPrev("Those who are able to withstand Nett's wrath will be honored, but those who fail will face destruction. This is all the advice I can give you. The rest is in your hands.");
    } else {
        cm.dispose();
    }
}

function enterThePyramid(selection) {
    if (status == 1) {
        cm.sendSimple("You fools who know no fear of Nett's wrath, it is now time to choose your destiny! \r\n\r\n#b#L0# Enter alone.#l\r\n#L1# Enter with a party of 2 or more.#l");
        return;
    } else if (status == 2) {
        alone = selection == 0;
        cm.sendSimple("You who lack fear of death's cruelty, make your decision!\r\n#L0##i3994115##l#L1##i3994116##l#L2##i3994117##l#L3##i3994118##l");
        return;
    }

    if (selection >= 0 && selection <= 3) {
        var levels = ["40 to 60", "46 to 60", "51 to 60", "61 to 200"][selection];
        var problem = cm.startPyramid(selection, alone);
        if (problem == "leader") {
            cm.sendOk("The leader of a party must talk to me to enter with it.");
        } else if (problem == "party") {
            cm.sendOk("A party of 2 to 4 members may enter, and all of them must be here.");
        } else if (problem == "level") {
            cm.sendOk((alone ? "You must be" : "Everyone in the party must be") + " Lv. " + levels + " for this mode.");
        } else if (problem == "full") {
            cm.sendOk("All rooms are in use for this mode. Please try again later, or on another channel.");
        }
    }
    cm.dispose();
}

function enterTheTomb(selection) {
    if (status == 1) {
        var text = "What gem have you brought?\r\n";
        for (var i = 0; i < GEMS.length; i++) {
            text += "\r\n#L" + i + "##i" + GEMS[i] + "# #t" + GEMS[i] + "##l";
        }
        cm.sendSimple(text);
        return;
    }

    if (selection < 0 || selection > 3 || !cm.haveItem(GEMS[selection])) {
        cm.sendOk("You'll need a gem to enter Pharaoh Yeti's Tomb. Are you sure you have one?");
    } else if (cm.enterPharaohsTomb(selection)) {
        cm.gainItem(GEMS[selection], -1);
    } else {
        cm.sendOk("Every tomb is taken. Please come back a little later.");
    }
    cm.dispose();
}

function giveTheMedal() {
    var kills = Pyramid.getKills(cm.getPlayer());
    if (cm.isQuestCompleted(MEDAL_QUEST)) {
        cm.sendOk("You have received the #b#t" + MEDAL + "##k already.");
    } else if (kills < MEDAL_KILLS) {
        cm.sendOk("The #b#t" + MEDAL + "##k is for those who have beaten #b50,000 monsters#k in the Pyramid. You have beaten #b" + kills + "#k.");
    } else if (!cm.canHold(MEDAL, 1)) {
        cm.sendOk("Please make some room in your Equip inventory first.");
    } else {
        cm.forceCompleteQuest(MEDAL_QUEST, 9000066);
        cm.gainItem(MEDAL, 1);
    }
}
