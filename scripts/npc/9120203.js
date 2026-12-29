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

const flashlight = 4000141, elixir = 2000004;
var status = -1;

function start() {
    cm.sendNext("Oh wow, you did it! You know, that man sure stood firm. Hopefully this'll lead to some much-needed peace here, but I keep fearing for the worst. In any case, I'm just glad he's gone now.");
}

function action(mode, type, selection) {
    if (mode < 0) {
        cm.dispose();
        return;
    }
    status++;
    if (status == 0 && !cm.haveItem(flashlight)) {
        status = 2;
    }

    if (status == 0) {
        cm.sendNext("That's right! The flashlight that the boss drops will be taken care of by me for future purposes. Now that we know who that really is, I feel like the peaceful days may be on its way. I have to admit, finding out the monster is indeed him... that caught me off guard.");
    } else if (status == 1) {
        if (cm.canHold(elixir, 100)) {
            cm.removeAll(flashlight);
            cm.gainItem(elixir, 100);
            cm.sendNext("CHEERS!");
        } else {
            cm.sendNext("Check your item inventory and see if it is full or not.");
        }
    } else if (status == 2) {
        cm.sendYesNo("Do you want to return to Showa Town?");
    } else {
        if (mode > 0) {
            cm.warp(801000000);
        } else {
            cm.sendOk("That toughness of yours! That was awesome!! Well, if you need to return to Showa Town, let me know.");
        }
        cm.dispose();
    }
}
