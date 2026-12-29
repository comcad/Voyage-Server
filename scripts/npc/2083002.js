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

/* Crystal of Roots
 *
 * Cave of Life: hints, and the way out of every room
 * @author Ronan
 */

const YamlConfig = Java.type('config.YamlConfig');
const maze = "You have to discard to earn something.\r\nYou can drop what you wish to drop in the glittering tree hole.";
const cave = "The key made in the ice shines the cave.";
const words = {
    240050100: "Only those who have the crystal key can enter the maze room.\r\nOnly those left can open the door of maze room.\r\ncan get what you want from glittering tree hole.\r\nThe key made on the flame shines in the cave.",
    240050101: maze,
    240050102: maze,
    240050103: maze,
    240050104: maze,
    240050105: "When you find the key made on the flame, you'll see the end of the maze.",
    240050200: "Darkness is connected to darkness, and light to light.\r\nYour choice always makes results.",
    240050300: cave,
    240050310: cave
};

var map;

function start() {
    map = cm.getMapId();
    if (words[map]) {
        cm.sendSimple("Words are revealed on the surface of crystal tangled roots.\r\n#b#L0# read the words carefully.#l\r\n#L1# Would you like to give up and get out?#l");
    } else if (map == 240050500) {
        cm.sendSimple("The entrance of the cave is reflected on the crystal. It seems you can get there when touching it.\r\n#b#L0# touch the crystal#l");
    } else if (map == 240050400) {
        cm.sendYesNo("Do you want to go back to #m240050000#");
    } else {
        var question = "Do you want to give up squad and quit? ";
        if (YamlConfig.config.server.USE_ENABLE_DAILY_EXPEDITIONS) {
            question += Java.type('server.expeditions.ExpeditionBossLog').countAttempts(cm.getPlayer().getId(), "HORNTAIL") < 2
                ? " You can only enter twice a day. If you quit now, you can enter only once today." : "You can only enter twice a day. When you quit now, you can't enter again today.";
        }
        cm.sendYesNo(question);
    }
}

function action(mode, type, selection) {
    if (mode == 0 && !words[map] && map != 240050500) {
        cm.sendOk("Think again and talk to me.");
    } else if (mode == 1) {
        if (words[map]) {
            if (selection == 0) {
                cm.sendOk(words[map]);
            } else {
                cm.warp(240050500, 0);
            }
        } else if (map == 240050400) {
            cm.warp(240050000, 0);
        } else if (map == 240050500) {
            [4001087, 4001088, 4001089, 4001090, 4001091, 4001092, 4001093].forEach(key => cm.removeAll(key));
            cm.warp(240050000, 0);
        } else {
            cm.warp(240050400, 0);
        }
    }
    cm.dispose();
}
