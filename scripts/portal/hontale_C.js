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
    Cave of Choice: the flower's light says where it goes
 * @author Jvlaple
 * @author Ronan
 */

function enter(pi) {
    var light = pi.getMap().getReactorByName("light").getState();
    if (light != 1 && light != 3) {
        pi.getPlayer().dropMessage(5, "Your access is blocked by invisible power.");
        return false;
    }
    if (!pi.isPartyLeader()) {
        pi.getPlayer().dropMessage(5, "The party leader can decide the direction.");
        return false;
    }
    pi.getMap().dropMessage(6, light == 1 ? "You are moved to the cave of light." : "You are moved to the cave of darkness.");
    pi.getMap().warpEveryone(light == 1 ? 240050300 : 240050310, 0);
    return true;
}
