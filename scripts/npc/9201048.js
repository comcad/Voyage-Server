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
 * Amos the Strong, Entrance of Amorian Challenge (670010100)
 * Lets a party of six into the Amorian Challenge
 * @author Ronan
 */

// Several pages in a row, then what follows them (nothing when the talk is ended early)
var pages, page, then;
// What follows a menu, given the line picked
var answer;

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
        next();
    } else {
        cm.dispose();
    }
}

function menu(lines, next) {
    answer = next;
    cm.sendSimple(lines);
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else if (answer) {
        var next = answer;
        answer = null;
        if (mode == 0) {
            cm.dispose();
        } else {
            next(selection);
        }
    } else {
        told(mode);
    }
}

function start() {
    menu("Okay. What would you like to do?\r\n#b#L0# I'd like to start the Party Quest.#l\r\n#L1# Please get us out of here!#l#k", function (choice) {
        if (choice == 1) {
            tell("Hmm... Well, see you next time. Bye~!", function () {
                cm.warp(670010000, "st00");
                cm.dispose();
            });
        } else if (cm.getParty() != null && !cm.isLeader()) {
            tell("How about you and your party members collectively beating a quest? Here you'll find obstacles and problems where you won't be able to beat it unless with great teamwork. If you want to try it, please tell the #bleader of your party#k to talk to me.");
        } else if (cm.getParty() == null) {
            tell("You are not in the party. You only can do this quest when you are in the party.");
        } else {
            tell("Good, the leader of the party is here. Now, are you and your party members ready for this? I'll send you guys now to the entrance of the Amoria Party Quest. Best of luck to each and every one of you!", enter);
        }
    });
}

function enter() {
    var em = cm.getEventManager("AmoriaPQ"), party = cm.getParty();
    if (em == null || party == null) {
        tell("Due to unknown reason, I can't let your party go in. Please try again later.");
        return;
    }

    var here = party.getMembers().stream().filter(member => member.getMapId() == cm.getMapId()).toList();
    if (party.getMembers().size() != 6 || here.size() != 6) {
        tell("Your party is not a party of 6. Please come back when you have 6 party members.");
    } else if (here.stream().anyMatch(member => member.getLevel() < 40)) {
        tell("Someone in your party does not have a level over 40. Please double-check.");
    } else if (em.getEligibleParty(party).size() == 0) {
        tell("Due to unknown reason, I can't let your party go in. Please try again later.");
    } else if (!em.startInstance(party, cm.getPlayer().getMap(), 1)) {
        tell("Some other party has already gotten in to try clearing the quest. Please try again later.");
    } else {
        cm.dispose();
    }
}
