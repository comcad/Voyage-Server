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
 * Amos the Strong, 4th to 6th stage of the Amorian Challenge (670010500 to 700) and its room for couples (670010750)
 * Fifty pieces, a run, the Geist Balrog, and what a party of three married couples gets on top
 * @author Ronan
 */

// Several pages in a row, then what follows them (nothing when the talk is ended early)
var pages, page, then;
// What follows a question: yes (true) or no (false), or the line picked in a menu
var answer;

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

function ask(question, next) {
    answer = next;
    cm.sendYesNo(question);
}

function menu(lines, next) {
    answer = next;
    cm.sendSimple(lines);
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else if (answer) {
        var next = answer;
        answer = null;
        if (type == 4 && mode == 0) {   // (a menu closed)
            cm.dispose();
        } else {
            next(type == 4 ? selection : mode == 1);
        }
    } else {
        told(mode);
    }
}

const PIECE = 4031597, FANG = 4031594;
const leaderOnly = "Hey, I need the leader of your party to talk to me, no one else.";
const notYet = "Please clear the mission first, and THEN talk to me.";
const waiting = "I'm sorry, but it seems like not all of your party members are present at the moment. Please wait.";
const run = "Well, Next step will be fun to watch - for me, that is. The object of this is to merely get to the other side. There's a truckload of obstacles in your way, from doors to pits to a few other nasty surprises. Run as fast as you can to the other side, if not, then you'll be mercilessly attacked by a gigantic monster. I'll be waiting!";

var eim, map;

function start() {
    eim = cm.getEventInstance();
    map = cm.getMap();

    if (eim == null) {
        cm.dispose();
    } else if (cm.getMapId() == 670010500) {
        pieces();
    } else if (cm.getMapId() == 670010600) {
        gathering();
    } else if (cm.getMapId() == 670010700) {
        balrog();
    } else if (cm.getMapId() == 670010750) {
        couples();
    } else {
        cm.dispose();
    }
}

// Those of the party who stand in the map's area with this index
function standing(area) {
    return eim.getPlayers().stream().filter(chr => chr.getMapId() == map.getId() && map.getArea(area).contains(chr.getPosition())).toList();
}

function count(people, gender) {
    return people.stream().filter(chr => chr.getGender() == gender).count();
}

function clear(stage) {
    eim.setProperty(stage + "stageclear", "true");
    eim.showClearEffect(map.getId());
    eim.giveEventPlayersStageReward(stage);
}

function everyoneTo(mapId, portal) {
    eim.getPlayers().forEach(chr => chr.changeMap(mapId, portal));
}

// 4th stage: fifty Cupid Code Pieces, and everyone is off to the next at once
function pieces() {
    if (eim.getProperty("4stageclear") != null) {
        tell(run, function () {
            everyoneTo(670010600, "st00");
            cm.dispose();
        });
        return;
    }

    if (eim.getProperty("asked4") == null) {
        if (cm.isEventLeader() && eim.getProperty("3stageclear") == null) {
            tell(notYet);
            return;
        }
        if (cm.isEventLeader()) {
            eim.setProperty("asked4", "true");
        }
        tell("Ok, this next part is sure to get your adrenaline pumping again... The exit door has three bolts on it. You will need 50 Cupid Code Fragments to unlock the door. There are three different kinds of monsters in this area. Wipe all kinds of a monster, and you should find a Cupid Code Fragment. Simple, right? Just one thing to keep in mind - the clock is ticking. Hop to it!");
    } else if (!cm.isEventLeader()) {
        tell(leaderOnly);
    } else if (!cm.haveItem(PIECE, 50)) {
        tell("Remember, you'll need 50 Cupid Code Fragments to unlock the door. Less than that won't cut it!");
    } else {
        cm.gainItem(PIECE, -50);
        clear(4);
        tell(["Inner strength emerges under stressful circumstances. You have proved your skill here. I'll see you in the next area!", run], function () {
            everyoneTo(670010600, "st00");
            eim.dropMessage(6, "Run to your RIGHT! Save yourself! RUN!!! RUN!!! RUN!!!");
            cm.dispose();
        });
    }
}

// 5th stage: all six at the far end. Three men and three women have the couples' room before them.
function gathering() {
    if (eim.getProperty("5stageclear") != null) {
        tell("Now I'll lead you to the path that'll take you to the very last stage. Keep...", function () {
            cm.removeAll(PIECE);
            cm.warp(670010700, "st00");
            cm.dispose();
        });
    } else if (!cm.isEventLeader()) {
        tell("Magnificent speed! Sorry but... I need your party boss, please wait!");
    } else if (eim.getProperty("asked5") == null) {
        eim.setProperty("asked5", "true");
        tell("Magnificent speed! I almost got tired just watching you sprint through. Well, the end is near my friends...move on to the final area!");
    } else if (standing(0).size() != 6) {
        tell(waiting);
    } else {
        tell("Good Job! Your party members are here.", function () {
            if (eim.getProperty("5stageclear") == null) {
                if (count(standing(1), 0) == 3 && count(standing(1), 1) == 3) {
                    eim.setProperty("couples", "true");
                }
                clear(5);
            }
            cm.dispose();
        });
    }
}

// 6th stage: down to the Geist Balrog together, and back with its fang
function balrog() {
    if (eim.getProperty("6stageclear") != null) {
        if (eim.getProperty("couples") != null) {
            tell("I'll take you to my treasure chamber for couples.", function () {
                cm.warp(670010750, "st00");
                cm.dispose();
            });
        } else if (cm.isEventLeader()) {
            tell("I'll take you to my treasure chamber.", vault);
        } else {
            tell(leaderOnly);
        }
    } else if (eim.getProperty("asked6") != null) {
        if (!cm.isEventLeader()) {
            tell(leaderOnly);
        } else if (!cm.haveItem(FANG)) {
            tell("You must earn the right to enter my vault by proving your skill in battle!");
        } else {
            cm.gainItem(FANG, -1);
            tell("That fang can only come from one monster...Amazing! I have witnessed your superior tactics, wondrous speed and unbridled power. I am proud to know you all! If you wish, you may enter my vault and select your prizes!");
            clear(6);
            eim.setEventCleared();
        }
    } else if (standing(0).size() != 6) {
        tell(waiting);
    } else {
        const help = "I must commend your strength, you have reached the final stage! Now, remember that Balrog I fought? Well, something weird happened afterwards. He transformed into something cunning and ferocious... a tough nut to crack. I had a lot of trouble luring him here! It's going to take effort and skill to bring him down. You must bring me his Geist Fang to complete the Amorian Challenge. When you're ready, head below. Good luck!";
        if (!cm.isEventLeader()) {
            tell(help);
            return;
        }
        tell(help, function () {
            ask("Alright, now are you ready to make your way down to see Balrog?", function (yes) {
                if (!yes) {
                    tell("HA! Your stamina shall grow in time, my friend. Well, come back when you're ready to train!");
                    return;
                }
                tell("You've earned it! Go on in!", function () {
                    if (eim.getProperty("asked6") == null) {
                        eim.setProperty("asked6", "true");
                        everyoneTo(670010700, "st01");
                        cm.getMap().spawnMonsterOnGroundBelow(9400536, 933, 432);
                    }
                    cm.dispose();
                });
            });
        });
    }
}

// The last minute, for all who are still there
function vault() {
    eim.getPlayers().forEach(chr => {
        for (var item = 4031592; item <= 4031597; item++) {
            chr.getAbstractPlayerInteraction().removeAll(item);
        }
    });
    eim.restartEventTimer(60 * 1000);
    eim.warpEventTeam(670010800);
    cm.dispose();
}

// The room for couples: when all are married to one another the men pick a hunting ground each and their wives follow
function couples() {
    if (eim.getProperty("hunted") != null) {
        menu("Hello there. So what would you like to do? \r\n#b#L0#Hey! I brought the item. What are you going to give me?#l\r\n#L1# I'd like to enter the room of presents with my party. Take us!#l#k", function (choice) {
            if (choice == 0) {
                prize();
            } else if (cm.isEventLeader()) {
                tell("I'll take you to my treasure chamber.", vault);
            } else {
                tell(leaderOnly);
            }
        });
    } else if (eim.getProperty("allMarried") == null) {
        if (!cm.isEventLeader()) {
            tell(leaderOnly);
        } else if (coupleCount() == 3) {
            eim.setProperty("allMarried", "yes");
            tell("Hey there. Are you the leader of your party? It looks like all members of your party are married couples. In that case, welcome! This is a hunting map specifically designed and available only to the married couples! Okay, please follow this instruction. I need the men entering the room first, followed by the ladies.");
        } else {
            eim.setProperty("allMarried", "no");
            tell("Are you the leader of your party? Well, looking at your party members, it does not look like every single couple in your party is married. Unfortunately, this map is available only to the married couples.");
        }
    } else if (eim.getProperty("allMarried") == "yes") {
        if (standing(2).size() == 6) {
            hunt();
        } else if (cm.isEventLeader()) {
            menu("Is there anything you want to say to me? \r\n#b#L0#Our party members are on the way to here. Please wait for us!#l\r\n#L1#We've lost some of the members on the way here... What should we do?!#l#k", function (choice) {
                if (choice == 0) {
                    tell("OK, I will wait for your party members.");
                } else {
                    tell("Oh... sorry to tell you that your party won't be seeing the couple zone. I'll send you to my vault now!", vault);
                }
            });
        } else {
            tell(leaderOnly);
        }
    } else if (cm.isEventLeader()) {
        menu("Hello there. So what would you like to do? \r\n#b#L0#There are some members of the party on the way. Please wait for us.#l\r\n#L1# I'd like to enter the room of presents just with my party memebers here. Take us now!#l#k", function (choice) {
            if (choice == 0) {
                tell("Ok. Let's wait.");
            } else {
                tell("I'll take you to my treasure chamber.", vault);
            }
        });
    } else {
        tell(leaderOnly);
    }
}

function coupleCount() {
    return eim.getPlayers().stream().filter(chr => chr.getGender() == 0 && chr.getPartnerId() > 0 && eim.getPlayerById(chr.getPartnerId()) != null).count();
}

function hunt() {
    var me = cm.getPlayer(), up = standing(0), room = 0;

    if (me.getGender() == 0 && count(up, 1) == 3) {
        for (room = 1; room < 3 && eim.getProperty("room" + room) != null; room++) {
        }
        eim.setProperty("room" + room, "" + me.getId());
    } else if (me.getGender() == 1 && count(up, 0) == 0) {
        for (room = 3; room > 0 && eim.getProperty("room" + room) != "" + me.getPartnerId(); room--) {
        }
    }

    if (room == 0) {
        cm.dispose();
        return;
    }
    tell("Are you ready? Then select a room and start hunting!", function () {
        cm.warp(670010750, "st0" + room);
        cm.dispose();
    });
}

// EXP for the pieces brought. The first to come has a small chance of a cape with all 35, and then their mate has too.
function prize() {
    var me = cm.getPlayer(), first = eim.getIntProperty("first"), brought = me.getItemQuantity(PIECE, false);

    if (first == 0) {
        if (brought < 1) {
            tell("I'm sorry, but unfortunately, you don't seem to have the item I am looking for.");
        } else {
            eim.setIntProperty("first", me.getId());
            eim.setIntProperty("firstMate", me.getPartnerId());
            tell("Congratulations! You are the first! You've earned a chance to earn a special gift from me. Now... Let's see how many Cupid Code Pieces you brought.");
        }
        return;
    }

    if (first == me.getId() && brought == 35) {
        eim.setProperty("all35", "yes");
        tell("You brought me all 35 Cupid Code Pieces! You are definately eligible for a chance to get a special gift from me other than EXP. Let's see if your luck is on today.", capeOrExp);
    } else if (eim.getIntProperty("firstMate") == me.getId() && eim.getProperty("all35") != null) {
        capeOrExp();
    } else {
        exp();
    }
}

function capeOrExp() {
    if (Math.floor(Math.random() * 51) != 0) {
        exp();
        return;
    }

    var cape = (cm.getPlayer().getGender() == 0 ? 1102101 : 1102104) + Math.floor(Math.random() * 3);
    if (cm.haveItem(cape)) {
        tell("Sorry, but I think you got the specailcape already!. Why don't you try again?");
    } else if (!cm.haveItem(PIECE, 35) || !cm.canHold(cape)) {
        tell("I'm sorry but I keep having trouble putting an item into your inventory. Please check back with me later.");
    } else {
        cm.gainItem(PIECE, -35);
        cm.gainItem(cape, 1);
        tell("Congratulation! You've got yourself a special cape. That cape is for the memory of Elias and Cecelia. Now that you have it, give chances to those who haven't, in example, your spouse.");
    }
}

function exp() {
    var me = cm.getPlayer(), brought = me.getItemQuantity(PIECE, false);

    if (brought < 1) {
        tell("I'm sorry, but unfortunately, you don't seem to have the item I am looking for.");
    } else if (brought > 35) {
        tell("I'm sorry but I only accept maximum of 35 Cupid Code Pieces from one person.");
    } else {
        var gain = brought <= 10 ? 800 : brought <= 20 ? 1300 : brought <= 30 ? 2000 : brought < 35 ? 2800 : 4000;
        cm.gainItem(PIECE, -brought);
        cm.gainExp(gain * me.getExpRate());
        tell("You've got bonus EXP! Keep in mind that if you have all Cupid Code Piece, it's most likely that your spouse won't get a chance to get rewarded on this stage. What can I say, love is a sacrifice. Next time, maybe it's time for you to sacrifice for your spouse. And don't forget, for those who comes first with all 35 Cupid Code Pieces get a chance for a special gift.");
    }
}
