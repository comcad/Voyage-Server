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
 * @purpose Warps to the Junior Balrog map for the Rush Skill.
 */
function enter(pi) {
    if (!pi.isQuestStarted(6134)) {
        pi.playerMessage(5, "You feel fear over the door. You can't enter. The door is locked.");
        return false;
    }
    if (pi.haveItem(4031448)) {
        pi.playerMessage(5, "You won over the darkness. Darkness doesn't admit you.");
        return false;
    }
    if (pi.getEventManager("SkillTrials").getIv().invokeFunction("enter", "resurrection2", pi.getPlayer()) !== "") {
        pi.playerMessage(5, "The door is locked. You can't enter.");
        return false;
    }

    pi.playPortalSound();
    return true;
}
