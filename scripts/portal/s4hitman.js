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
 * @author Moogra (BubblesDev)
 * @purpose Warps to the Relic map for the Assassinate Skill.
 */
function enter(pi) {
    if (!pi.isQuestStarted(6201)) {
        pi.playerMessage(5, "You can't go. You didn't get Shawn's request.");
        return false;
    }
    if (pi.haveItem(4031452)) {
        pi.playerMessage(5, "Shawn's request is completed. You don't need to go in again.");
        return false;
    }
    if (pi.getEventManager("SkillTrials").getIv().invokeFunction("enter", "hitman", pi.getPlayer()) !== "") {
        pi.playerMessage(5, "Other characters are on request. You can't enter.");
        return false;
    }

    pi.playPortalSound();
    return true;
}
