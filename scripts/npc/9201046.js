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
 * Amos the Strong, Amos' Vault (670010800)
 * The last minute of the Amorian Challenge
 * @author Ronan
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

function start() {
    var eim = cm.getEventInstance();

    if (eim != null && eim.getProperty("vault") == null) {
        eim.setProperty("vault", "true");
        tell("Chance favors the swift weapon...you have one minute to grab everything you can! Go!");
        return;
    }

    ask("Would you like to leave this place?", function (yes) {
        if (!yes) {
            tell("Enjoy this bonus stage!");
            return;
        }
        tell("We shall meet again, my friends. I look forward to our next encounter!", function () {
            cm.warp(670010000, "st00");
            cm.dispose();
        });
    });
}
