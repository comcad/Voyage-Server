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
 * Amos the Strong, Amos' Training Ground (670010000)
 * Tickets for the Amorian Challenge: 10 Lip Lock Keys each, for the married, once every six hours
 * @author Jvlaple
 */

// Several pages in a row, then what follows them (nothing when the talk is ended early)
var pages, page, then;
// What follows a question: yes (true) or no (false)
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

function ask(question, next) {
    answer = next;
    cm.sendYesNo(question);
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else if (answer) {
        var next = answer;
        answer = null;
        next(mode == 1);
    } else {
        told(mode);
    }
}

const TICKET = 4031592, KEY = 4031593;
const again = 6 * 60 * 60 * 1000;

// How far you are with him: "" nothing yet, "ing" fetching keys, "end" given a ticket. And when he gave you the last one
var deal, given;

function start() {
    deal = cm.getQuestRecord(8883);
    given = cm.getQuestRecord(8884);
    var how = deal.getCustomData();

    if (how == "end") {
        tell("Do you have the ticket with you? Okay, now I'll take you to the entrance of the Amoria Party Quest. Your fellow members of the party should be there waiting for you!", enter);
    } else if (how == "ing") {
        trade();
    } else {
        ask("I am Amos the Strong! The warrior who once defeated a Balrog with nothing but my trusty sword and wits! I have a challenge for your group should you be up for it! What do you say?", offer);
    }
}

function enter() {
    deal.setCustomData("");
    if (!cm.haveItem(TICKET)) {
        tell("Don't you have the Entrance Ticket? Oh no. I'm sorry, but I'll have to ask you to reacquire 10 Lip Lock Keys and give them to me. Then, and only then, will I give you another ticket.");
        return;
    }
    cm.gainItem(TICKET, -1);
    cm.warp(670010100, "st00");
    cm.dispose();
}

function trade() {
    if (!cm.getPlayer().isMarried()) {
        tell("I admire your bravery, however, you must be married to brave the dangers of the Amorian Challenge. When you get married, venture back and see me!");
    } else if (cm.getPlayer().getLevel() < 40) {
        tell("I see a fine fighting spirit in you, my friend. Sadly, it not fully developed. You'll need to be at least Level 40 to enter my Hunting ground!");
    } else {
        tell("I want you to gather 10 Lip Lock Keys to prove yourself worthy of entry. You might want to try hunting the Indigo Eyes, they seem to like the look of them. After that, I'll let you in to see what you're made of!", count);
    }
}

function count() {
    if (!cm.haveItem(KEY, 10)) {
        tell("Let's see, 1,2,3... not 10. My brother may be the wise one, but I'm no slouch either. You need 10 before I'll give you the Amorian Challenge Entrance Ticket.");
    } else if (!cm.canHold(TICKET)) {
        tell("I'm sorry but I keep having trouble into your inventory. Please check back with me later.");
    } else {
        cm.gainItem(KEY, -10);
        cm.gainItem(TICKET, 1);
        deal.setCustomData("end");
        given.setCustomData("" + Date.now());
        tell("Ah! A worthy warrior and his party! Here's the Ticket. Good luck!");
    }
}

function offer(yes) {
    if (!yes) {
        tell("Can't say I blame you, friend. Come on back when you're good and strong, I'll be waiting.");
        return;
    }
    tell("Stellar! Let me warn you - my challenges are not for those with weak weapons and puny minds! I built this hunting ground as a testament for those to protect their loved ones. To do this, you must be strong! I will put you to the test! Please talk to me again.", function () {
        if (Date.now() - Number(given.getCustomData() || 0) >= again) {
            deal.setCustomData("ing");
            cm.dispose();
        } else {
            tell("Hey, it looks like you have previously participated in a party quest. What? You want another ticket? Whoa, easy there. Come back in 6 hours.");
        }
    });
}
