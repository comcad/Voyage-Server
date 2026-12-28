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
@	Author : Twdtwd
@       Author : Ronan
@
@	NPC = Violet Balloon
@	Map = Hidden-Street <Crack on the Wall>
@	NPC MapId = 922010900
@	Function = LPQ - Last Stage
@
@	Description: Used after the boss is killed to trigger the bonus stage.
*/

// Several pages in a row, then what follows them (nothing when the talk is ended early)
var pages, page, then;

function tell(lines, next) {
    pages = [].concat(lines);
    page = 0;
    then = next;
    turn();
}

function turn() {
    var last = page == pages.length - 1 && !then;
    if (last && page == 0) {
        cm.sendOk(pages[page]);
        cm.dispose();
    } else if (last) {
        cm.sendPrev(pages[page]);
    } else if (page > 0) {
        cm.sendNextPrev(pages[page]);
    } else {
        cm.sendNext(pages[page]);
    }
}

function told(mode) {
    page += mode == 1 ? 1 : -1;
    if (page < 0) {
        cm.dispose();
    } else if (page < pages.length) {
        turn();
    } else if (then) {
        var next = then;
        pages = null;
        next();
    } else {
        cm.dispose();
    }
}

const stage = 9;
const explained = "Here's the information about the 9th stage. Now is your chance to finally get your hands on the real culprit. Go to the right and you'll see a monster. Defeat it to find the monstrous #b#o9300012##k appearing out of nowhere. He will be very agitated by the presence of your party, so be careful.\r\nYour task is to defeat him, collect the #b#t4001023##k he has and bring it to me. If you succeed in taking the key from the monster, there is no way for the dimensional door to open again. I have faith in you. Good luck!";

var eim;

function start() {
    eim = cm.getEventInstance();

    if (eim == null) {
        cm.dispose();
    } else if (!cm.isEventLeader()) {
        tell(explained);
    } else if (eim.getProperty(stage + "stageclear") != null) {
        tell("Congratulations on completing the mission for this stage. Please use the portal you see up ahead and proceed to the next stage.");
    } else if (!eim.getPlayers().stream().allMatch(player => player.getMapId() == cm.getMapId())) {
        tell("I don't think all the members of your party are present. You'll need to bring everyone over from the previous stage to continue. Please find the members that are missing.");
    } else {
        check();
    }
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else {
        told(mode);
    }
}

function check() {
    if (!cm.haveItem(4001023, 1)) {
        tell("You've made it this far. Now is your chance to finally get your hands on the real culprit. Go to the right and you'll see a monster. Defeat it to find the monstrous #b#o9300012##k appearing out of nowhere. He will be very agitated by the presence of your party, so be careful.\r\nYour task is to defeat him, collect the #b#t4001023##k he has and bring it to me. If you succeed in taking the key from the monster, there is no way for the dimensional door to open again. I have faith in you. Good luck!");
        return;
    }

    cm.gainItem(4001023, -1);
    eim.setProperty(stage + "stageclear", "true");
    eim.showClearEffect(true);
    eim.giveEventPlayersStageReward(stage);
    eim.clearPQ();
    cm.dispose();
}
