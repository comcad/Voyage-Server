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
 * The gatekeeper's test at the gate of Sharenian: 4, 5 and then 6 of the 20 statues light up, to be struck in that order.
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
    } else {
        var next = then;
        pages = null;
        if (next) {
            next();
        } else {
            cm.dispose();
        }
    }
}

const intro = ["To the fearless ones that dare enter Sharenian, I'm the gateskeeper that protects this castle. I shall put you all through tests to see if you're worthy of entering the premise.",
    "These statues are all my other selves. I'll be teleporting from one statue to another. Follow my path closely, and remember the order."];

var eim;

function start() {
    eim = cm.getEventInstance();
    var lights = eim.getProperty("statues"), order = eim.getProperty("statueOrder"), struck = eim.getProperty("statueStruck");

    if (eim.getProperty("statuegateopen") != null) {
        tell("You have passed the test. Your guild is worthy of entering the castle.");
    } else if (!cm.isEventLeader()) {
        tell(intro.concat("The brave one that registered your Guild for the Guild Quest shall now talk to me."));
    } else if (lights == null) {
        tell(intro.concat(say(4)), () => show(4));
    } else if (order == null || order == "") {
        tell(say(lights), () => show(parseInt(lights)));
    } else if (struck == null || struck == "") {
        tell("Talk to me AFTER striking the statues.");
    } else if (struck == order) {
        passed(parseInt(lights));
    } else {
        eim.setProperty("statues", "4");
        eim.setProperty("statueOrder", "");
        eim.dropMessage(6, "You have failed the Gateskeeper Test.");
        tell("Incorrect. If you desire for another chance, then talk to me.");
    }
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else {
        told(mode);
    }
}

function say(lights) {
    return lights + " statues shall light up. Remember them, and strike them in order. Then, and only then, you shall talk to me.";
}

// The statues are named 1 to 20; each lights up once, one after another
function show(lights) {
    var statues = [], order = [];
    for (var i = 1; i <= 20; i++) {
        statues.push(i);
    }
    for (var i = 0; i < lights; i++) {
        order.push(statues.splice(Math.floor(Math.random() * statues.length), 1)[0]);
        eim.hitReactorLater(990000300, "" + order[i], 0, (i + 1) * 1000);
    }

    eim.setProperty("statues", "" + lights);
    eim.setProperty("statueOrder", order.join(","));
    eim.setProperty("statuesLitAt", "" + (Date.now() + lights * 1000));
    eim.setProperty("statueStruck", "");
    cm.dispose();
}

function passed(lights) {
    if (lights < 6) {
        eim.setProperty("statues", "" + (lights + 1));
        eim.setProperty("statueOrder", "");
        eim.dropMessage(6, "You have passed the " + (lights == 4 ? "1st" : "2nd") + " stage of the Gateskeeper Test.");
        tell("You must be the wise one. That was the correct answer! Next stage.");
        return;
    }

    eim.setProperty("statuegateopen", "yes");
    eim.dropMessage(6, "You have passed all stages of the Gateskeeper Test.");
    cm.getMap().getReactorByName("statuegate").forceHitReactor(1);
    eim.showClearEffect(cm.getMapId());
    tell("Brilliant! I will open the door to the next stage.");
}
