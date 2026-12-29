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
 * The Guild Quest's bulletin boards.
 */

function start() {
    if (cm.getMapId() == 990000000) {
        cm.sendOk("#r<Warning>#k Danger! A force of evil is running through the Sharenian Castle!\r\n1. There's a force of evil currently running through the Sharenian Castle, so don't get too close, or risk death.\r\n2. Use the Returning Rock if you want to end the journey early!");
    } else {
        cm.sendOk("<Notice> \r\nAre you the Guild that possesses an ample amount of courage and trust? Then take on the Guild Quest and challenge yourselves!\r\n\r\n#bTo Participate :#k\r\n1. The Guild must consist of at least 6 people!\r\n2. The leaders of the Guild should be the Master and the Jr. Master of the Guild!\r\n3. The Guild Quest may end early if the guildmembers participating reaches below 6, or if the leader decides to end it early!");
    }
    cm.dispose();
}
