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

//carta
function start() {
    const refusal = openCrack();
    if (refusal != null) {
        cm.sendOk(refusal);
    }
    cm.dispose();
}

function openCrack() {
    if (!cm.isQuestStarted(6301)) {
        return "Cracked Dimension? Where did you hear that?";
    }
    if (cm.getParty() != null && !cm.isLeader()) {
        return "Only party leader can apply to enter. Please get your representative to talk to me.";
    }
    if (cm.haveItem(4031472, 40)) {
        return "If you have 40 #b#t4031472##k, you need no more.";
    }
    if (!cm.haveItem(4000175)) {
        return "Without #b#t4000175##k, you can't enter Cracked Dimension.";
    }

    const refusals = {
        party: "You don't have a party. You can challenge with party.",
        job: "You can't enter if anyone in your party hasn't make 4th job advancement.",
        level: "There is a character among your party whose level is not eligible. You should be level 120 above. Please adjust level.",
        busy: "Other parties are challenging on quest clear now. Try again later."
    };
    const refusal = cm.getEventManager("SkillTrials").getIv().invokeFunction("enter", "crack", cm.getPlayer());
    if (refusal !== "") {
        return refusals[refusal];
    }

    cm.gainItem(4000175, -1);
    return null;
}
