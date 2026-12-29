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

/**
 * @Author Lerk
 * Guild Quest: Rubian on the throne. The music changes with the first hit, Ergoth comes with the last.
 */

function hit() {
    if (rm.getReactor().getState() == 0) {
        rm.changeMusic("Bgm10/Eregos");
    }
}

function act() {
    rm.mapMessage(6, "As Rubian disappears, in comes Ergoth!");
    rm.spawnMonster(9300028, 344, 62);
    rm.spawnMonster(9300029, 145, 152);
    rm.spawnMonster(9300030, 420, 152);
    rm.spawnMonster(9300031, 183, 98);
    rm.spawnMonster(9300032, 492, 98);
    rm.getMap().getGuildBoss().start(rm.getMap().getMonsterById(9300028));
}
