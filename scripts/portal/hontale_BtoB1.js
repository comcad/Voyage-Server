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
    Room of Maze: into the first room, for one crystal key each
 * @author Jvlaple
 */

function enter(pi) {
    if (!pi.haveItem(4001087)) {
        pi.getPlayer().dropMessage(5, "Only those who have the crystal of the first maze room can pass through this portal.");
        return false;
    }
    pi.removeAll(4001087);
    pi.playPortalSound();
    pi.warp(240050101, 0);
    pi.getPlayer().dropMessage(5, "You are moved to somewhere by the power of the crystal in the first maze room.");
    return true;
}
