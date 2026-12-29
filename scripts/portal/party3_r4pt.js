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
 *@author Ronan
 *party3_r4pt
 */
// The lounge's steps: one of the three portals of a row goes on (the map's portals np00 and np01), the others drop you (np02)
function through(pi, name) {
    pi.playPortalSound();
    pi.warp(pi.getMapId(), pi.getMap().getPortal(name).getTarget());
    return true;
}

function enter(pi) {
    var eim = pi.getEventInstance();
    if (eim.getProperty("stage4_comb") == null) {
        eim.setProperty("stage4_comb", "" + (Math.floor(Math.random() * 3) + 1) + (Math.floor(Math.random() * 3) + 1));
    }

    // r4rp11 to r4rp13, r4rp21 to r4rp23
    var name = pi.getPortal().getName(), row = Number(name.charAt(4)) - 1;
    return through(pi, name.charAt(5) == eim.getProperty("stage4_comb").charAt(row) ? "np0" + row : "np02");
}
