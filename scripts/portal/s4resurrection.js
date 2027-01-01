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
 * @author Twdtwd (DiscoveryMS), Ronan
 * @purpose Warps to the Cold Cave for Resurection.
 */
function enter(pi) {
    if (!pi.isQuestStarted(6132)) {
        pi.playerMessage(5, "You can't enter because of cold energy from the cave.");
        return false;
    }
    if (pi.haveItem(4161017)) {
        pi.playerMessage(5, "You can't enter as you already have Caron's Note.");
        return false;
    }
    if (pi.getEventManager("SkillTrials").getIv().invokeFunction("enter", "resurrection1", pi.getPlayer()) !== "") {
        pi.playerMessage(5, "You feel someone is out there in the cold cave.");
        return false;
    }

    pi.playPortalSound();
    return true;
}
