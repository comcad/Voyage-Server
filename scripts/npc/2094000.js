/*
    This file is part of the HeavenMS MapleStory Server
    Copyleft (L) 2016 - 2019 RonanLana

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
 * @author: Ronan
 * @npc: Guon
 * @map: 251010404 - Over the Pirate Ship
 * @func: Pirate PQ
 */

function start() {
    var em = cm.getEventManager("PiratePQ"), party = cm.getParty();

    if (party == null || !cm.isLeader()) {
        cm.sendOk("I need your representative to talk to me.");
    } else {
        var here = party.getMembers().stream().filter(member => member.isOnline() && member.getMapId() == cm.getMapId()).toList();
        if (here.size() < 3) {
            cm.sendOk("The party you're in does not consist of more than 3 members, which is the minimum to participate in this quest. Please acquire more party members.");
        } else if (here.stream().anyMatch(member => member.getLevel() < 55 || member.getLevel() > 100)) {
            cm.sendOk("Either you or a member of your party is NOT between Level 55 and 100. Please set your party so all members are within that range.");
        } else if (em == null || em.getEligibleParty(party).size() == 0) {
            cm.sendOk("Unable to let you in for unknown reasons. Please try again in a bit.");
        } else if (!em.startInstance(party, cm.getPlayer().getMap(), 1)) {
            cm.sendOk("An another party has already entered the premise, trying to clear the quest. Please try again later.");
        }
    }
    cm.dispose();
}
