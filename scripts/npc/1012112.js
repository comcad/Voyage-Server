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
 * @author BubblesDev
 * @author Ronan
 * @NPC Tory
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

const cake = 4001101, hat = 1002798, cakesForHat = 20;

var step;

function start() {
    if (cm.getMapId() == 100000200) {
        if (cm.getParty() == null || !cm.isLeader()) {
            tell(["Hi there! I'm Tory. This place is covered with mysterious aura of the full moon, and no one person can enter here by him/herself.",
                "If you'd like to enter here, the leader of your party will have to talk to me. Talk to your party leader about this."]);
        } else {
            tell("Hi there! I'm Tory. Inside here is a beautiful hill where the primrose blooms. There's a tiger that lives in the hill, Growlie, and he seems to be looking for something to eat.", () => {
                step = (mode) => {
                    if (mode == 1) {
                        enter();
                    } else {
                        cm.dispose();
                    }
                };
                cm.sendSimple("Would you like to head over to the hill of primrose and join forces with your party members to help Growlie out?\r\n#b#L0# Yes, I will go.#l");
            });
        }
        return;
    }

    step = (mode, selection) => {
        if (mode != 1) {
            cm.dispose();
        } else if (selection == 0) {
            giveCakes();
        } else {
            cm.warp(100000200);     // (the cakes stay here)
            cm.dispose();
        }
    };
    cm.sendSimple("I appreciate you giving some rice cakes for the hungry Growlie. It looks like you have nothing else to do now. Would you like to leave this place?\r\n#b#L0# I want to give you the rest of my rice cakes.#l\r\n#L1# Yes, please get me out of here.#l");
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

function enter() {
    var em = cm.getEventManager("HenesysPQ"), party = cm.getParty();
    var here = party.getMembers().stream().filter(member => member.isOnline() && member.getMapId() == cm.getMapId()).toList();

    if (here.size() < 3) {
        tell("I'm sorry, but the party you're a member of does NOT consist of at least 3 members. Please adjust your party to make sure that your party consists of at least 3 members that are all at Level 10 or higher. Let me know when you're done.");
    } else if (here.stream().anyMatch(member => member.getLevel() < 10)) {
        tell("I'm sorry, but someone in your party is below Level 10. Please adjust your party to make sure that your party consists of at least 3 members that are all at Level 10 or higher. Let me know when you're done.");
    } else if (em == null || em.getEligibleParty(party).size() == 0) {
        tell("I have reasons not to let you in. Please try again later.");
    } else if (!em.startInstance(party, cm.getPlayer().getMap(), 1)) {
        tell("I'm sorry, but there's another party inside, finishing up the quest. Please talk to me after a little bit.");
    } else {
        cm.dispose();
    }
}

function giveCakes() {
    step = (mode) => {
        if (mode != 1) {
            cm.dispose();
        } else if (!cm.canHold(hat)) {
            tell("Please check and see if you have enough space in your inventory.");
        } else if (!cm.haveItem(cake, cakesForHat)) {
            tell("Are you sure you have rice cakes with you? Don't you tease me now!");
        } else {
            cm.gainItem(cake, -cakesForHat);
            cm.gainItem(hat, 1);
            tell("Thank you so much. I'm really going to enjoy these.");
        }
    };
    cm.sendSimple("Oh, my! You brought Moon Bunny's Rice Cakes for me? Well, I've prepared some gifts to show you my appreciation. How many rice cakes do you want to give me?\r\n#b#L0# #t4001101# x20 - #t1002798##l");
}
