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

/* @author: Ronan
 * 
 * Arturo
	Abandoned Tower <Determine to Adventure> (922011100)
	Gives LudiPQ Reward.
 */

function start() {
    status = -1;
    action(1, 0, 0);
}

function action(mode, type, selection) {
    if (mode < 0) {
        cm.dispose();
    } else {
        if (mode == 1) {
            status++;
        } else {
            status--;
        }
        if (status == 0 && mode == 1) {
            cm.sendNext("Incredible! You cleared all the stages and now you're here, enjoying your victory. Wow! My sincere congratulations to each and every one of you for a job well done. Here's a small prize for you. Before you accept it, please make sure your use and equip. inventories have an empty slot available.");
        } else if (status == 1) {
            var eim = cm.getEventInstance();

            // Broken Glasses for every 35 clears
            const PartyQuestRecord = Java.type('client.PartyQuestRecord');
            var glasses = PartyQuestRecord.getRewardsDue(cm.getPlayer(), 1202, 35) > 0;

            if ((glasses && !cm.canHold(1022073, 2)) || !eim.giveEventReward(cm.getPlayer())) {     // (a free slot for the prize too)
                cm.sendNext("It seems you don't have a free slot in either your #rEquip#k, #rUse#k or #rEtc#k inventories. Please make some room and try again.");
            } else {
                if (glasses) {
                    cm.gainItem(1022073, 1);
                    PartyQuestRecord.rewardPaid(cm.getPlayer(), 1202);
                }
                cm.warp(221024500);
            }

            cm.dispose();
        }
    }
}