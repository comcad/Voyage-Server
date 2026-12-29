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

/* Keroben
 *
 * Leafre - Peak of the Big Nest (240040700), before the Cave of Life
 * Lets in only those who look like a dragon, and throws everybody else back
 * @author Moogra, Ronan
 */

const BuffStat = Java.type('client.BuffStat');
var brother;

function start() {
    var player = cm.getPlayer();
    brother = player.getBuffSource(BuffStat.MORPH) == 2210003;
    if (brother) {
        cm.sendNext("Oh, my Brother! Don't worry about human's invasion. I'll protect you all. Come in.");
    } else {
        player.addHP(-Math.min(500, player.getHp() - 1));
        cm.sendNext("That's far enough, human! No one is allowed beyond this point. Get away from here!");
    }
}

function action(mode, type, selection) {
    if (mode == 1) {
        if (brother) {
            cm.warp(240050000, 0);
            cm.getPlayer().cancelBuffStats(BuffStat.MORPH);
        } else {
            cm.warp(240040600, "st00");
        }
    }
    cm.dispose();
}
