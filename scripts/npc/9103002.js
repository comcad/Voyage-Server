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
 *@Author Ronan
 * Rolly
 *	Ludibrium - Exit of the Maze (809050016)
 *	Gives Ludibrium Maze Party Quest reward
 */

/**
 * Rolly, exit of the Ludibrium Maze: a present for each member
 */

// item, how many, weight
var presents = [
    [2040001, 1, 300], [2040002, 1, 300], [2040401, 1, 300], [2040402, 1, 300],
    [2040504, 1, 300], [2040505, 1, 300], [2040601, 1, 300], [2040602, 1, 300],
    [2040901, 1, 300], [2040902, 1, 300], [2041017, 1, 200], [2041020, 1, 200],
    [2041004, 1, 300], [2041005, 1, 300], [2040008, 1, 300], [2040009, 1, 300],
    [2040404, 1, 300], [2040405, 1, 300], [2040510, 1, 300], [2040511, 1, 300],
    [2040604, 1, 300], [2040605, 1, 300], [2040904, 1, 300], [2040905, 1, 300],
    [2041026, 1, 300], [2041027, 1, 300], [2041028, 1, 300], [2041029, 1, 300],
    [2020006, 100, 2000], [2020007, 100, 3000], [2022019, 50, 5000], [2020008, 20, 5000],
    [2001001, 5, 5000], [2000006, 100, 5000], [2020009, 100, 5000], [2022000, 50, 5790],
    [2020010, 20, 5000], [2001002, 5, 5000], [2001000, 50, 5000], [2000004, 5, 5000],
    [2000005, 1, 5000], [2030008, 20, 5000], [2030009, 20, 5000], [2030010, 20, 5000],
    [1072263, 1, 1], [1032013, 1, 1000], [1302016, 1, 8], [1332030, 1, 1],
    [1442017, 1, 500], [1322025, 1, 500], [2040501, 1, 300], [1032043, 1, 1000]
];

function start() {
    cm.sendYesNo("Your party gave a stellar effort and gathered up at least 30 coupons. For that, I have a present for each and every one of you. After receiving the present, you will be sent back to Ludibrium. Now, would you like to receive the present right now?");
}

function action(mode, type, selection) {
    if (mode == 0) {
        cm.sendOk("If you wish to receive your rewards and return to Ludibrium, please let me know!");
    } else if (mode == 1) {
        if (!cm.canHold(1322025) || !cm.canHold(2040001)) {
            cm.sendOk("Please make sure your inventory has at least one spot available.");
        } else {
            var present = draw();
            cm.removeAll(4001106);
            cm.gainItem(present[0], present[1]);
            cm.warp(809050017, 0);
        }
    }
    cm.dispose();
}

function draw() {
    var left = Math.random() * presents.reduce((sum, present) => sum + present[2], 0);
    return presents.find(present => (left -= present[2]) < 0) || presents[0];
}
