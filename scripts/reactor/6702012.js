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
 * A box in Amos' Vault (Amorian Challenge)
 */

// item (0: mesos), how many, chance in a million
function act() {
    rm.dropFrom(Java.to([
        0, 30, 900000,
        0, 30, 800000,
        0, 20, 900000,
        0, 20, 800000,
        0, 20, 700000,
        0, 25, 900000,
        0, 25, 800000,
        0, 25, 700000,
        0, 15, 900000,
        0, 15, 800000,
        0, 15, 700000,
        0, 35, 800000,
        0, 35, 700000,
        0, 50, 900000,
        0, 50, 800000,
        0, 50, 700000,
        2022182, 1, 50000,
        2022179, 1, 50000,
        2022180, 1, 50000,
        2022015, 1, 40000,
        2040804, 1, 400,
        2022181, 1, 37500,
        2000005, 1, 80000,
        1032043, 1, 90000,
        1032044, 1, 90000,
        1032045, 1, 90000,
        2000004, 1, 80000,
        2020010, 1, 78000,
        2020013, 1, 24500,
        2040005, 1, 300,
        4021007, 1, 70000,
        4020007, 1, 66000,
        2041035, 1, 300,
        2041037, 1, 300,
        2041039, 1, 300,
        2041041, 1, 300,
        4020008, 1, 90000,
        4011006, 1, 50000,
        1102099, 1, 500,
        1102100, 1, 500,
        3010011, 1, 500
    ], "int[]"));
}
