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
	NPC Name: 		Adonis
	Map(s): 		El Nath
	Description: 		Quest - Lost Spirits
	Quest ID: 		8255
*/

var status = -1;

function start(mode, type, selection) {
    if (mode < 1) {
        qm.dispose();
        return;
    }
    status++;
    if (status == 0) {
        qm.sendNext("I came from far away to face #rZakum#k.  It gains additional power from what I call #bZakum Diamonds#k.  They are the souls of those who fell in battle against it.");
    } else {
        qm.forceStartQuest();
        qm.sendOk("They were warriors and adventurers like you, so their souls must be released.  Talk to me again if you want to hear more.");
        qm.dispose();
    }
}
