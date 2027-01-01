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
    if (!pi.isQuestStarted(6153)) {
        pi.playerMessage(5, "You can't enter sealed place.");
        return false;
    }
    if (pi.haveItem(4031471)) {
        pi.playerMessage(5, "Sayram already has shield.");
        return false;
    }
    if (!pi.haveItem(4031475)) {
        pi.playerMessage(5, "To enter, you need a key to Forgotten Shrine.");
        return false;
    }
    if (pi.getEventManager("SkillTrials").getIv().invokeFunction("enter", "berserk", pi.getPlayer()) !== "") {
        pi.playerMessage(5, "Other character is on the quest currently. Please try again later.");
        return false;
    }

    pi.playPortalSound();
    return true;
}
