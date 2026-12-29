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
 * @Author TheRamon
 * @Author Ronan
 * Sharen III's soul, at his grave.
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
    var eim = cm.getEventInstance();

    if (eim.getProperty("ghostgateopen") != null) {
        tell("You are almost there, where the throne is, but the entrance to the throne is firmly shut with Ergoth's evil force blocking the way. \r\nTo break this, it'll require the #rforming of the holy powers#k...");
    } else if (!cm.isEventLeader()) {
        tell(["After what I thought would be an eternal sleep, I have finally found someone that will save Sharenian.", "The leader of your Guild should talk to me."]);
    } else {
        tell("After what I thought would be an eternal sleep, I have finally found someone that will save Sharenian. This old man will now pave the way for you to continue the quest.", function () {
            eim.setProperty("ghostgateopen", "yes");
            cm.getMap().getReactorByName("ghostgate").forceHitReactor(1);
            eim.showClearEffect(cm.getMapId());
            cm.dispose();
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
