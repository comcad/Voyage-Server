/*
	This file is part of the OdinMS Maple Story Server
    Copyright (C) 2008 Patrick Huy <patrick.huy@frz.cc> 
                       Matthias Butz <matze@odinms.de>
                       Jan Christian Meyer <vimes@odinms.de>

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License version 3
    as published by the Free Software Foundation. You may not use, modify
    or distribute this program under any other version of the
    GNU Affero General Public License.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.

    You should have received a copy of the GNU Affero General Public License
    along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

/* Encrypted Slate of the Squad
 *
 * Cave Entrance (240050000): the short way for a party whose leader has the Certificate of the Dragon Squad
 * @author Jvlaple <eat268@hotmail.com>
 */

function start() {
    if (!cm.isPartyLeader()) {
        cm.sendOk("Please proceed through the Party Leader.");
        cm.dispose();
    } else if (!cm.haveItem(4001086)) {
        cm.sendOk("You can't read the words on the slate. You have no idea where to use it.");
        cm.dispose();
    } else {
        cm.sendYesNo("The letters on the slate glitter and the backdoor opens. Do you want to go to the secret path?");
    }
}

function action(mode, type, selection) {
    if (mode == 0) {
        cm.sendOk("If you want to move, talk to me again.");
    } else if (mode == 1) {
        cm.warpParty(240050400);
    }
    cm.dispose();
}
