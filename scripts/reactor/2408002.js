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

/* 2408002.js: a room of the maze - the key dropped here comes out above the stump at the start of the maze
 * @author Jvlaple
 */

const Item = Java.type('client.inventory.Item');

function act() {
    var room = rm.getPlayer().getMapId() - 240050100, start = rm.getEventInstance().getMapInstance(240050100);
    var hole = start.getReactorByName("keyDrop" + room);

    hole.forceHitReactor(1);
    start.spawnItemDrop(hole, rm.getPlayer(), new Item(4001087 + room, 0, 1), hole.getPosition(), true, true);
}
