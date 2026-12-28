/*
	This file is part of the OdinMS Maple Story Server
    Copyright (C) 2008 Patrick Huy <patrick.huy@frz.cc>
                       Matthias Butz <matze@odinms.de>
                       Jan Christian Meyer <vimes@odinms.de>

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License version 3
    as published by the Free Software Foundation. You may not use, modify
    or distribute this program under any other version of the
    GNU Affero General Public License.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.

    You should have received a copy of the GNU Affero General Public License
    along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

/**
 -- Odin JavaScript --------------------------------------------------------------------------------
 Nella - Hidden Street : 1st Accompaniment
 -- By ---------------------------------------------------------------------------------------------
 Xterminator
 -- Version Info -----------------------------------------------------------------------------------
 1.0 - First Version by Xterminator
 ---------------------------------------------------------------------------------------------------
 **/

function start() {
    var map = cm.getMapId();

    if (map == 103000890) {
        cm.warp(103000000);
        cm.dispose();
    } else {
        cm.sendYesNo(map == 103000805 ? "Did you hunt a lot in the bonus map? Once you leave this place, you won't be able to come back and hunt again. Are you sure you want to leave here?"
            : "Once you leave the map, you'll have to restart the whole quest if you want to try it again.  Do you still want to leave this map?");
    }
}

function action(mode, type, selection) {
    if (mode == 1) {
        cm.warp(103000890, "st00");
    } else if (mode == 0) {
        cm.sendOk(cm.getMapId() == 103000805 ? "I see. This map is made for you to hunt as much as possible before the time runs out. You'll need to talk to me if you want to leave this stage."
            : "I see. Teamwork is very important here. Please work harder with your party members.");
    }
    cm.dispose();
}
