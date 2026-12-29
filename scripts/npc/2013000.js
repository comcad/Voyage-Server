/*
    This file is part of the HeavenMS MapleStory Server
    Copyleft (L) 2016 - 2019 RonanLana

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
 * @author: Ronan
 * @npc: Wonky
 * @map: 200080101 - Orbis - The Unknown Tower
 * @func: Orbis PQ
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

const foods = [2020001, 2022001, 2020004, 2022003, 2001001, 2020028, 2001002];
const foodNames = ["Fried Chicken", "Red Bean Porridge", "a Hamburger", "Unagi", "an Ice Cream Pop", "Chocolate", "a Red Bean Sundae"];
const foodLiked = [1, 1, 1, 2, 2, 2, 3];
// the chance (%) that a food makes him very happy, by how much of it he had among the last four
const chances = {
    all: [2, 2, 2, 2, 2, 2, 2],
    three: [1, 3, 3, 7, 20, 26, 30],
    two: [2, 4, 4, 10, 27, 32, 40],
    one: [2, 5, 5, 13, 30, 40, 50],
    none: [4, 8, 8, 19, 39, 50, 69],
    other: [3, 6, 6, 16, 36, 47, 65]
};
const otherLines = [
    "Wow!~ #bChicken#k!! There's nothing like fried chicken, crispy on the outside and soft on the inside.",
    "Wow!~ #b#t2022001##k!!! So sweet and delicious! I feel cozy eating this.",
    "Wow!~ My favorite, #bHamburger#k! Look at these hamburgers! Don't they look fantastic?",
    "Wow!~ #bUnagi#k!! Unagi with sweet sauce... mmm... try it~",
    "Wow!~ One of these #bIce Cream Pops#k is sure to freeze the summer heat! Very cold!!",
    "Wow!~ It's #bChocolate#k, with all the sweetness filling my body. Too much! Try one too!",
    "Wow! It's the delicious #bRed Bean Sundae#k! A block of crushed ice with red beans and fruit on top... mmmm... so cold that my mouth is almost frozen!!"
];
const missions = [
    {
        ask: "Can you do me a favor? Try to complete the #bParty Quest <Remnants of Goddess>#k in less than 25 minutes. I'm hungry, you know. If you can do it, I'll give you some extra EXP.",
        notice: "<Mission> Complete the Party Quest <Remnants of Goddess> in less than 25 minutes!",
        yes: "All right! Time is passing as we speak. Complete the mission!"
    }, {
        ask: "Can you do me a favor? Can you do the #bParty Quest <Remnants of Goddess>#k and gather 8 #bStrange Seeds#k for me?\r\nI thought there was no food left that I've never tried, but I really have no idea what these #bStrange Seeds#k taste like~ And remember, it's the leader of the party who must deliver them to me.",
        notice: "<Mission> Gather at least 8 Strange Seeds!",
        yes: "All right, 8 #bStrange Seeds#k~ Make sure the leader of the party delivers them all!"
    }, {
        ask: "Can you do me a favor? Do the #bParty Quest <Remnants of Goddess>#k and get me the #bLPs#k. I only need 6. And remember, it's the leader of the party who must deliver them to me.",
        notice: "<Mission> Gather 6 LPs of various songs!",
        yes: "All right, 6 #bLPs#k~ I don't care about the type, but the leader of the party needs to deliver them all!"
    }, {
        ask: "Can you do me a favor? Can you eliminate the #bLucidas#k in the Tower of Goddess?",
        notice: "<Mission> Eliminate the Lucidas!",
        yes: "All right! You need to eliminate EACH OF THEM!"
    }, {
        ask: "Can you do me a favor? Can you eliminate the #bJr. Cellions, Jr. Lioners and Jr. Grupins#k in the Tower of Goddess?",
        notice: "<Mission> Eliminate the Jr. Cellions, Jr. Lioners and Jr. Grupins!",
        yes: "All right! You need to eliminate EACH OF THEM!"
    }
];

// how much he likes this player (100 to 400) with the last four foods, and when he last ate
const RECORD = 7522, RECORD_TIME = 7523;
const LIKE_MIN = 100, LIKE_MAX = 400, FRIEND = 300;
const FORGETS = 5040 * 60 * 1000;       // three and a half days without food

const feather = 4001158, feathersNeeded = 40, wristband = 1082232;

var step;
var mission;

function record() {
    var kept = cm.getPlayer().getAreaInfo(RECORD);
    return kept != null && kept.length == 7 && !isNaN(kept) ? kept : "1000000";
}

function liking() {
    return parseInt(record().substring(0, 3));
}

function start() {
    if (cm.getMapId() == 200080101) {
        menu();
    } else {
        entrance();
    }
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

// ---- The Unknown Tower

function menu() {
    const blessing = "By the way, if your party has at least one warrior, magician, bowman and thief, I'll give you a little of Wonky's Blessing.#b";
    var like = liking(), text;

    if (like >= FRIEND) {
        text = "Hey #b#h0##k. How are you? " + blessing;
    } else if (like >= 200) {
        text = "Hey~~~ Nice to see you! Do you want to explore the Tower of Goddess? " + blessing;
    } else {
        text = "Hi! I'm Wonky the Fairy. Do you want to explore the Tower of Goddess? " + blessing;
    }
    text += "\r\n#L0# Apply for entrance.#l\r\n#L1# Ask about the Tower of Goddess.#l\r\n#L2# Give Wonky something to eat.#l";
    if (like >= FRIEND) {
        text += "\r\n#L3# Ask about the Feather of Goddess.#l";
    }

    step = (mode, selection) => {
        if (mode != 1) {
            cm.dispose();
        } else if (selection == 0) {
            enter();
        } else if (selection == 1) {
            tell(["A few days ago, after a huge rainstorm, a new cloudy path has emerged at the top of the Orbis Tower, behind the #bstatue of Minerva the Goddess#k. The clouds have broke apart, and a new mysterious tower has emerged.",
                "We have made the conclusion that the tower we're looking for is the tower of a being that controlled Orbis way back: #bMinerva the Goddess#k. I'm more than certain that #bMinerva the Goddess#k is trapped somewhere in that tower. What do you think? Would you like to explore the tower and find the remnants of the Goddess?"], menu);
        } else if (selection == 2) {
            offerFood();
        } else if (selection == 3 && liking() >= FRIEND) {
            feathers();
        } else {
            cm.dispose();
        }
    };
    cm.sendSimple(text);
}

function enter() {
    var em = cm.getEventManager("OrbisPQ");

    if (em == null) {
        cm.sendOk("The Orbis PQ has encountered an error.");
    } else if (cm.getParty() == null) {
        cm.sendOk("You are not in a party. You need to be in a party to do this!");
    } else if (!cm.isLeader()) {
        cm.sendOk("Hey, I need the leader of your party to talk to me, no one else.");
    } else if (cm.getParty().getMembers().size() != 6) {
        cm.sendOk("Your party doesn't have 6 members! I need 6!!");
    } else if (em.getEligibleParty(cm.getParty()).size() == 0) {
        cm.sendOk("Either someone in your party is not between Levels 51 ~ 70, or not everyone is here. Come back and talk to me again when your party is ready!");
    } else if (!em.startInstance(cm.getParty(), cm.getPlayer().getMap(), 1)) {
        cm.sendOk("Another party already entered to complete the quest. Try again later.");
    }
    cm.dispose();
}

function offerFood() {
    step = (mode, selection) => {
        if (mode != 1 || selection < 0 || selection >= foods.length) {
            cm.dispose();
        } else {
            eat(selection);
        }
    };
    cm.sendSimple("Hey, you have something to eat?!#b" + foods.map((food, i) => "\r\n#L" + i + "# #t" + food + "##l").join(""));
}

function eat(i) {
    var kept = record(), like = liking(), last = kept.substring(3), now = Date.now(), before = cm.getPlayer().getAreaInfo(RECORD_TIME);
    if (before != null && now - Number(before) > FORGETS) {
        like = Math.max(like - 30, LIKE_MIN);
    }
    cm.getPlayer().updateAreaInfo(RECORD_TIME, "" + now);

    if (!cm.haveItem(foods[i], 1)) {
        cm.getPlayer().dropMessage(5, "Wonky's mood turned sour.");
        cm.getPlayer().updateAreaInfo(RECORD, Math.max(like - 3, LIKE_MIN) + last);
        tell("What? How do you expect me to eat #t" + foods[i] + "# if you didn't bring any? Are you trying to challenge me?");
        return;
    }

    cm.gainItem(foods[i], -1);
    cm.getPlayer().sendPacket(Java.type('tools.PacketCreator').playSound("Party3/Eat"));

    var code = "" + (i + 1), name = "#b#t" + foods[i] + "##k", lines, chance;
    if (last == code.repeat(4)) {
        lines = [name + " again? I love eating this, but I'm starting to get sick..."];
        chance = chances.all;
    } else if (last.endsWith(code.repeat(3))) {
        lines = [name + " is delicious, but now I want to eat something else."];
        chance = chances.three;
    } else if (last.endsWith(code)) {
        lines = ["Oh~... I knew it, this " + name + " is very good!"];
        chance = last.endsWith(code.repeat(2)) ? chances.two : chances.one;
    } else if (!last.includes(code)) {
        lines = ["Wow, isn't this " + name + "??? New food: Always welcome!"];
        chance = chances.none;
    } else {
        lines = [otherLines[i]];
        chance = chances.other;
    }

    if (Math.random() * 100 < chance[i]) {
        cm.getPlayer().dropMessage(5, "Wonky is feeling great after having eaten " + foodNames[i] + ".");
        if (Math.random() < 1 / 20) {
            lines.push("I am immensely grateful that you gave me so much delicious food. It's not much but, since I don't really need it, you can take it. Make sure your inventory has at least one free slot!");
            if (!present(like)) {
                lines.push("Unfortunately, your use inventory is full and you can't receive the reward. Free up space next time.");
            }
        }
        like += 5;
    } else {
        cm.getPlayer().dropMessage(5, "Wonky delights in eating " + foodNames[i] + ".");
        like += foodLiked[i];
    }

    cm.getPlayer().updateAreaInfo(RECORD, Math.min(like, LIKE_MAX) + last.substring(1) + code);
    tell(lines);
}

// a small present: item, how many, weight
function present(like) {
    var presents;
    if (like < 200) {
        presents = [[2020013, 1, 20], [2020014, 1, 20], [2040708, 1, 2], [2020015, 1, 18], [2000002, 5, 20], [2000002, 10, 20]];
    } else if (like < 300) {
        presents = [[2020013, 1, 10], [2020014, 1, 10], [2040708, 1, 1], [2040707, 1, 1], [2020015, 1, 8], [2000002, 10, 20]];
    } else {
        presents = [[2020013, 1, 20], [2020014, 1, 20], [2020015, 15, 10], [2000002, 10, 50]];
    }

    var at = Math.random() * presents.reduce((sum, p) => sum + p[2], 0);
    var got = presents.find(p => (at -= p[2]) < 0);
    if (!cm.canHold(got[0], got[1])) {
        return false;
    }
    cm.gainItem(got[0], got[1]);
    return true;
}

function feathers() {
    step = (mode, selection) => {
        if (mode != 1) {
            cm.dispose();
        } else if (!cm.haveItem(feather, feathersNeeded)) {
            tell("You don't have " + feathersNeeded + " #b#t" + feather + "#s#k yet. Minerva the Goddess gives them to those who rescue her.");
        } else {
            askWristband();
        }
    };
    cm.sendSimple("It's #b#h0##k, who was there for me when I was hungry! To thank you for everything, I'll make you a wristband with my own hands if you bring me #b" + feathersNeeded + " #t" + feather + "#s#k. You can get them from Minerva the Goddess.#b\r\n#L0# Make me a wristband.#l");
}

function askWristband() {
    step = (mode) => {
        if (mode != 1) {
            cm.dispose();
        } else if (!cm.canHold(wristband)) {
            tell("Please make some room in your equip. inventory first.");
        } else {
            cm.gainItem(feather, -feathersNeeded);
            cm.gainItem(wristband, 1);
            tell("Here it is, #b#h0##k! Come and see me again if you need another wristband.");
        }
    };
    cm.sendYesNo("#b#h0##k has #b#c" + feather + "# #t" + feather + "#s#k. Shall I make you a #b#t" + wristband + "##k for " + feathersNeeded + " of them?");
}

// ---- Tower of Goddess <Entrance>

function entrance() {
    var eim = cm.getEventInstance();

    if (eim == null || !cm.isEventLeader()) {
        cm.sendOk("Think carefully about your choice and talk to me when you decide.");
        cm.dispose();
        return;
    }

    // a mission, once: the more he likes the leader the likelier
    if (eim.getProperty("asked") == null) {
        eim.setProperty("asked", "1");
        var like = liking();
        if (Math.floor(Math.random() * 15) < (like >= 300 ? 8 : like >= 200 ? 5 : 3)) {
            mission = Math.floor(Math.random() * missions.length);
            step = (mode) => {
                if (mode == 1) {
                    eim.setProperty("mission", "" + mission);
                    eim.dropMessage(6, missions[mission].notice);
                    tell(missions[mission].yes);
                } else {
                    tell("Oh, I understand. Too bad for me, but I understand. I'll ask another time~");
                }
            };
            cm.sendYesNo(missions[mission].ask);
            return;
        }
    }

    step = (mode) => {
        if (mode == 1) {
            tell("Try again later~", () => {
                cm.warp(920011200, 0);
                cm.dispose();
            });
        } else {
            tell("Think carefully about your choice and talk to me when you decide.");
        }
    };
    cm.sendYesNo("Do you want to exit the Party Quest in the middle and leave this place? If you leave, you'll have to start all over again...");
}
