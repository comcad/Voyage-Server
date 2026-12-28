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

/*@author Jvlaple
 *Reactor : LudiPQ Bonus Reactor - 2202004.js
 * Drops all the Bonus Items
 */

// A box of the bonus stage: item (0: mesos), how many, chance in a million
function act() {
    rm.dropFrom(Java.to([
        0, 30, 900000,
        0, 30, 800000,
        0, 30, 700000,
        2001000, 1, 200000,
        2000005, 1, 40000,
        1102002, 1, 8000,
        0, 20, 900000,
        0, 20, 800000,
        0, 20, 700000,
        2001001, 1, 200000,
        2020014, 1, 40000,
        1102003, 1, 8000,
        0, 25, 900000,
        0, 25, 800000,
        0, 25, 700000,
        2001002, 1, 200000,
        2020015, 1, 40000,
        1102004, 1, 8000,
        0, 15, 900000,
        0, 15, 800000,
        0, 15, 700000,
        2020009, 1, 200000,
        1102000, 1, 8000,
        1032011, 1, 8000,
        0, 35, 900000,
        0, 35, 800000,
        0, 35, 700000,
        2020010, 1, 200000,
        1102001, 1, 8000,
        1032012, 1, 8000,
        0, 50, 900000,
        0, 50, 800000,
        0, 50, 700000,
        1032013, 1, 8000
    ], "int[]"));
}
