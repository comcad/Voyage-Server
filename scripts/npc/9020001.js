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
 * @author: Stereo, Moogra, Ronan
 * @npc: Cloto
 * @map: 1st Accompaniment - KPQ
 * @func: Kerning PQ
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

const COUPON = 4001007, PASS = 4001008;

const question = "Here's the question. Collect the same number of coupons as ";
const questions = [
    ["the amount of EXP needed to advance from level 1 to level 2.", 15],
    ["the minimum level required to make the first job advancement as a magician.", 8],
    ["the minimum amount of STR needed to make the first job advancement as a warrior.", 35],
    ["the minimum amount of INT needed to make the first job advancement as a magician.", 20],
    ["the minimum amount of DEX needed to make the first job advancement as a bowman.", 25],
    ["the minimum amount of DEX needed to make the first job advancement as a thief.", 25],
    ["the minimum level required to make the first job advancement as a warrior.", 10],
    ["the minimum level required to make the first job advancement as a bowman.", 10],
    ["the minimum level required to make the first job advancement as a thief.", 10]
];

// stages 2 to 4: how many places there are (three of them count) and what is said
const places = {2: 4, 3: 5, 4: 6};
const ropes = "Next to me, you'll see a number of ropes. Out of these ropes, #b3 are connected to the portal that sends you to the next stage#k. All you need to do is have #b3 party members find the answer ropes and hang on them#k.\r\nBUT, it doesn't count as an answer if you hang on to the rope too low; please bring yourself up enough to be counted as a correct answer. Also, only 3 members of your party are allowed on the ropes. Once they are hanging on, the leader of the party must #bdouble-click me to check and see if the answer's correct or not#k. ";
const platforms = "Next to you you'll see barrels with kittens inside on top of the platforms. Out of these platforms, #b3 of them lead to the portal for the next stage. 3 of the party members need to find the correct platforms to step on and clear the stage#k.\r\nBUT, you need to stand firm right at the center of it, not standing on the edge, in order to be counted as a correct answer, so make sure to remember that. Also, only 3 members of your party are allowed on the platforms. Once the members are on them, the leader of the party must #bdouble-click me to check and see if the answer's right or not#k. ";
const barrels = "Next to me, you'll see a number of barrels. Out of these barrels, #b3 are connected to the portal that sends you to the next stage. 3 of the party members need to find the correct barrels and stand on top of them#k to clear the stage.\r\nBUT, you need to stand firm right at the center of it, not standing on the edge, in order to be counted as a correct answer. Also, only 3 members of your party are allowed on the barrels. Once the members are on them, the leader of the party must #bdouble-click me to check and see if the answer's right or not#k. ";
const welcome = {
    2: "Hi. Welcome to the 2nd stage. " + ropes + "Now, find the right ropes to hang on!",
    3: "Hello. Welcome to the 3rd stage. " + platforms + "Now, find the correct platforms~!",
    4: "Hi. Welcome to the 4th stage. " + barrels + "Now, find the correct barrels~!"
};
const explained = {
    2: "I'll describe the 2nd stage. " + ropes + "Best of luck to you all!",
    3: "I'll describe the 3rd stage. " + platforms + "Best of luck to you all~!",
    4: "I'll describe the 4th stage. " + barrels + "Best of luck to you all!"
};
const notThree = {
    2: "It looks like you haven't found the 3 ropes just yet. Please think of a different combination of ropes. Only 3 are allowed to hang on to ropes, and if you hang on too low, it won't count as an answer, so please keep that in mind. Keep going!",
    3: "It looks like you haven't found the 3 platforms just yet. Please think of a different combination of platforms. And please remember that only 3 are allowed on the platforms, standing firm at the center, for it to count as an answer. Keep going!",
    4: "It looks like you haven't found the 3 barrels just yet. Please think of a different combination of barrels. And please remember that only 3 are allowed on the barrels, standing firm at the center, for it to count as an answer. Keep going!"
};

var eim, stage;

function start() {
    eim = cm.getEventInstance();
    stage = cm.getMapId() - 103000800 + 1;

    if (eim == null) {
        cm.dispose();
    } else if (cleared(5)) {
        tell("Incredible! You cleared all the stages to get to this point. Here's a small prize for your job well done. Before you accept it, however, please make sure your use and etc. inventories have empty slots available.", reward);
    } else if (!cm.isEventLeader()) {
        if (stage == 1) {
            personal();
        } else if (stage == 5) {
            tell("Welcome to the 5th and final stage.  Walk around the map and you will be able to find some Boss monsters.  Defeat them all, gather up the #bpasses#k, and #bgive them to your leader#k.  Once you are done, return to me to collect your reward.");
        } else {
            tell(explained[stage]);
        }
    } else if (stage == 1) {
        passes();
    } else if (cleared(stage)) {
        tell("You all have cleared the quest for this stage. Use the portal to move to the next stage...");
    } else if (!eim.getPlayers().stream().allMatch(player => player.getMapId() == cm.getMapId())) {
        tell("It looks like not all the members of your party are here. Everyone in your party needs to come over from the previous stage to take part in the quest. Please have all the members ready here...");
    } else if (stage == 5) {
        boss();
    } else {
        combination();
    }
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else {
        told(mode);
    }
}

function cleared(stage) {
    return eim.getProperty(stage + "stageclear") != null;
}

function clear() {
    eim.setProperty(stage + "stageclear", "true");
    eim.showClearEffect(true);
    eim.linkToNextStage(stage, "kpq", cm.getMapId());  // the EXP, and the portal to the next map
}

// ---- The first stage: a question for everyone but the leader

function personal() {
    var key = "question" + cm.getPlayer().getId(), at = eim.getProperty(key);

    if (at == "clear") {
        tell("Wow, you answered my question well. Here's the pass for the party; please hand it to your party leader.");
    } else if (at == null) {
        var n = Math.floor(Math.random() * questions.length);
        eim.setProperty(key, "" + n);
        tell(["Here, you need to collect #bcoupons#k by defeating the same number of Ligators as the answer to the question asked individually.", question + questions[n][0]]);
    } else if (cm.getItemQuantity(COUPON) != questions[at][1]) {
        tell(["That's not the right answer. I can only give you the pass if you collect the same number of #bcoupons#k as the answer to the question suggests. I'll repeat the question.", question + questions[at][0]]);
    } else if (!cm.canHold(PASS)) {
        tell("Please make some room in your etc. inventory first.");
    } else {
        cm.gainItem(COUPON, -questions[at][1]);
        cm.gainItem(PASS, 1);
        eim.setProperty(key, "clear");
        tell("That's the right answer! For that you have just received a #bpass#k. Please hand it to the leader of the party.");
    }
}

function passes() {
    var needed = eim.getPlayerCount() - 1;

    if (cleared(1)) {
        tell("You have cleared this stage. Move on to the next stage using the portal. Be careful...");
    } else if (eim.getProperty("welcomed") == null) {
        eim.setProperty("welcomed", "true");
        tell("Hello. Welcome to the first stage. Look around and you'll see Ligators wandering around. When you defeat them, they'll cough up a #bcoupon#k. Every member of the party other than the leader should talk to me, get a question, and gather up the same number of #bcoupons#k as the answer to the question I'll give to them.\r\nIf you gather up the right amount of #bcoupons#k, I'll give the #bpass#k to that player. Once all the party members other than the leader gather up the #bpasses#k and give them to the leader, the leader will hand over the #bpasses#k to me, clearing the stage in the process. The faster you take care of the stages, the more stages you'll be able to challenge, so I suggest you take care of things quickly and swiftly. Well then, best of luck to you.");
    } else if (!cm.haveItem(PASS, needed)) {
        tell("I'm sorry, but you are short on the number of passes. You need to give me the right number of passes; it should be the number of members of your party minus the leader, #b" + needed + " passes#k to clear the stage. Tell your party members to solve the questions, gather up the passes, and give them to you.");
    } else {
        cm.gainItem(PASS, -needed);
        clear();
        tell("You gathered up #b" + needed + " passes#k! Congratulations on clearing the stage! I'll make the portal that sends you to the next stage. There's a time limit on getting there, so please hurry. Best of luck to you all!");
    }
}

// ---- Stages 2 to 4: three of the places

function combination() {
    var answer = eim.getProperty("answer" + stage), n = places[stage];

    if (answer == null) {
        var spots = [];
        for (var i = 0; i < n; i++) {
            spots.splice(Math.floor(Math.random() * (spots.length + 1)), 0, i < 3 ? 1 : 0);
        }
        eim.setProperty("answer" + stage, spots.join(""));
        tell(welcome[stage]);
        return;
    }

    var now = [], count = 0;
    for (var i = 0; i < n; i++) {
        now.push(cm.getMap().getNumPlayersInArea(i));
        count += now[i];
    }

    if (count != 3) {
        tell(notThree[stage]);
        return;
    }

    if (now.join("") == answer) {
        clear();
    } else {
        eim.showWrongEffect();
    }
    cm.dispose();
}

// ---- The last stage

function boss() {
    if (!cm.haveItem(PASS, 10)) {
        tell("Hello. Welcome to the 5th and final stage. Walk around the map and you'll be able to find some Boss monsters. Defeat all of them, gather up #b10 passes#k, and please get them to me. Once you earn your pass, the leader of your party will collect them, and then get them to me once all 10 are gathered up. The monsters may be familiar to you, but they may be much stronger than you think, so please be careful. Good luck!");
        return;
    }

    cm.gainItem(PASS, -10);
    clear();
    eim.clearPQ();
    tell("Here's the portal that leads you to the last, bonus stage. It's a stage that allows you to defeat regular monsters a little easier. You'll be given a set amount of time to hunt as much as possible, but you can always leave the stage in the middle of it through the NPC. Again, congratulations on clearing all the stages. Take care...");
}

function reward() {
    if (!eim.giveEventReward(cm.getPlayer())) {
        tell("Your equip., use and etc. inventories need to have at least one empty slot to receive the reward. Please make the necessary adjustments and then talk to me.");
        return;
    }
    cm.warp(103000805, "st00");
    cm.dispose();
}
