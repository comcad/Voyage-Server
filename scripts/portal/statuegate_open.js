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
 * @Author Lerk
 * Guild Quest: the gate of Sharenian.
 */

function enter(pi) {
    if (pi.getMap().getReactorByName("statuegate").getState() < 1) {
        pi.playerMessage(5, "The entrance is closed.");
        return false;
    }
    if (pi.haveItem(1032033)) {
        pi.playerMessage(5, "The power of the Protector Rock does not feel right for some reason. You may only possess one of those, not many.");
        return false;
    }

    pi.getEventInstance().invokeScriptFunction("gainGuildPoints", pi.getEventInstance(), pi.getPlayer(), "statuegate", 15);
    pi.playPortalSound();
    pi.warp(990000301, "st00");
    return true;
}
