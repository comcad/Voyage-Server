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
 * The Returning Rock: out of the Guild Quest before its end.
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

var sure = 0;

function start() {
    cm.sendYesNo("Are you sure you want to prematurely end the Guild Quest? The next time you come back, you'll have to start all over again. The Guild Quest will also end if the Guild does not consist of at least 6 people. ");
}

function action(mode, type, selection) {
    if (pages && mode != -1) {
        told(mode);
    } else if (mode != 1) {
        cm.dispose();
    } else if (sure++ == 0) {
        cm.sendYesNo("Are you sure you want to end it?");
    } else {
        tell("You have ended Guild Quest, and will be moved to the returning path out.", function () {
            var eim = cm.getEventInstance();
            if (eim != null) {
                eim.dropMessage(6, cm.getPlayer().getName() + " has prematurely ended the Guild Quest.");
            }
            cm.warp(990001100, "st00");
            cm.dispose();
        });
    }
}
