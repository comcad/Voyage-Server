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

/* Stump at the Room of Maze
 *
 * Room of Maze (240050100): the key thrown into a room's tree hole comes out above it, and opens the way on when put in here
 */

const doors = ["second", "third", "fourth", "fifth"];
const nothing = "Marvelous stump. You may put something into deep black hole.";

var room = -1;

function start() {
    var eim = cm.getEventInstance();
    if (eim != null) {
        room = doors.findIndex((door, i) => eim.getProperty("Bdoor" + (i + 1)) != "1");
        if (room >= 0 && eim.getMapInstance(240050101 + room).getReactorByName("passKey" + (room + 1)).getState() != 1) {
            room = -1;
        }
    }

    if (room < 0) {
        cm.sendOk(nothing);
        cm.dispose();
    } else {
        cm.sendSimple("You may put something into the black hole on the stump. Put\r\n#b#L0# #t" + (4001088 + room) + "#.#l");
    }
}

function action(mode, type, selection) {
    var eim = cm.getEventInstance(), key = 4001088 + room;
    if (mode == 1 && eim != null && cm.haveItem(key) && eim.getProperty("Bdoor" + (room + 1)) != "1") {
        var opened = "The " + doors[room] + " door of the maze room opened.";
        cm.removeAll(key);
        eim.setProperty("Bdoor" + (room + 1), "1");
        eim.dropMessage(6, opened);
        cm.sendOk(opened);
    }
    cm.dispose();
}
