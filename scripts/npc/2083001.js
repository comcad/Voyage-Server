/*
    This file is part of the HeavenMS MapleStory Server
    Copyleft (L) 2016 - 2019 RonanLana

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

/* Horned Tail's Schedule
 *
 * Cave Entrance (240050000): lets a party into the maze
 * Room of Maze (240050100): on to the Cave of Choice, with the red key
 * Cave of Light (240050300), Cave of Darkness (240050310): out, with six blue keys and all monsters gone
 * @author Ronan
 */

const red = 4001092, blue = 4001093;
const keys = [4001087, 4001088, 4001089, 4001090, 4001091, red, blue];
const purified = {240050300: "B1", 240050310: "B2"};

var step = null;

function say(text) {
    cm.sendOk(text);
    cm.dispose();
}

function menu(question, next) {
    step = (mode) => mode == 1 ? next() : cm.dispose();
    cm.sendSimple(question);
}

function start() {
    var map = cm.getMapId();
    if (map == 240050000) {
        if (cm.isPartyLeader()) {
            menu("Don't you dare to step up to the cave of life... Only those who find a hidden key will come to me. Do you want to challenge this reckless game?\r\n#b#L0# Yes, I do#l", enter);
        } else {
            say("Are you the leader for this group of the foolish?");
        }
    } else if (cm.getEventInstance() == null) {
        cm.dispose();
    } else if (!cm.isPartyLeader()) {
        say(map == 240050100 ? "Are you here on behalf of the foolish ones?" : "Are you the leader to this group of foolish?");
    } else if (map == 240050100) {
        if (cm.haveItem(red)) {
            menu("Do you want to use #r#t4001092##k and move to the cave of choice?\r\n#b#L0# Yes, I would like to move on.#l", leaveMaze);
        } else {
            say("Only those who have #t4001092# can enter the cave of choice.");
        }
    } else if (cm.getEventInstance().getProperty(purified[map]) == "1") {
        menu("Did you clear all monsters in this room?\r\n#b#L0# All cleared.#l", leaveCave);
    } else if (cm.haveItem(blue, 6)) {
        menu("Do you want to leave this place using six #b#t4001093##k?\r\n#b#L0# Use the blue key.#l", useBlueKeys);
    } else {
        say("Do you have six #b#t4001093##k?");
    }
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else {
        step(mode);
    }
}

function enter() {
    var em = cm.getEventManager("HorntailPQ");
    if (em == null) {
        say("You can't try it now. Come back later.");
    } else if (em.getEligibleParty(cm.getParty()).size() == 0) {
        say("Who do you think you are! You are too weak. Go back.");
    } else if (!em.startInstance(cm.getParty(), cm.getPlayer().getMap(), 1)) {
        say("Another party is already challenging it. They're just as fool as you are.");
    } else {
        keys.forEach(key => cm.removeAll(key));
        cm.dispose();
    }
}

function leaveMaze() {
    if ([1, 2, 3, 4, 5].some(room => cm.getEventInstance().getMapInstance(240050100 + room).countPlayers() > 0)) {
        say("Isn't  there someone in the maze yet?");
    } else if (!cm.haveItem(red)) {
        say("Check out if you have#t4001092#.");
    } else {
        cm.gainItem(red, -1);
        cm.dispose();
        cm.getMap().warpEveryone(240050200, 0);
    }
}

function useBlueKeys() {
    if (!cm.haveItem(blue, 6)) {
        say("Check out if you have #b#t4001093##k.");
        return;
    }
    cm.gainItem(blue, -6);
    cm.getEventInstance().setProperty(purified[cm.getMapId()], "1");
    [9300076, 9300077, 9300078, 9300079].forEach(mob => cm.getMap().setMobGen(mob, false));
    say("All devil spirits should be cleared to get out of here using the blue key. After eliminating all monsters, talk to me again.");
}

function leaveCave() {
    if (cm.getMap().countMonsters() > 0) {
        say("This room hasn't cleared yet.");
        return;
    }
    step = (mode) => {
        if (mode == 1) {
            cm.dispose();
            cm.getEventInstance().clearPQ();
        } else {
            say("Think again and talk to me.");
        }
    };
    cm.sendYesNo("Succeeded in purifying this room and collecting #b#t4001093##k. Do you want to move to Horntail's cave?");
}
