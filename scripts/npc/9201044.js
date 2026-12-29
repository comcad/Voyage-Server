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
 * Amos the Strong, 1st to 3rd stage of the Amorian Challenge (670010200, 670010300 to 302, 670010400)
 * Three gates one of which opens, ropes that carry so many each, and five of nine switches
 * @author Ronan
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
        next();
    } else {
        cm.dispose();
    }
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else {
        told(mode);
    }
}

const ropes = "See those ropes with the same symbols under them? Good. Pick two of the right ropes and you can move on to the next area. If you pick the wrong one...well, just have your weapon ready. Remember, you all have to pick one rope! Picking two isn't recommended. For you to make your way up there, you'll see portals at the bottom of each of these flowers. Use them wisely, and you will be able to easily move your way up there. Good luck!";
const help = {
    670010300: "Oh, don't worry about the mirror, he has a bunch. This one is a little trickier. It's the 2nd stage. " + ropes,
    670010301: "Oh, don't worry about the mirror, he has a bunch. Time sure flies here, because the sun is setting as we speak. Now this one is a little trickier. It's the 2nd stage. " + ropes,
    670010302: "Oh, don't worry about the mirror, he has a bunch. Hmmm, look at this, it's already dark outside. Okay, now this one is a little trickier. It's the 2nd stage. " + ropes,
    670010400: "Bet you'll never forget the time again! HA! Ok, enough jokes. Welcome to the 3rd stage. As you can see, there are a few switches with different letters and numbers on them. The portal is only going to open when you have the right combination of 5. Shouldn't take more than a few tries for you geniuses. Hop to it!"
};
const leaderOnly = "Hey, I need the leader of your party to talk to me, no one else.";
const notYet = "Please clear the mission first, and THEN talk to me.";
const failed = "You have failed at solving this. Consequently, a number of intimidating monsters have been summoned.";

var eim, map;

function start() {
    eim = cm.getEventInstance();
    map = cm.getMap();

    if (eim == null) {
        cm.dispose();
    } else if (cm.getMapId() == 670010200) {
        gates();
    } else if (cm.getMapId() == 670010400) {
        switches();
    } else {
        scales();
    }
}

// How many of the party stand in the map's area with this index
function standing(area) {
    return eim.getPlayers().stream().filter(chr => chr.getMapId() == map.getId() && map.getArea(area).contains(chr.getPosition())).count();
}

function clear(stage) {
    eim.setProperty(stage + "stageclear", "true");
    eim.showClearEffect(true, map.getId());
    eim.linkToNextStage(stage, "apq", map.getId());  // the EXP, and the portal to the next map
}

// 1st stage: down through one of three gates, another one each time you ask
function gates() {
    if (eim.getProperty("1stageclear") != null) {
        tell("Great job completing the first stage. I'll now take you to the second stage.", function () {
            var hour = new Date().getHours();   // (night until 8, day until 16, then dusk)
            cm.warp(hour < 8 ? 670010302 : hour < 16 ? 670010300 : 670010301, "st00");
            cm.dispose();
        });
    } else if (eim.getProperty("gates") != null) {
        tell("Now now, you may want to think it over again. See which portal will open...", function () {
            var open = Math.floor(Math.random() * 3);
            for (var gate = 0; gate < 3; gate++) {
                cm.environmentChange("gate" + gate, 2);
                map.getPortal("go0" + gate).setScriptName(gate == open ? "apqDown" : null);
            }
            cm.dispose();
        });
    } else if (cm.isEventLeader()) {
        tell(["Well, for the first part, I'd like you to meet a friend mine below, The Glimmer Man. He'll tell you more about how to move on!",
            "In order for you to descend, you'll need to select one of 3 portals that are featured here. One important note: you'll really have to think and carefully choose the portal you'll want to use. Good luck."], function () {
            eim.setProperty("gates", "true");
            cm.dispose();
        });
    } else {
        tell(leaderOnly);
    }
}

// The stage's first talk: he explains, and once he has told the leader the guessing starts
function explain(stage) {
    if (cm.isEventLeader() && eim.getProperty((stage - 1) + "stageclear") == null) {
        tell(notYet);
    } else {
        if (cm.isEventLeader()) {
            eim.setProperty("guess" + stage, "true");
        }
        tell(help[cm.getMapId()]);
    }
}

// 2nd stage: five people on three ropes, so many on each. The answer stays the same through all tries.
function scales() {
    if (eim.getProperty("2stageclear") != null) {
        tell("I don't think there's anything else to do here in this place. Please progress to the next stage.");
        return;
    }
    if (!eim.getProperty("guess2")) {
        explain(2);
        return;
    }

    if (eim.getProperty("ropes") == null) {
        var a = Math.floor(Math.random() * 6), b = Math.floor(Math.random() * (6 - a));
        eim.setProperty("ropes", shuffled([a, b, 5 - a - b]).join(","));
    }

    var hang = [standing(0), standing(1), standing(2)], ropes = eim.getProperty("ropes").split(",");
    if (hang[0] + hang[1] + hang[2] != 5) {
        tell("You'll need to have 5 people hanging on the ropes.");
        return;
    }

    var same = hang.filter((people, rope) => people == ropes[rope]).length;
    if (same == 3) {
        if (cm.isEventLeader()) {
            tell("That's the right answer. Here's the portal to the next stage. Good luck!", function () {
                if (eim.getProperty("2stageclear") == null) {
                    clear(2);
                }
                cm.dispose();
            });
        } else {
            tell(leaderOnly);
        }
        return;
    }

    var tries = eim.getIntProperty("tries") + 1;
    eim.setIntProperty("tries", tries);
    eim.showWrongEffect(map.getId());

    if (tries >= 7) {
        eim.setIntProperty("tries", 0);
        eim.setProperty("guess2", "");
        for (var i = 0; i < 20; i++) {
            [9400525, 9400528, 9400529].forEach(mob => cm.getMap().spawnMonsterOnGroundBelow(mob, -709, -1042));
        }
        eim.dropMessage(6, failed);
        cm.dispose();
    } else {
        tell("This is your attempt number " + tries + ".\r\n" + (same == 0 ? "All the steps weigh different." : "All " + same + " steps weigh the same.")
            + (tries == 6 ? "\r\nYou have one attempt remaining, so please be careful." : ""));
    }
}

// 3rd stage: one person each on the right five of nine switches. A wrong guess calls as many slimes as were right.
function switches() {
    if (eim.getProperty("3stageclear") != null) {
        tell("I don't think there's anything else to do here. Please progress to the next stage.");
        return;
    }
    if (eim.getProperty("guess3") == null) {
        explain(3);
        return;
    }

    if (eim.getProperty("switches") == null) {
        eim.setProperty("switches", shuffled([1, 1, 1, 1, 1, 0, 0, 0, 0]).join(","));
    }

    var on = [], people = 0;
    for (var i = 0; i < 9; i++) {
        on.push(standing(i));
        people += on[i];
        if (on[i] > 1) {
            tell("Can't have more than two people on it!!");
            return;
        }
    }

    if (!cm.isEventLeader()) {
        tell(leaderOnly);
    } else if (people != 5) {
        tell("It looks like you haven't found the 5 switches just yet. Please think of a different combination of the switches. And please make sure to remember that only 5 can be on top of the switches, standing firm at the center of them, in order to be counted as the right answer. Keep going!");
    } else {
        var answer = eim.getProperty("switches").split(","), right = on.filter((one, i) => one == 1 && answer[i] == 1).length;
        if (right == 5) {
            tell("That's the right answer. Here's the portal to the next stage. Good luck!", function () {
                if (eim.getProperty("3stageclear") == null) {
                    clear(3);
                }
                cm.dispose();
            });
        } else {
            wrong(right);
            cm.dispose();
        }
    }
}

const slimes = [
    [[1715, -45]],
    [[1571, -50], [1889, -37]],
    [[1523, -34], [1664, -20], [1834, 7]],
    [[1523, -34], [1664, -20], [1834, 7], [1993, 3]]
];
const boars = [[1120, 192], [1301, 215], [1290, 126], [1413, 239], [1467, 100], [1558, 256], [1726, 225]];

function wrong(right) {
    var slime = 9400519 + Math.floor(Math.random() * 4);
    slimes[right - 1].forEach(at => cm.getMap().spawnMonsterOnGroundBelow(slime, at[0], at[1]));
    boars.forEach(at => cm.getMap().spawnMonsterOnGroundBelow(9400534, at[0], at[1]));
    eim.showWrongEffect(map.getId());
    eim.dropMessage(6, failed);
}

function shuffled(list) {
    for (var i = list.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)), one = list[i];
        list[i] = list[j];
        list[j] = one;
    }
    return list;
}
