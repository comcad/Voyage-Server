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
*	Author : Raz
*	Author : Ronan
*
*	NPC = 9103001 - Rolly
*	Map =  Ludibrium - <Ludibrium>
*	NPC MapId = 220000000
*	Function = Start LMPQ
*
*/

/**
 * Rolly, Ludibrium: the way into the Ludibrium Maze
 */

function start() {
    cm.sendSimple("This is the entrance to the Ludibrium Maze. Enjoy!\r\n#b#L0# Enter the Ludibrium Maze.#l\r\n#L1# What is the Ludibrium Maze?#l#k");
}

function action(mode, type, selection) {
    if (mode == 1 && selection == 0) {
        var refusal = enter();
        if (refusal != null) {
            cm.sendOk(refusal);
        }
    } else if (mode == 1 && selection == 1) {
        cm.sendOk("This maze is available to all parties of 3 or more members, and all participants must be between Level 51~70.  You will be given 15 minutes to escape the maze.  At the center of the room, there will be a Warp Portal set up to transport you to a different room.  These portals will transport you to other rooms where you'll (hopefully) find the exit.  Pietri will be waiting at the exit, so all you need to do is talk to him, and he'll let you out.  Break all the boxes located in the room, and a monster inside the box will drop a coupon.  After escaping the maze, you will be awarded with EXP based on the coupons collected.  Additionally, if the leader possesses at least 30 coupons, then a special gift will be presented to the party.  If you cannot escape the maze within the allotted 15 minutes, you will receive 0 EXP for your time in the maze.  If you decide to log off while you're in the maze, you will be automatically kicked out of the maze.  Even if the members of the party leave in the middle of the quest, the remaining members will be able to continue on with the quest.  If you are in critical condition and unable to hunt down the monsters, you may avoid them to save yourself.  Your fighting spirit and wits will be tested!  Good luck!");
    }
    cm.dispose();
}

// Takes the party in; what Rolly says when it can't go
function enter() {
    var em = cm.getEventManager("LudiMazePQ"), party = cm.getParty();

    if (party == null || !cm.isLeader()) {
        return "Try taking on the Maze Quest with your party. If you DO decide to tackle it, please have your Party Leader notify me!...";
    }
    var members = party.getMembers();
    if (members.size() < 3) {
        return "Your party needs to consist of at least 3 members in order to tackle this maze.";
    }
    if (members.stream().anyMatch(member => member.getLevel() < 51 || member.getLevel() > 70)) {
        return "One of the members of your party is not the required Level of 51 ~ 70. Please organize your party to match the required level.";
    }
    var here = cm.getPlayer().getPartyMembersOnSameMap();
    if (here.size() != members.size()) {
        return "I don't think all your party members are here right now. Please let me know when everyone is ready.";
    }
    if (here.stream().anyMatch(member => member.haveItem(4001106))) {
        return "Someone in your party seems to be carrying a coupon. You may not enter the maze with a coupon.";
    }
    if (em == null || em.getEligibleParty(party).size() == 0) {
        return "I cannot let you in for an unknown reason. Please try again in a bit.";
    }
    if (!em.startInstance(party, cm.getPlayer().getMap(), 1)) {
        return "A different party is currently exploring the maze. Please try again later!";
    }
    return null;
}
