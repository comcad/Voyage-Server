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
/* 	Author: Moogra
	NPC Name: 		?????????????
	Map(s): 		New Leaf City
	Description: 		Quest - Pet Evolution
*/

var status = -1;

function start(mode, type, selection) {
//nothing here?
}

function end(mode, type, selection) {
    status++;
    if (mode != 1) {
        if (type == 1 && mode == 0) {
            status -= 2;
        } else {
            qm.dispose();
            return;
        }
    }
    if (status == 0) {
        if (qm.getMeso() < 10000) {
            qm.sendOk("Hey! I need #b10,000 mesos#k to do your pet's evolution!");
            qm.dispose();
            return;
        }
        qm.sendNext("Great job on finding your evolution materials. I will now give you a robot.");
    } else if (status == 1) {
        if (qm.isQuestCompleted(4659)) {
            qm.dropMessage(1, "how did this get here?");
            qm.dispose();
        } else if (qm.canHold(5000048)) {
            // (which pet, from which level and into what: the pets' own data says)
            var i = qm.evolvingPet(4659);
            if (i == -1) {
                qm.getPlayer().message("Pet could not be evolved.");
                qm.dispose();
                return;
            }
            if (qm.getPlayer().getPet(i).getLevel() < qm.levelToEvolve(i)) {
                qm.sendOk("It looks like your pet is not grown enough to be evolved yet. Train it a bit more, util it reaches #blevel " + qm.levelToEvolve(i) + "#k.");
                qm.dispose();
                return;
            }
            var after = qm.evolutionOf(i);
            if (after == -1) {
                qm.sendOk("Something wrong. Try again.");
                qm.dispose();
                return;
            }

            qm.gainItem(5380000, -1);
            qm.gainMeso(-10000);
            qm.evolvePet(i, after);
            qm.completeQuest();
            
//            var petId = Pet.createPet(rand + 5000049, level, closeness, fullness);
//            if (petId == -1) return;
//            InventoryManipulator.addById(qm.getClient(), rand+5000049, 1, "", petId);
            qm.dispose();
        } else {
            qm.dropMessage(1, "Your inventory is full");
            qm.dispose();
        }
    }
}