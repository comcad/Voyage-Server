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
 *2013002.js - Minerva the Goddess
 *@author Ronan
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

const pagesOfDiary = [4001064, 4001065, 4001066, 4001067, 4001068, 4001069, 4001070, 4001071, 4001072, 4001073];
const diary = 4161014, feather = 4001158;

// one of 251: the first 96 are these, the rest potions
const presents = [
    [2000004, 10], [2000002, 100], [2000003, 100], [2000006, 50], [2022000, 50], [2022003, 50],
    [2040002, 1], [2040402, 1], [2040502, 1], [2040505, 1], [2040602, 1], [2040802, 1],
    [4003000, 70], [4010000, 20], [4010001, 20], [4010002, 20], [4010003, 20], [4010004, 20], [4010005, 20], [4010006, 15],
    [4020000, 20], [4020001, 20], [4020002, 20], [4020003, 20], [4020004, 20], [4020005, 20], [4020006, 20], [4020007, 10], [4020008, 10],
    [1032013, 1], [1032011, 1], [1032014, 1], [1102021, 1], [1102022, 1], [1102023, 1], [1102024, 1],
    [2040803, 1], [2070011, 1], [2043001, 1], [2043101, 1], [2043201, 1], [2043301, 1], [2043701, 1], [2043801, 1],
    [2044001, 1], [2044101, 1], [2044201, 1], [2044301, 1], [2044401, 1], [2044501, 1], [2044601, 1], [2044701, 1],
    [2000004, 35], [2000002, 80], [2000003, 80], [2000006, 35], [2022000, 35], [2022003, 35],
    [4003000, 75], [4010000, 18], [4010001, 18], [4010002, 18], [4010003, 18], [4010004, 18], [4010005, 18], [4010006, 12],
    [4020000, 18], [4020001, 18], [4020002, 18], [4020003, 18], [4020004, 18], [4020005, 18], [4020006, 18], [4020007, 7], [4020008, 7],
    [2040001, 1], [2040004, 1], [2040301, 1], [2040401, 1], [2040501, 1], [2040504, 1], [2040601, 1], [2040601, 1],
    [2040701, 1], [2040704, 1], [2040707, 1], [2040801, 1], [2040901, 1], [2041001, 1], [2041004, 1], [2041007, 1],
    [2041010, 1], [2041013, 1], [2041016, 1], [2041019, 1], [2041022, 1]
];

var eim;
var step;

function start() {
    eim = cm.getEventInstance();
    if (eim == null) {
        cm.dispose();
    } else if (cm.getMapId() == 920010100) {
        saved();
    } else if (pagesOfDiary.every(page => cm.haveItem(page, 1))) {
        askDiary();
    } else {
        present();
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

// ---- The center tower: the leader's talk ends the run

function saved() {
    const thanks = "Thank you for not only restoring the statue, but rescuing me, Minerva, from the entrapment. May the blessing of the goddess be with you till the end...";

    if (!cm.isEventLeader()) {
        tell([thanks, "Now please continue with the leader of your party leading the way."]);
        return;
    }

    tell(thanks, () => {
        if (!eim.isEventCleared()) {
            eim.giveEventPlayersClearExp(23000);
            missionReward();
            eim.warpEventTeamToMapSpawnPoint(920011100, 1);
            eim.clearPQ();
        }
        cm.dispose();
    });
}

function left(map, mobs) {
    return mobs.reduce((n, mob) => n + eim.getMapInstance(map).countMonster(mob), 0);
}

// Wonky's mission from the entrance
function missionReward() {
    const lps = [4001056, 4001057, 4001058, 4001059, 4001060, 4001061, 4001062];
    const all = [
        [() => 60 * 60 * 1000 - eim.getTimeLeft() < 1504 * 1000, 10000, "completing the mission within 25 minutes."],
        [() => cm.getItemQuantity(4001053) >= 8, 5000, "collecting 8 Strange Seeds successfully."],
        [() => lps.reduce((n, lp) => n + cm.getItemQuantity(lp), 0) >= 6, 6000, "collecting 6 LPs."],
        [() => left(920010910, [9300044]) + left(920010920, [9300044]) + left(920010930, [9300044]) == 0, 8000, "eliminating the Lucidas successfully."],
        [() => left(920011000, [9300051, 9300052, 9300053]) == 0, 5000, "eliminating the Jr. Cellions, Jr. Grupins and Jr. Lioners successfully!"]
    ];

    var mission = eim.getProperty("mission");
    if (mission != null && all[mission][0]()) {
        eim.dropMessage(6, "<Mission Complete> Additional EXP is rewarded for " + all[mission][2]);
        eim.giveEventPlayersExp(all[mission][1]);
    }
}

// ---- Blessing of Goddess

function askDiary() {
    tell("Hey, isn't this a loose page from my diary? Thank you so much for finding it! I mean, I wrote this and ended up trapped inside the statue... a few hundred years ago. I can't remember.", () => {
        step = (mode) => {
            if (mode != 1) {
                tell("If a record is made, a lot can be discovered... hum...", present);
            } else if (cm.haveItem(diary, 1)) {
                tell("You already have #b#t" + diary + "##k.", present);
            } else {
                pagesOfDiary.forEach(page => cm.gainItem(page, -1));
                cm.gainItem(diary, 1);
                tell("Please take good care of my diary.", present);
            }
        };
        cm.sendYesNo("The diary says how I ended up trapped inside the statue. Like I always say, I don't make the same mistake twice. I'll make a record of it and give it to you.");
    });
}

function present() {
    tell("Thank you so much for rescuing me. I have a little gift as a token of your heroic attitude. Please accept it. But first, check if you have a free slot in your equip., etc., and use inventory.", () => {
        const Type = Java.type('client.inventory.InventoryType');
        var free = type => cm.getPlayer().getInventory(type).getNumFreeSlot();

        // (the feather needs a place too)
        if (free(Type.EQUIP) < 1 || free(Type.USE) < 1 || free(Type.ETC) < 2) {
            tell("Are you sure you have an available slot in your use or etc. inventory? I cannot reward you if the inventory is full.");
            return;
        }

        var n = Math.floor(Math.random() * 251), got = presents[n];
        if (!got) {
            got = n <= 130 ? [2000004, 20] : n <= 150 ? [2000005, 10] : n <= 180 ? [2000002, 100] : n <= 200 ? [2000006, 50] : [2000003, 100];
        }
        cm.gainItem(got[0], got[1]);
        cm.gainItem(feather, 1);
        cm.warp(920011200, 0);
        cm.dispose();
    });
}
