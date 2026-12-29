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
// The way up: one of the four portals of a row goes on, the others drop you to the last landing. Row n's way on is the
// map's portal np(n - 1); the landings are np16 (the foot), np03, np07 and np11
function through(pi, name) {
    pi.playPortalSound();
    pi.warp(pi.getMapId(), pi.getMap().getPortal(name).getTarget());
    return true;
}

function np(n) {
    return "np" + (n < 10 ? "0" : "") + n;
}

function enter(pi) {
    var eim = pi.getEventInstance();
    if (eim.getProperty("stage6_comb") == null) {
        var comb = "0";
        for (var i = 0; i < 16; i++) {
            comb += Math.floor(Math.random() * 4) + 1;
        }
        eim.setProperty("stage6_comb", comb);
    }

    var id = parseInt(pi.getPortal().getName().substring(2), 10), row = Math.floor(id / 10);
    if (id % 10 == Number(eim.getProperty("stage6_comb").charAt(row))) {
        return through(pi, np(row - 1));
    }
    return through(pi, ["np16", "np03", "np07", "np11"][Math.floor((row - 1) / 4)]);
}
