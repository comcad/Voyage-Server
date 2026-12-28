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
@	Author : Moogra
@	NPC = Aqua Balloon
@	Map = Hidden-Street <Stage 6>
@	NPC MapId = 922010600
@	Function = LPQ - 6th Stage
*/

const stage = "Here, you'll see boxes with numbers written on them and, if you stand on top of the correct box and press the UP ARROW, you'll be transported to the next box. I'll give the leader of the party a clue on how to get past this stage #bonly twice#k, and it's the leader's duty to remember the clue and take the right step, one at a time.\r\nOnce you reach the top, you'll find the portal to the next stage. When everyone in your party has passed through the portal, the stage is complete. It will all depend on remembering the correct boxes. ";

function start() {
    var eim = cm.getEventInstance();

    if (eim == null || !cm.isEventLeader()) {
        cm.sendOk("Here's the information about the 6th stage. " + stage + "Good luck!!");
    } else if (!eim.getPlayers().stream().allMatch(player => player.getMapId() == cm.getMapId())) {
        cm.sendOk("I don't think all the members of your party are present. You'll need to bring everyone over from the previous stage to continue. Please find the members that are missing.");
    } else {
        var clues = Number(eim.getProperty("clues") || 0);
        eim.setProperty("clues", "" + (clues + 1));
        cm.sendOk("Hello! Welcome to the 6th stage. " + stage + (clues < 2
            ? "Here's the clue. Don't miss it!\r\n\r\n#bOne, 3, 3, 2, middle, 1, three, 3, 3, left, two, 3, 1, one, ?#k"
            : "I've already given the clue #btwice#k, and I can't help you any more from here on. Good luck!"));
    }
    cm.dispose();
}
