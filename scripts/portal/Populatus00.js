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

/* @author RonanLana */

const ExpeditionBossLog = Java.type('server.expeditions.ExpeditionBossLog');

function enter(pi) {
    if ((pi.isQuestStarted(6361) && pi.haveItem(4031870, 1)) || (pi.isQuestCompleted(6361) && !pi.isQuestCompleted(6363))) {
        pi.playPortalSound();
        pi.warp(922020300, 0);
        return true;
    }

    if (!pi.haveItem(4031172)) {    // Ludibrium Medal
        return false;
    }
    if (pi.getEventManager("PapulatusBattle").getProperty("begun") == "true") {
        pi.playerMessage(5, "The battle against Papulatus has already begun, so you may not enter this place.");
        return false;
    }
    if (pi.getWarpMap(220080001).getAllPlayers().size() >= 12) {
        pi.playerMessage(5, "The room is already in full capacity with people battling against Papulatus.");
        return false;
    }
    if (!ExpeditionBossLog.attemptBoss(pi.getPlayer().getId(), "PAPULATUS")) {
        pi.playerMessage(5, "You can only enter The Origin of Clocktower twice a day.");
        return false;
    }

    pi.playPortalSound();
    pi.warp(220080001, "st00");
    return true;
}
