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
 * The Tiger Statue in Ergoth's throne room: sends the guild to the treasure.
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

// The guild points for the time from the start to the end, in minutes
function points(minutes) {
    if (minutes < 25) {
        return 850;
    } else if (minutes < 30) {
        return 800 - (minutes - 25) * 20;
    } else if (minutes < 40) {
        return 580 - (minutes - 30) * 10;
    } else if (minutes < 60) {
        return 400 - (minutes - 40) * 5;
    } else if (minutes < 90) {
        return 260 - (minutes - 60) * 2;
    }
    return 200;
}

function start() {
    if (!cm.isEventLeader()) {
        tell("I need the leader that possesses #t4001024# to talk to me.");
    } else if (!cm.haveItem(4001024)) {
        tell("Do you possess the power of #t4001024#?");
    } else {
        tell("You have defeated the mighty Ergoth and brought glory back to Sharenian!", function () {
            var eim = cm.getEventInstance();
            eim.showClearEffect(cm.getMapId());
            tell("You, the possessor of the power of #t4001024#, I'll lead you to the treasure warehous of Sharenian.", function () {
                if (cm.haveItem(4001024)) {
                    cm.removeAll(4001024);
                    var minutes = Math.floor((Date.now() - parseInt(eim.getProperty("start"))) / 60000);
                    eim.invokeScriptFunction("gainGuildPoints", eim, cm.getPlayer(), "boss", points(minutes));
                    eim.dropMessage(6, "You have cleared the Guild Quest. Talk to Nuris to leave this map.");
                    eim.clearPQ();
                }
                cm.dispose();
            });
        });
    }
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else {
        told(mode);
    }
}
