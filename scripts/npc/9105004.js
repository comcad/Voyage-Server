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

/* 
 * @Author Ronan
 * Snow Spirit
	Maplemas PQ coordinator
 */

const seraphim = [1302105, 1312039, 1322065, 1332081, 1372046, 1382062, 1402053, 1412035, 1422039, 1432050, 1442071, 1452062, 1462056, 1472077, 1482029, 1492030];
const choiceMap = 889100100;

var state;
var status;
var pqType;

function start() {
    const YamlConfig = Java.type('config.YamlConfig');
    if (!YamlConfig.config.server.USE_HOLIDAY_PQ && cm.getEventInstance() == null) {
        cm.dispose();
        return;
    }

    if (cm.getMapId() == choiceMap) {
        state = 2;
        status = -1;
        action(1, 0, 0);
        return;
    }

    pqType = ((cm.getMapId() / 10) % 10) + 1;
    state = (cm.getMapId() % 10 > 0) ? 1 : 0;
    status = -1;
    action(1, 0, 0);
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else {
        if (mode == 0 && type > 0) {
            cm.dispose();
            return;
        }
        if (mode == 1) {
            status++;
        } else {
            status--;
        }

        if (state == 2) {
            chooseLevelAction(selection);
        } else if (state > 0) {
            insidePqAction(mode, type, selection);
        } else {
            recruitPqAction(mode, type, selection);
        }
    }
}

function chooseLevelAction(selection) {
    if (status == 0) {
        cm.sendSimple("This is the place where you'll be led to a map where the giant snowman can be found. You can enter according to your level. Please choose your level!#b\r\n#L0#Level 10~30#l\r\n#L1#Level 31~60#l\r\n#L2#Over level 60#l\r\n#L3#I would like to leave this place.#l");
        return;
    }

    var level = cm.getPlayer().getLevel();
    if (selection == 3) {
        cm.warp(209000000);
    } else if (selection == (level > 60 ? 2 : (level > 30 ? 1 : 0)) && level >= 10) {
        cm.warp(889100000 + 10 * selection);
    } else {
        cm.sendOk("Please choose the place that suits your level.");
    }
    cm.dispose();
}

function recruitPqAction(mode, type, selection) {
    if (status == 0) {
        em = cm.getEventManager("HolidayPQ_" + pqType);
        if (em == null) {
            cm.sendOk("The Holiday PQ " + pqType + " has encountered an error.");
            cm.dispose();
        } else if (cm.isUsingOldPqNpcStyle()) {
            action(1, 0, 0);
            return;
        }

        cm.sendSimple("#e#b<Party Quest: Holiday>\r\n#k#n" + em.getProperty("party") + "\r\n\r\nHow about you and your party members collectively beating a quest? Here you'll find obstacles and problems where you won't be able to beat it without great teamwork. If you want to try it, please tell the #bleader of your party#k to talk to me.#b\r\n#L0#I want to participate in the party quest.\r\n#L1#I would like to " + (cm.getPlayer().isRecvPartySearchInviteEnabled() ? "disable" : "enable") + " Party Search.\r\n#L2#I would like to hear more details.");
    } else if (status == 1) {
        if (selection == 0) {
            if (cm.getParty() == null) {
                cm.sendOk("You can participate in the party quest only if you are in a party.");
                cm.dispose();
            } else if (!cm.isLeader()) {
                cm.sendOk("Your party leader must talk to me to start this party quest.");
                cm.dispose();
            } else {
                var eli = em.getEligibleParty(cm.getParty());
                if (eli.size() > 0) {
                    if (!em.startInstance(cm.getParty(), cm.getPlayer().getMap(), pqType)) {
                        cm.sendOk("Another party has already entered the #rParty Quest#k in this channel. Please try another channel, or wait for the current party to finish.");
                    }
                } else {
                    cm.sendOk("You cannot start this party quest yet, because either your party is not in the range size, some of your party members are not eligible to attempt it or they are not in this map. If you're having trouble finding party members, try Party Search.");
                }

                cm.dispose();
            }
        } else if (selection == 1) {
            var psState = cm.getPlayer().toggleRecvPartySearchInvite();
            cm.sendOk("Your Party Search status is now: #b" + (psState ? "enabled" : "disabled") + "#k. Talk to me whenever you want to change it back.");
            cm.dispose();
        } else {
            cm.sendOk("#e#b<Party Quest: Holiday>#k#n\r\n\r\nJoin in with your team to build up the Snowman that will protect Happyville from the misdoings of Scrooge. While inside, work out with your team to protect it at any means necessary while collecting Snow Vigor that will help on the build up of the Snowman.");
            cm.dispose();
        }
    }
}

function insidePqAction(mode, type, selection) {
    var eim = cm.getEventInstance();
    if (eim == null) {
        cm.dispose();
        return;
    }

    if (eim.isEventCleared()) {
        giftAction(eim, selection);
        return;
    }

    if (eim.getProperty("bossDead") == "true") {
        if (!cm.isEventLeader()) {
            cm.sendOk("Please let your party leader talk to me for further details on the mission.");
            cm.dispose();
        } else if (status == 0) {
            cm.sendNext("Wow!! You defeated Scrooge! Thank you so much! You have managed to make this Maplemas safe and sound! Thanks!!");
        } else {
            eim.clearPQ();
            cm.dispose();
        }
        return;
    }

    if (eim.getIntProperty("snowmanLevel") >= 5) {
        cm.sendOk("Please defeat the Scrooge, so our Maplemas keeps safe from harm!");
    } else {
        cm.sendOk("#b#h0##k... you're finally here. This is the place where the residents of Happyville build the giant snowman. But Scrooge's subordinates are attacking it right now. Now Hurry! Our mission is for you and your party to protect the snowman from Scrooge's men within the time limit. If you eliminate them, then they'll drop an item called Snow Vigor. Gather them up and drop them on the snowman, and you'll literally see it grow. Once it returns to its original size, then your task is complete. Just beware of one thing. Some of the subordinates may drop a fake Snow Vigor. A fake Snow Vigor will actually cause the snowman to melt even faster than usual. Best of luck to you.");
    }
    cm.dispose();
}

// one gift a run, then out
function giftAction(eim, selection) {
    if (eim.gridCheck(cm.getPlayer()) != -1) {
        cm.dispose();
        cm.warp(cm.getMapId() + 1, 0);
        return;
    }

    if (status == 0) {
        cm.sendSimple("Here's your Maplemas gift. Please select the one you'd like to receive:\r\n\r\n#L0##i2000002# #t2000002# : 20 #i1002850# #t1002850##l\r\n#L1##i2000006# #t2000006# : 20 #i1302105# Special Seraphim for Holidays#l");
        return;
    }

    var potion = selection == 0 ? 2000002 : 2000006;
    var equip = selection == 0 ? 1002850 : pickSeraphim();
    if (!cm.canHoldAll([potion, equip], [20, 1])) {
        cm.sendOk("Please make sure you have room in your EQUIP and USE inventories before proceeding.");
        cm.dispose();
        return;
    }

    eim.gridInsert(cm.getPlayer(), 1);
    cm.gainItem(potion, 20);
    cm.gainItem(equip, 1, false, true, 3 * 24 * 60 * 60 * 1000);
    cm.dispose();
    cm.warp(cm.getMapId() + 1, 0);
}

// a weapon of the player's own class
function pickSeraphim() {
    const ItemInformationProvider = Java.type('server.ItemInformationProvider');
    var ii = ItemInformationProvider.getInstance();
    var jobBit = 1 << (((cm.getJobId() / 100) | 0) % 10 - 1);
    var fit = seraphim.filter(id => {
        var reqJob = ii.getEquipStats(id).get("reqJob");
        return reqJob == 0 || (reqJob & jobBit) != 0;
    });
    return fit[(Math.random() * fit.length) | 0];
}
