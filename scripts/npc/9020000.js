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
 * @npc: Lakelis
 * @map: 103000000 - Kerning City
 * @func: Kerning PQ
 */

function start() {
    var em = cm.getEventManager("KerningPQ"), party = cm.getParty();

    if (party == null || !cm.isLeader()) {
        cm.sendOk("How about you and your party members collectively beating a quest? Here you'll find obstacles and problems where you won't be able to beat it without great teamwork. If you want to try it, please tell the #bleader of your party#k to talk to me.");
    } else {
        var here = party.getMembers().stream().filter(member => member.isOnline() && member.getMapId() == cm.getMapId()).toList();
        if (party.getMembers().size() != 4 || here.size() != 4) {
            cm.sendOk("Your party doesn't have four members. Come back when you have four members.");
        } else if (here.stream().anyMatch(member => member.getLevel() < 21 || member.getLevel() > 30)) {
            cm.sendOk("Someone in your party is not between levels 21 ~ 30. Please check again.");
        } else if (em == null || em.getEligibleParty(party).size() == 0) {
            cm.sendOk("I have reasons not to let your party in. Please try again later.");
        } else if (!em.startInstance(party, cm.getPlayer().getMap(), 1)) {
            cm.sendOk("Another party has entered to complete the quest. Please try again later.");
        }
    }
    cm.dispose();
}
