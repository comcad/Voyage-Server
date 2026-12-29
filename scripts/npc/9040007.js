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
 * Sharen III's will, in the waterway.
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

function start() {
    tell(["I, Sharen III, lay here dying, the sheer bitterness overtaking my body. \r\nIt's a colossal mistake to summon Ergoth the devil to protect Rubian.",
        "Ergoth got intoxicated with the mysterious force of Rubian, brought other devilish monsters with it, and attacked Sharenian. I, the king of Sharenian, have thrown away the king's robe, desperately running away from the mayhem, and wound up dying at the waterway.",
        "I have but no one to blame for the downfall of Sharenian, but it infuriates me that I may die here without any clothes! To anyone that reads my will down the road, if you feel any sympathy towards me, will you help me find my clothes?",
        "#v4001032# #t4001032# \r\n#v4001031# #t4001031# \r\n#v4001033# #t4001033# \r\n#v4001034# #t4001034# \r\nIf you find these, and dress me up from the bottom up like I always did, then I may finally rest in peace. Patience is a virtue. I recommend you drop one item at a time, and wait until it reacts."]);
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else {
        told(mode);
    }
}
