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

/*
    The five rooms of the maze: the way on takes everybody in the room along
 * @author Jvlaple
 */

function enter(pi) {
    var eim = pi.getEventInstance(), room = pi.getMapId() - 240050100;
    if (eim == null) {
        return false;
    }

    if (room == 5) {
        if (!pi.haveItem(4001092)) {
            pi.getPlayer().dropMessage(5, "You need the power of the red key to move.");
            return false;
        }
        pi.getMap().dropMessage(6, "You are moved to somewhere by the power of the red key.");
        pi.getMap().warpEveryone(240050100, 0);
    } else {
        if (eim.getProperty("Bdoor" + room) != "1") {
            pi.getPlayer().dropMessage(5, "The portal doesn't work now.");
            return false;
        }
        pi.getMap().warpEveryone(240050101 + room, 0);
    }
    return true;
}
