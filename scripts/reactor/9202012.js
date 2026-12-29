/* 
 * This file is part of the OdinMS Maple Story Server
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

/**
 * @Author Lerk
 * Guild Quest: a treasure box of the bonus map.
 */

function act() {
    // the item (0: mesos), how many, the chance in a million
    rm.dropFrom(
        0, 30, 900000,
        0, 30, 800000,
        0, 30, 700000,
        2000005, 1, 40000,
        0, 20, 900000,
        0, 20, 800000,
        0, 20, 700000,
        2001001, 1, 200000,
        2020014, 1, 40000,
        0, 25, 900000,
        0, 25, 800000,
        0, 25, 700000,
        2001002, 1, 200000,
        2020015, 1, 40000,
        0, 15, 900000,
        0, 15, 800000,
        0, 15, 700000,
        0, 35, 900000,
        0, 35, 800000,
        0, 35, 700000,
        0, 50, 900000,
        0, 50, 800000,
        0, 50, 700000,
        2100000, 1, 2000,
        2000002, 1, 200000,
        2000001, 1, 200000,
        2000006, 1, 200000,
        2000004, 1, 40000,
        2020013, 1, 40000,
        2040001, 1, 4000,
        2040004, 1, 4000,
        2040301, 1, 4000,
        2040401, 1, 4000,
        2040501, 1, 4000,
        2040504, 1, 4000,
        2040513, 1, 4000,
        2040516, 1, 4000,
        2040601, 1, 4000,
        2040701, 1, 4000,
        2040704, 1, 4000,
        2040707, 1, 4000,
        2040801, 1, 4000,
        2040804, 1, 4000,
        2040901, 1, 4000,
        2041001, 1, 4000,
        2041004, 1, 4000,
        2041007, 1, 4000,
        2041010, 1, 4000,
        2041013, 1, 4000,
        2041016, 1, 4000,
        2041019, 1, 4000,
        2041022, 1, 4000,
        2290009, 1, 600,
        2290031, 1, 700,
        2290033, 1, 3500,
        2290039, 1, 600,
        2290045, 1, 4000,
        2290060, 1, 2000,
        2290073, 1, 200,
        2290081, 1, 2000,
        2290087, 1, 1500,
        2290093, 1, 200
    );
}
