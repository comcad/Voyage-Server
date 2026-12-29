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

/* Amon
 *
 * Adobis's Mission I : Breath of Lava <Level 1> (280020000)
 * Adobis's Mission I : Breath of Lava <Level 2> (280020001)
 * Last Mission : Zakum's Altar (280030000)
 * Helps players leave the map
 * @author Stereo
 */

const YamlConfig = Java.type('config.YamlConfig');

function start() {
    var question = "Are you sure you want to quit and leave this place? Next time you come back in, you'll have to start all over again.";
    if (cm.getMapId() == 280030000) {
        question = "Would you like to leave this place?";
        if (YamlConfig.config.server.USE_ENABLE_DAILY_EXPEDITIONS) {
            var times = Java.type('server.expeditions.ExpeditionBossLog').countAttempts(cm.getPlayer().getId(), "ZAKUM");
            question = "Are you sure you want to leave this place? You are entitled to enter the Zakum Altar up to twice a day, and " + (times < 2 ? "by leaving right now, you may only re-enter this shrine once more for the rest of the day."
                : "since you have been here twice already, you will be denied entrance to this shrine for the rest of the day by leaving right now.");
        }
    }
    cm.sendYesNo(question);
}

function action(mode, type, selection) {
    if (mode == 1) {
        cm.warp(211042300, 0);
    }
    cm.dispose();
}
