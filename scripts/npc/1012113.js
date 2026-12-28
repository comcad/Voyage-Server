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
 * @npc Tommy (HPQ)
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

var step;

function start() {
    var map = cm.getMapId();

    if (map == 910010100) {
        var eim = cm.getEventInstance(), town = "Hello, there! I'm Tommy. There's a Pig Town nearby where we're standing. The pigs there are rowdy and uncontrollable to the point where they have stolen numerous weapons from travelers. They were kicked out from their towns, and are currently hiding out at the Pig Town.";

        if (eim == null || !cm.isEventLeader()) {
            tell([town, "If you really want to teach those pigs a lesson, then please enter the place through your party leader."]);
        } else {
            tell(town, () => {
                step = (mode) => {
                    if (mode == 1) {
                        eim.startEventTimer(5 * 60000);
                        eim.warpEventTeam(910010200);
                    }
                    cm.dispose();
                };
                cm.sendSimple("What do you think about making your way there with your party members and teach those rowdy pigs a lesson?\r\n#b#L0# Yeah, that sounds good! Take me there!#l");
            });
        }
        return;
    }

    step = (mode) => {
        if (mode == 1 && map == 910010200) {
            cm.warp(910010400);
            cm.getPlayer().sendPacket(Java.type('tools.PacketCreator').removeClock());    // the time left is for those still hunting
        } else if (mode == 1) {
            cm.warp(100000200);
        }
        cm.dispose();
    };
    cm.sendSimple((map == 910010200 ? "Would you like to stop hunting and leave this place?" : "I think you're done with everything here. Would you like to leave this place?")
        + "\r\n#b#L0# Yes. I would like to leave this place.#l");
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
