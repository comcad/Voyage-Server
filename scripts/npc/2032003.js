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

/* Lira
 *
 * Adobis's Mission I : Breath of Lava <Level 2> (280020001)
 */

const YamlConfig = Java.type('config.YamlConfig');

function start() {
    cm.sendNext("How did you go through such treacherous road to get here?? Incredible! #b#t4031062##k is here. Please give this to my brother. You'll finally be meeting up with the one you've been looking for, very soon.");
}

function action(mode, type, selection) {
    if (mode != 1) {
        cm.dispose();
        return;
    }

    var minutes = Math.floor((Date.now() - (parseInt(cm.getQuestProgress(100200, 7005)) || 0)) / 60000);
    if (minutes <= 2) {
        cm.getPlayer().dropMessage(5, "For completing this quest way too early, you will not be rewarded for your effort.");
    } else if (!cm.canHold(4031062)) {
        cm.sendOk("Your etc. inventory seems to be full. Please make room in order to receive the item.");
        cm.dispose();
        return;
    } else {
        cm.gainItem(4031062, 1);
        if (YamlConfig.config.server.USE_ENABLE_DAILY_EXPEDITIONS) {
            var today = "" + Java.type('java.time.LocalDate').now(), kept = cm.getQuestProgress(100200, 7007);
            cm.setQuestProgress(100200, 7007, (kept.substring(1) == today ? parseInt(kept.charAt(0)) + 1 : 1) + today);
        }
        cm.gainExp(15000 * cm.getPlayer().getExpRate());
        cm.setQuestProgress(100200, 7001, "end");
        cm.setQuestProgress(100200, 7005, "");
    }
    cm.warp(211042300, 0);
    cm.dispose();
}
