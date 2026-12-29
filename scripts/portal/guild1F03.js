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
 * Guild Quest: from the waterway to Sharen III's grave; guild1F00 leads back to where one came from.
 */

function enter(pi) {
    var eim = pi.getEventInstance();
    eim.invokeScriptFunction("gainGuildPoints", eim, pi.getPlayer(), "grave3", 5);
    eim.gridInsert(pi.getPlayer(), 2);
    pi.playPortalSound();
    pi.warp(990000700, "st00");
    return true;
}
