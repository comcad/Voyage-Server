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
    if (!pi.isQuestStarted(6110)) {
        pi.playerMessage(5, "You can't enter sealed place.");
        return false;
    }

    const refusals = {
        party: "You don't have a party. You can challenge with party.",
        leader: "Party leader consisting of two Warriors can decide to enter.",
        size: "You can't enter. Your party member's job is not Warrior or Your party doesn't consist of two members.",
        job: "You can't enter. Your party member's job is not Warrior or Your party doesn't consist of two members.",
        level: "There is a character among your party whose level is not eligible. You should be level 120 above. Please adjust level.",
        busy: "Other parties are challenging on quest clear now. Try again later."
    };
    const refusal = pi.getEventManager("SkillTrials").getIv().invokeFunction("enter", "rush", pi.getPlayer());
    if (refusal !== "") {
        pi.playerMessage(5, refusals[refusal]);
        return false;
    }

    pi.playPortalSound();
    return true;
}
