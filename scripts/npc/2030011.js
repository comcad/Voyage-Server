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

/* Ali
 * Exit Map of the Unknown Dead Mine (280090000)
*/

function start() {
    var goodbye = " Before that!! Please be aware that the various, special items you have acquired here will not be carried out of here. I'll be taking away those items from your item inventory, so remember that. See ya!";
    cm.sendNext((cm.getQuestProgress(100200, 7000) == "end" ? "Great job clearing level 1! Alright ... I'll send you off to where #b#p2030008##k is." : "Must have quit midway through. Alright, I'll send you off right now.") + goodbye);
}

function action(mode, type, selection) {
    if (mode == 1) {
        [4001015, 4001016, 4001018].forEach(item => cm.removeAll(item));
        cm.warp(211042300, 0);
    }
    cm.dispose();
}
