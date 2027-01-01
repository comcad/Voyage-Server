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

/* Adobis
 *
 * El Nath - The Door to Zakum (211042300): the three trials.
 *
 * Custom Quest 100200 = approval from the chief of one's occupation. Its progress keeps how far the trials are:
 *   7000 first trial: "end" or "fail", 7001 second: "s" begun, "end", 7002 third: "s" begun, "s2" begun again, "end"
 *   7005 when the second trial was entered, 7006 and 7007 how often the first two were done, and on which day
 * Custom Quest 100201 = completed once the Eye of Fire was made for the first time
 */

const YamlConfig = Java.type('config.YamlConfig');

const intro = "Well ... alright. You seem more than qualified for this. Which of these tasks do want to tackle on?\r\n#b#L0# Explore the Dead Mine. (Level 1)#l\r\n#L1# Observe the Zakum Dungeon. (Level 2)#l\r\n#L2# Request for a refinery. (Level 3)#l\r\n#L3# Get briefed for the quest.#l";
const teeth = "Hmmm, by mixing #b#t4031061##k with #b#t4031062##k, I can make an the item that will be used as a sacrifice to summon the boss, called #b#t4001017##k. The problem is ... (cough cough) as you can see, I am not feeling terribly well these days, so it's difficult for me to move around and gather up items. Well ... will it be ok for you to gather up #b30 Zombie's Lost Gold Teeth#k for me? Don't ask me where I'll be using it, though ...";
const briefing = ["Not sure where to start? In order to do this quest, you'll have to receive the approval from the chief of your occupation. I do not want to be scolded later on for letting someone in without going through the proper procedure. The only ones that I can let in are the party full of members that have received the approval.",
    "Complete the quests in order of the level, and you'll be able to meet the boss of the Zakum Dungeon. Gather up the items I'll request from you, and I'll make them into a sacrificial item. Place the sacrificial item at the altar, and you'll get to see what you've come to see. To do that, first look through the Dead Mine and bring back #b#t4001018##k.",
    "There, other than #b#t4001018##k, you'll also find Paper documents. Give that to #b#p2032002##k, and you may get something helpful in return along with Piece of Fire ore. Next, go across the lava area and find #b#t4031062##k. It'll be a treacherous road to take, but ... it's a must item, in terms of making a sacrificical item.",
    "Once you have gotten #b#t4031062##k, you'll need to refine the #bPieces of Fire ore#k and #b#t4031062#s#k that you have acquired at level 1 and 2. Don't worry about it, though; I can refine them for you. Once you've completed them all, all you'll have left to do is to meet the boss of Zakum Dungeon. It won't be easy, at all ... but try your best."];

var pages = null, page, then, step;

function tell(texts, next) {
    pages = Array.isArray(texts) ? texts : [texts];
    page = 0;
    then = next;
    turn();
}

function turn() {
    if (page == pages.length - 1 && !then) {
        if (page > 0) {
            cm.sendPrev(pages[page]);
        } else {
            cm.sendOk(pages[page]);
        }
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

function start() {
    step = (mode, selection) => {
        if (mode != 1) {
            cm.dispose();
        } else {
            [deadMine, lava, refinery, () => tell(briefing), lavaCenter][selection]();
        }
    };
    cm.sendSimple(intro + (cm.isQuestCompleted(6273) ? "\r\n#L4# Enter the center of Lava.#l" : ""));
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else if (pages) {
        told(mode);
    } else {
        step(mode, selection);
    }
}

function approved(player) {
    return player.getQuestStatus(100200) > 0;
}

/** Whether this trial was done three times today already (only counted where expeditions have a daily limit). */
function doneForToday(key) {
    var kept = cm.getQuestProgress(100200, key);
    return YamlConfig.config.server.USE_ENABLE_DAILY_EXPEDITIONS && kept.length > 1 && kept.substring(1) == today() && kept.charAt(0) >= '3';
}

function today() {
    return "" + Java.type('java.time.LocalDate').now();
}

function deadMine() {
    if (!cm.isPartyLeader()) {
        tell(["This journey will be a neverending maze of quests you won't be able to solve by yourself. But if you're willing to take on the challenge, then talk to the chief of your occupation at the Chief's Residence in El Nath to receive the quest.",
            "After receiving the quest, either join a party or form one yourself, and have the leader of the party speak to me to start the quest. Once you are ready, have the leader of the party come up and talk to me."]);
        return;
    }
    if (doneForToday(7006)) {
        tell("You have already looked through the Cave at the Dead Mine three times today and therefore I cannot let you in once more. Please come back tomorrow.");
        return;
    }

    var em = cm.getEventManager("ZakumPQ");
    if (em == null) {
        tell("I can't let you in for unknown reasons. Please try again later.");
        return;
    }
    if (!Java.from(cm.getPlayer().getPartyMembersOnSameMap().toArray()).concat([cm.getPlayer()]).every(approved)) {
        tell("There's a member of your party that hasn't received the quest from the chief of the occupation at El Nath. Every single one of the party members must receive the quest from the chiefs of their respective occupation in order to do this.");
    } else if (em.getEligibleParty(cm.getParty()).size() == 0) {
        tell("I can't let you in for unknown reasons. Please try again later.");
    } else if (!em.startInstance(cm.getParty(), cm.getPlayer().getMap(), 1)) {
        tell("An another party has already started this quest. Please try again later.");
    } else {
        cm.dispose();
    }
}

function lava() {
    var first = cm.getQuestProgress(100200, 7000), second = cm.getQuestProgress(100200, 7001);
    if (first != "end" && !cm.haveItem(4031061) && !cm.isQuestCompleted(100201)) {
        tell(first == "fail" ? "It seems like you're in the middle of the 1st stage. You must first clear this one before moving on to Level 2. Please clear the 1st stage first."
            : "It doesn't look like you have cleared the previous stage, yet. Please beat the previous stage before moving onto the next level.");
        return;
    }

    step = (mode) => {
        if (mode != 1) {
            tell("I see ... but if you ever decide to change your mind, then talk to me.");
        } else if (doneForToday(7007)) {
            tell("You have already completed the exploration of the Zakum Dungeon three times today, and therefore I cannot let you explore once more. Please come back tomorrow.");
        } else {
            tell("Alright! From here on out, you'll be transported to the map where obstacles will be aplenty. There will be a person standing at the deepest part of the map, and if you talk to her, you'll find an item that will be used as a material to create an item that summons the boss of Zakum Dungeon. Please get me that item. Good luck!", () => {
                if (second != "end") {
                    cm.setQuestProgress(100200, 7001, "s");
                }
                cm.setQuestProgress(100200, 7005, "" + Date.now());
                cm.warp(280020000, 0);
                cm.dispose();
            });
        }
    };
    cm.sendYesNo(second == "end" ? "Hmmm ... You have already cleared this level before.  For you to be rewarded again, you need to restart the quest from Level 1. Otherwise, you will still be able to do the quest but will not be rewarded. Do you still want to retry this level?"
        : second == "s" ? "Hmmm ... you must have tried this quest before and gave up midway through. What do you think? Do you want to retry this level?"
        : "You have safely cleared the 1st stage. There's still a long way to go before meeting the boss of Zakum Dungeon, however. So, what do you think? Are you ready to move on to the next stage?");
}

function refinery() {
    var third = cm.getQuestProgress(100200, 7002) || (cm.isQuestCompleted(100201) ? "end" : "");
    if (cm.getQuestProgress(100200, 7001) != "end" && !cm.haveItem(4031062) && third == "") {
        tell("Hmmm ... I don't think you have cleared the previous stage, yet. Please beat the previous stage before moving onto the next level.");
    } else if (third == "s" || third == "s2") {
        if (!cm.haveItem(4000082, 30)) {
            tell("I don't think you have #b30 Zombie's Lost Gold Teeth#k yet. Gather them all up and I may be able to refine them and make a special item for you ...");
        } else {
            tell("Ha ha ha, don't worry, I'll make it in a heartbeat!", forge);
        }
    } else if (third == "end") {
        step = (mode) => {
            if (mode != 1) {
                tell("I see ... but please be aware that you won't be able to see the boss of Zakum Dungeon without the #b#t4001017##k.");
            } else {
                cm.setQuestProgress(100200, 7002, "s2");
                tell(teeth);
            }
        };
        cm.sendYesNo("Hmmm ... aren't you the one who refined #b#t4001017##k before? Then what can I do for you? Are you interested in mixing #b#t4031061##k with #b#t4031062##k again to create #b#t4001017##k?");
    } else {
        cm.setQuestProgress(100200, 7002, "s");
        tell(teeth);
    }
}

function forge() {
    if (!cm.haveItem(4000082, 30) || !cm.haveItem(4031061) || !cm.haveItem(4031062) || !cm.canHold(4001017, 5)) {
        tell("Hmmm... are you sure you have all the items required to make #rEye of Fire#k with you? If so, then please check and see if your etc. inventory is full or not.");
        return;
    }
    cm.gainItem(4000082, -30);
    cm.gainItem(4031061, -1);
    cm.gainItem(4031062, -1);
    cm.gainItem(4001017, 5);
    cm.setQuestProgress(100200, 7002, "end");
    if (!cm.isQuestCompleted(100201)) {
        cm.completeQuest(100201);
    }
    tell("Here it is. You will now be able to enter the alter of the Zakum Dungeon when the door on the left is open.. You'll need #b#t4001017##k with you in order to go through the door and enter the stage. Now, let's see how many can enter this place ...?");
}

function lavaCenter() {
    if (!cm.isQuestCompleted(6273)) {
        tell("I don't think you have a reason to go there.");
    } else if (!cm.haveItem(4001109)) {
        tell("Without #b#t4001109##k, you are not allowed to enter the center of Lava.");
    } else if (cm.getEventManager("SkillTrials").getIv().invokeFunction("enter", "lava", cm.getPlayer()) !== "") {
        tell("Unfortunately, someone else is currently inside tackling the quest. Please try again later.");
    } else {
        cm.dispose();
    }
}
