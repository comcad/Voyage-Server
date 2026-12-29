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
/*Konpei
 *
 *@author Ronan
 */

const ExpeditionBossLog = Java.type('server.expeditions.ExpeditionBossLog');
const comb = 4000138, flashlight = 4000141, room = 801040100;
var status = -1, tookLight = false;

function start() {
    if (cm.haveItem(flashlight)) {
        cm.removeAll(flashlight);
        cm.sendNext("Hey, hey! It's dangerous to carry around a flashlight like that! It's going to cause a fire! I'll take care of it. Can't be too careful around here...");
        tookLight = true;
        return;
    }
    ask();
}

function ask() {
    status = 0;
    if (!cm.haveItem(comb)) {
        say("So you've made it here. Not bad. You'll be taking on the boss now! I'm concerned as to whether you take on the mighty boss with your abilities ... don't get me wrong, our Boss couldn't handle her either. If you, by any chance, take down the boss and bring back her comb with you, then I'll take you to the next stage.");
    } else if (begun()) {
        say("I'm sorry, but the battle has already begun, and for your safety, I must ask that you remain outside for now.");
    } else {
        cm.sendYesNo("Hey hey! That item you have there...isn't that our boss's comb!? Holy cow! I knew it! As soon as I saw you, I knew you would be the one defiant enough to take on the Boss. Are you sure? He's not going to give up without a fight--the evil spirit within him will ensure that. Do you want to take on the Boss?");
    }
}

function begun() {
    return cm.getEventManager("ShowaBattle").getProperty("begun") == "true";
}

function say(text) {
    cm.sendOk(text);
    cm.dispose();
}

function action(mode, type, selection) {
    if (tookLight) {
        tookLight = false;
        if (mode < 0) {
            cm.dispose();
        } else {
            ask();
        }
        return;
    }
    if (mode < 0) {
        cm.dispose();
    } else if (mode == 0) {
        say("Really? Then let me know if you ever change your mind.");
    } else if (status == 0) {
        status = 1;
        cm.sendYesNo("Are you sure you're going to enter this room? Just remember, you can't stay here forever, and if you place our boss's comb on top of the treasure chest, the thugs will pounce on you, so be careful!");
    } else if (begun()) {
        say("I'm sorry, but the battle has already begun, and for your safety, I must ask that you remain outside for now.");
    } else if (cm.getWarpMap(room).getAllPlayers().size() >= 20) {
        say("A lot of brave fighters are currently inside battling the evil spirits who've possessed our leaders. The room can only hold 20 people at once. You'll have to wait your turn for now.");
    } else if (!ExpeditionBossLog.attemptBoss(cm.getPlayer().getId(), "SHOWA")) {
        say("Our enemies are outside! Let's wait here!");
    } else {
        cm.warp(room);
        cm.dispose();
    }
}
