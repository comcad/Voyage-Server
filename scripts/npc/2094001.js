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

// the hats, each for the one before it, and how often Lord Pirate has to be defeated for them
const hats = [1002571, 1002572, 1002573, 1002574], times = [30, 80, 200, 350];
const COUNT = 7040, GIVEN = 7041;

var step;

function kept(area) {
    return Number(cm.getPlayer().getAreaInfo(area) || 0);
}

function start() {
    if (cm.getMapId() == 925100500) {
        rescued();
    } else {
        menu();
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

function rescued() {
    if (!cm.isEventLeader()) {
        tell("Please let the representative of your crew talk to me.");
        return;
    }

    tell("Thank you so much for rescuing me. We'll now be able to escape the evil wrath of Lord Pirate that has threatened to demolish the bellflowers in town. We'll now send you outside. Please talk to me again once you're out.", () => {
        cm.getEventInstance().clearPQ();
        cm.dispose();
    });
}

function menu() {
    var all = kept(GIVEN) >= hats.length;

    step = (mode, selection) => {
        if (mode != 1) {
            cm.dispose();
        } else if (selection == 0 && !all) {
            hat();
        } else if (selection == 1 && !all) {
            askReset();
        } else {
            cm.warp(925100700, 0);
            cm.dispose();
        }
    };
    cm.sendSimple("Thank you so much for defeating #bLord Pirate#k and saving me in the process. How can I help you?\r\n#b"
        + (all ? "" : "#L0#Check out the kill count of Lord Pirate.#l\r\n#L1#Reset the kill count of Lord Pirate.#l\r\n") + "#L2#Leave this place.#l");
}

function hat() {
    var count = kept(COUNT), given = kept(GIVEN), need = times[given], name = "#b#h0##k", hatName = "#b#t1002571##k";

    if (count < need) {
        tell(given == 0 ? name + " has defeated the Lord Pirate #b" + count + " times#k, but unfortunately, that is not enough for us to escape the wrath of Lord Pirate. First, we'd like you to defeat them #b" + need + " times#k. It really will help us a lot."
            : given < 3 ? "Thank you, " + name + ", for defeating Lord Pirate #b" + count + " times#k. Unfortunately, that is not enough for us to escape the wrath of Lord Pirate. If you get back in and defeat them #b" + (need - count) + " more time#k, it'll be a big help for us."
            : "It is such a relief that " + name + " has defeated Lord Pirate #b" + count + " times#k. Unfortunately, we have not escaped the wrath of Lord Pirate. If you get back in and defeat them #b" + (need - count) + " more times,#k it'll be a big help for us.");
        return;
    }

    var times500 = count < 500 ? "#b" + count + " times#k" : "at least #b500 times#k";
    var takeOff = " Just remember that if you are currently equipped with it, please disarm it and place it in the equipment inventory.";
    tell(given == 0 ? "You have defeated Lord Pirate " + times500 + ". As our way of saying thank you for saving we bellflowers, since you have defeated it over #b" + need + "#k, I'll give you " + hatName + "."
        : given < 3 ? "It looks like you have defeated Lord Pirate " + times500 + ". As a sign of appreciation from all of us bellflowers for saving us from the Lord Pirate over #b" + need + " times#k, we'll upgrade your " + hatName + "." + takeOff
        : "It looks like you have defeated Lord Pirate " + times500 + ". Thanks to your great deed, we the bellflowers are able to escape the evil grasp of Lord Pirate. As our way of saying thank you, since you have surpassed #b" + need + " times#k, we'll make the " + hatName + " the finest you'll ever find." + takeOff,
        () => giveHat(given));
}

function giveHat(given) {
    var hatName = "#b#t1002571##k";

    if (!cm.canHold(hats[given])) {
        tell("Please check and see if your equipment inventory is full or not. I can't give you " + hatName + " if your inventory is full.");
    } else if (cm.haveItem(hats[given], 1)) {
        tell("You already have " + hatName + ".");
    } else if (given > 0 && !cm.haveItem(hats[given - 1], 1)) {
        tell("If you are currently equipped with " + hatName + ", then please take it off immediately. Please know that if you happened to lose " + hatName + ", then I'm sorry but you won't be receiving a new one.");
    } else {
        if (given > 0) {
            cm.gainItem(hats[given - 1], -1);
        }
        cm.gainItem(hats[given], 1);
        cm.getPlayer().updateAreaInfo(GIVEN, "" + (given + 1));
        tell(given == 0 ? "Here's " + hatName + ". Please remember that if you lose this, you won't be able to receive another one, so I urge you to take good care of it."
            : "I have upgraded your " + hatName + ". Please remember that if you lose the " + hatName + ", you won't be able to receive another one, so I urge you to take good care of it.");
    }
}

function askReset() {
    if (kept(COUNT) < times[0] || kept(GIVEN) == 0) {
        tell("Unable to reset your record against Lord Pirate due to the fact that you have not defeated Lord Pirate at least " + times[0] + " times, or you have not received the Lord Pirate Hat.");
        return;
    }

    const no = "Please go over your options carefully. Let me know when you're ready.";
    step = (mode) => {
        if (mode != 1) {
            tell(no);
            return;
        }
        step = (sure) => {
            if (sure != 1) {
                tell(no);
            } else if (hats.some(item => cm.haveItemWithId(item, true))) {
                tell("You already have #b#t1002571##k in possession. You cannot reset your record against Lord Pirate if you have #b#t1002571##k with you.");
            } else {
                cm.getPlayer().updateAreaInfo(COUNT, "0");
                cm.getPlayer().updateAreaInfo(GIVEN, "0");
                tell("You have defeated Lord Pirate #b0 time(s)#k.");
            }
        };
        cm.sendYesNo("Are you sure you want to reset your record against Lord Pirate back to #b0 wins#k? Once you reset your record, you'll have to start from scratch, back to #b0 wins#k.");
    };
    cm.sendYesNo("#b#h0##k has defeated Lord Pirate #b" + kept(COUNT) + " time(s)#k, but if you have lost #b#t1002573##k by any chance, you can choose to start over again. What do you think? Would you like to reset your record against Lord Pirate to 0?");
}
