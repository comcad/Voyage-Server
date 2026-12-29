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
 * Shuang, at the excavation camp: registers guilds for the Guild Quest and lets them in.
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
    } else {
        var next = then;
        pages = null;
        if (next) {
            next();
        } else {
            cm.dispose();
        }
    }
}

var em, menu, choice;

function start() {
    em = cm.getEventManager("GuildQuest");
    var turn = em.canEnterGuildQuest(cm.getPlayer());

    if (turn == 1) {
        tell("You are on your way to entering Sharenian. The door to Sharenian will open 3 minutes after entering.", enter);
    } else if (turn == 2) {
        if (em.getGuildQuest().getPlayerCount() >= 30) {
            tell("Unable to join the Guild Quest due to all 30 slots for the Guild Quest being filled with participants.");
        } else {
            tell("You are on your way to entering Sharenian. The door to Sharenian will open 3 minutes after entering.", enter);
        }
    } else {
        menu = true;
        cm.sendSimple("Hello, there. I'm Shuang, one of the relic excavators stationed here. I'm in charge of the registration for exploring <Sharenian> and the Guild Quest. To find out the requirements to join this quest, please check out the notice at the left bulletin board. \r\n#b#L0# Register for the Guild Quest#l \r\n#b#L1# The Waitlist for the Guild Quest#l\r\n#b#L2# Cancel registration#l ");
    }
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else if (pages) {
        told(mode);
    } else if (menu) {
        menu = false;
        if (mode != 1) {
            cm.dispose();
        } else if (selection == 0) {
            register();
        } else if (selection == 1) {
            waitlist();
        } else {
            cancel();
        }
    } else if (choice) {
        var answered = choice;
        choice = null;
        answered(mode == 1);
    } else {
        cm.dispose();
    }
}

function isMaster() {
    return cm.getPlayer().getGuildId() > 0 && cm.getPlayer().getGuildRank() <= 2;
}

function count() {
    return em.getGuildQuestCount(cm.getPlayer().getGuildId());
}

const questItems = [4001024, 4001025, 4001026, 4001027, 4001028, 4001029, 4001030, 4001031, 4001032, 4001033, 4001034, 4001035, 4001036, 4001037, 1032033];

function enter() {
    // what is left of an earlier try stays outside
    for (var i = 0; i < questItems.length; i++) {
        cm.removeAll(questItems[i]);
    }

    if (partyHolds()) {
        tell("A member in your party has an inappropriate item. Please try again.");
        return;
    }

    var turn = em.canEnterGuildQuest(cm.getPlayer());
    if (turn == 1 && em.startGuildQuest(cm.getPlayer())) {
        cm.dispose();
    } else if (turn == 2 && em.getGuildQuest().getPlayerCount() < 30) {
        em.getGuildQuest().registerPlayer(cm.getPlayer());
        cm.dispose();
    } else {
        tell("The Guild Quest is currently not ready, and therefore closed. Please try again later.");
    }
}

function partyHolds() {
    if (cm.getParty() == null) {
        return false;
    }
    var members = cm.getPlayer().getPartyMembersOnline();
    for (var i = 0; i < members.size(); i++) {
        for (var j = 0; j < questItems.length; j++) {
            if (members.get(i).getItemQuantity(questItems[j], true) > 0) {
                return true;
            }
        }
    }
    return false;
}

function register() {
    if (!isMaster()) {
        tell("Only the Master and the Jr. Master of the Guild may register for the Guild.");
        return;
    }

    var guilds = count(), say;
    if (guilds < 0) {
        tell("Your Guild is already registered at Channel " + (-guilds) + ".");
        return;
    } else if (guilds == 0) {
        say = "You'll be entering Sharenian really soon. Once it reaches your turn, you'll have 3 minutes to gather up at least 6 members of your Guild here and enter the place through me. Would you like to register and wait?";
    } else if (guilds == 1) {
        say = "There's currently 1 Guild participating in the quest, and, no other guild is waiting in line. Would you like to register and wait?";
    } else {
        say = "There's currently 1 Guild participating in the quest, and, " + (guilds - 1) + " other Guild(s) are waiting in line. Would you like to register and wait?";
    }

    choice = function (yes) {
        if (!yes) {
            tell("I'm ridiculously busy here, so please make a decision immediately and then talk to me.");
        } else if (count() < 0) {
            tell("You're already registered at Channel " + (-count()) + ".");
        } else if (em.registerGuild(cm.getPlayer())) {
            tell("Your Guild has been registered, so please wait. Talk to me when your turn comes.");
        } else {
            tell("Something's not right here. The registration's not working...");
        }
    };
    cm.sendYesNo(say);
}

function waitlist() {
    var guilds = count(), name = cm.getPlayer().getName(), place = em.getGuildQuestPlace(cm.getPlayer().getGuildId());

    if (place == 0) {
        tell("You must be a member of the Guild that's currently participating in the Guild Quest.");
    } else if (place > 0) {
        tell(name + "'s Guild is number " + place + " on the waiting list at Channel " + (-guilds));
    } else {
        var line = guilds == 0 || guilds == 1 ? "No other guild is waiting in line." : "There are currently " + Math.abs(guilds > 0 ? guilds - 1 : guilds) + " Guild(s) waiting in line.";
        tell(line + "\r\nI'm afraid " + name + " is not in the list of guildmembers waiting in line.");
    }
}

function cancel() {
    if (!isMaster()) {
        tell("Only the Master and the Jr. Master of the Guild may cancel the registration.");
        return;
    }

    var guilds = count();
    if (guilds >= 0) {
        tell("Your Guild is not registered.");
        return;
    }

    choice = function (yes) {
        if (!yes) {
            tell("Please wait.");
        } else if (em.cancelGuild(cm.getPlayer().getGuildId())) {
            tell("The registration has been cancelled.");
        } else {
            tell("You may not cancel the Guild Quest once it's your turn. Please check again.");
        }
    };
    cm.sendYesNo("You're currently registered at Channel " + (-guilds) + ". If you cancel the registration now, you'll have to register all over again the next time up. Will you still cancel it?");
}
