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
    Unknown Dead Mine: out, with what the first trial pays, once Aura has the Fire Ore
*/

const YamlConfig = Java.type('config.YamlConfig');
const scrolls = 2030007, piece = 4031061;

function enter(pi) {
    var eim = pi.getEventInstance(), player = pi.getPlayer();
    var result = eim == null ? null : eim.getProperty("zakum");
    if (result == null) {
        player.dropMessage(5, "The portal is closed for now. You'll need to clear level 1 first before moving on.");
        return false;
    }

    if (eim.getProperty("clearTime") == null) {      // the first to leave decides it for all
        eim.setProperty("clearTime", "" + Date.now());
    }
    if (Math.floor((parseInt(eim.getProperty("clearTime")) - parseInt(eim.getProperty("startTime"))) / 60000) <= 2) {
        player.dropMessage(5, "For completing this quest way too early, you will not be rewarded for your effort.");
    } else {
        var papers = result == "yes";
        if (papers ? !pi.canHoldAll([piece, scrolls], [1, 5]) : !pi.canHold(piece)) {
            player.dropMessage(5, papers ? "Your etc. or use inventory is full, so you can't move on to the next map." : "Your etc. inventory is full, so you can't move on to the next map.");
            return false;
        }
        pi.gainItem(piece, 1);
        if (papers) {
            pi.gainItem(scrolls, 5);
        }
        if (pi.isPartyLeader() && YamlConfig.config.server.USE_ENABLE_DAILY_EXPEDITIONS) {
            var today = "" + Java.type('java.time.LocalDate').now(), kept = pi.getQuestProgress(100200, 7006);
            pi.setQuestProgress(100200, 7006, (kept.substring(1) == today ? parseInt(kept.charAt(0)) + 1 : 1) + today);
        }
        pi.setQuestProgress(100200, 7000, "end");
        player.gainExp((papers ? 20000 : 12000) * player.getExpRate(), true, true);
    }

    pi.playPortalSound();
    pi.warp(280090000, 0);
    return true;
}
