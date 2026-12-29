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
    The Cave of Trial: a head of Horntail comes when somebody gets here
*/

function enter(pi) {
    var eim = pi.getEventInstance();
    if (eim != null && eim.getProperty("boss2") != "1") {
        eim.setProperty("boss2", "1");
        pi.getMap().dropMessage(6, "The enormous creature is approaching from the deep cave. ");
        pi.spawnMonster(8810025, -350, 220);
    }
    return false;
}
