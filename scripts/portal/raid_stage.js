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

/*
BossRushPQ - Next Stage
@author Ronan
*/

const AGENT_POINTS = 9707;     // where a character's points and hats are kept

function enter(pi) {
    if (!pi.getMap().getMonsters().isEmpty()) {
        pi.getPlayer().dropMessage(6, "Defeat all monsters before proceeding to the next stage.");
        return false;
    }

    var eim = pi.getEventInstance();
    var mapId = pi.getMapId();
    var party = mapId >= 970040000;
    var stage = Math.floor((mapId - (party ? 970040000 : 970030000)) / 100);
    var player = pi.getPlayer();

    var paid = "points" + player.getId();       // the nth boss is worth n points, once
    if (eim != null && (eim.getProperty(paid) == null || eim.getIntProperty(paid) < stage)) {
        eim.setIntProperty(paid, stage);
        var kept = player.getAreaInfo(AGENT_POINTS);
        var values = kept == null ? ["0", "0"] : ("" + kept).split(";");
        var total = parseInt(values[0]) + stage;
        player.updateAreaInfo(AGENT_POINTS, total + ";" + values[1]);
        player.dropMessage(5, stage + " agent points have been earned. Total agent points: " + total);
    }

    pi.playPortalSound();
    if (stage == 27) {          // the last boss
        pi.warp(970030000);
    } else if (stage % 5 == 0) {
        pi.warp(970030000 + stage / 5 + (party ? 5 : 0), 0);
    } else {
        pi.warp(mapId + 100, 0);
    }
    return true;
}
