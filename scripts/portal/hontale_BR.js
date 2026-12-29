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
    The Cave of Trial: on, once this cave's head came and was beaten
*/

function enter(pi) {
    var eim = pi.getEventInstance(), map = pi.getMap(), cave = pi.getMapId() == 240060000 ? 1 : 2;
    if (eim == null || eim.getProperty("boss" + cave) != "1" || map.getMonsterById(8809999 + cave) != null || map.getMonsterById(8810023 + cave) != null) {
        pi.getPlayer().dropMessage(5, "The portal doesn't work now.");
        return false;
    }
    pi.playPortalSound();
    pi.warp(cave == 1 ? 240060100 : 240060200, 0);
    return true;
}
