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
// A door of the run in the Amorian Challenge: open once it has been broken (gt03PCS behind gate03, to gt03PIB)
function enter(pi) {
    var number = pi.getPortal().getName().substring(2, 4);
    var gate = pi.getPlayer().getMap().getReactorByName("gate" + number);

    if (gate == null || gate.getState() != 4) {
        pi.message("This portal is not available now");
        return false;
    }
    pi.playPortalSound();
    pi.warp(670010600, "gt" + number + "PIB");
    return true;
}
