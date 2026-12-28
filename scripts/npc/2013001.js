/**
 * @author: Ronan
 * @npc: Chamberlain Eak
 * @map: Orbis - Tower of Goddess
 * @func: Orbis PQ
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

const help = {
    920010100: ["Yes, the broken statue next to me is where #bMinerva#k is currently trapped. To rescue #bMinerva#k, you will need to gather #b6 pieces of the statue#k to repair the broken parts, and bring the #b#t4001055##k to apply its mystic power to the statue.",
        "Search the tower carefully to find the #bpieces of the statue of goddess#k and the #b#t4001055##k to rescue Minerva the Goddess!"],
    920010200: ["This is the walkway of the Tower of the Goddess. The Pixies broke #b#t4001044# into 30 pieces#k, and took each and everyone of them. Please eliminate the Pixies and bring back the #b#t4001050##k. In return, I will make #b#t4001044##k out of them. The Pixies have been strengthened by the power of the statue of goddess, so please be careful~"],
    920010300: ["This was formerly the storage area of the Tower of Goddess, but now, it has turned into a home of the Cellions. A Cellion took #b#t4001045##k and hid with it, so it's your job to defeat it and bring back the #b#t4001045##k."],
    920010400: ["This is the lobby of the Tower of Goddess. This is the place Minerva the Goddess preferred to listen to music. She loved listening to different kinds of music, depending on what day of the week it was.",
        "#bMonday: #t4001057#\r\nTuesday: #t4001058#\r\nWednesday: #t4001059#\r\nThursday: #t4001060#\r\nFriday: #t4001061#\r\nSaturday: #t4001062#\r\nSunday: #t4001056##k",
        "If you play that music you played before, the spirit of Minerva the Goddess may react to it and ... something curious may happen."],
    920010500: ["This is the Sealed Room of the Tower of Goddess. It's the room where Minerva the Goddess felt safe enough to keep her very valuable belongings.",
        "The three steps you see on the side work as the locks that can unseal the curse, and they all have to carry the exact amount of weight. Let's see... it'll require five of you to stand on it to match the ideal weight. By the way, you'll need to solve this in 7 attempts or less, or you'll be banished from the sealed room, as well as changing up the answer in the process."],
    920010600: ["This is the lounge area of the Tower of Goddess, where the guests stayed for the night or two. #b#t4001048##k has been broken into 40 pieces, and separated all around the lounge. Please roam around and collect the pieces of #b#t4001052##k."],
    920010700: ["This is the path to the very top of the Tower of Goddess. At the very top, you'll find 5 levers that controls the door to the top. Your job is to identify the two levers that need to be moved, and move them accordingly. Once you have done that, let me know so I can determine whether you have moved the right ones or not."],
    920010800: ["This is the garden of the Tower of Goddess. The #b#t4001055##k can only grow in a flower pot here. If only we had its seed... oh, by the way, be careful. You might encounter #bPapa Pixie#k, the very one who trapped the Goddess in the statue."],
    920010900: ["This is the room of the Guilty in the Tower of Goddess. Minerva the Goddess used to keep the most sinister monsters that have committed the most hideous crimes here. Thankfully you won't find a piece of the statue of goddess here so please return to the ladder on the right side of this room. But then again ... something maybe hidden ..."],
    920011000: ["Argh, so dark here. You're now inside the Room of Darkness in the Tower of Goddess, but hey, how did you get here? You won't find a piece of the statue of goddess here. I suggest you check out other rooms instead."]
};
const done = "I don't think there's anything else to do in this room. Please enter another room.";
const follow = "Now please continue with the leader of your party leading the way.";

var eim;
var leader;
var step;

function start() {
    var map = cm.getMapId();
    if (map == 920011200) {
        for (var buff = 2022090; buff <= 2022093; buff++) {
            cm.getPlayer().cancelEffect(buff);
        }
        cm.warp(200080101, 0);
        cm.dispose();
        return;
    }

    eim = cm.getEventInstance();
    if (eim == null) {
        cm.dispose();
        return;
    }
    leader = cm.isEventLeader();

    switch (map) {
        case 920010000: entrance(); break;
        case 920010100: center(); break;
        case 920010200: gather("stage1", 4001050, 30, 4001044); break;
        case 920010300: storage(); break;
        case 920010400: lobby(); break;
        case 920010500: sealed(); break;
        case 920010600: gather("stage5", 4001052, 40, 4001048); break;
        case 920010700: levers(); break;
        case 920010800: garden(); break;
        default: explain();
    }
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else if (pages) {
        told(mode);
    } else {
        step(mode, selection);
    }
}

function explain() {
    var lines = help[cm.getMapId()];
    tell(leader ? lines : lines.concat(follow));
}

/** A room's first talk with the leader is only the explanation. */
function firstTalk(stage) {
    if (eim.getProperty(stage) == null) {
        eim.setProperty(stage, "s");
        return true;
    }
    return false;
}

function clear(stage, exp) {
    eim.setProperty(stage, "clear");
    eim.showClearEffect(cm.getMapId());
    eim.giveEventPlayersClearExp(exp);
}

function entrance() {
    const thanks = "Thank you for restoring my body. You're all here to rescue Minerva the Goddess, aren't you? I'll help as much as I can.";

    if (eim.getProperty("prestage") == "clear") {
        tell("All right, I'll take you to the tower entrance.", () => {
            cm.warp(920010000, 2);
            cm.dispose();
        });
    } else if (!leader) {
        tell(thanks + " " + follow);
    } else {
        clear("prestage", 6000);
        tell(thanks + " All right, I'll take you to the tower entrance.", () => {
            eim.warpEventTeamToMapSpawnPoint(920010000, 920010000, 2);
            cm.dispose();
        });
    }
}

function center() {
    if (eim.getProperty("stage0") == "clear") {
        if (cm.getMap().getReactorByName("minerva").getState() == 7) {
            tell("I don't know how to thank you for saving Minerva the Goddess!");
        } else {
            tell("Did you get the #b#t4001055##k? If so, place it in the center of the statue of goddess.");
        }
    } else if (leader && [1, 2, 3, 4, 5, 6].every(i => cm.getMap().getReactorByName("scar" + i).getState() > 0)) {
        eim.setProperty("stage0", "clear");
        tell("Ahhh! The statue has been restored! Thank you so much! Now we just need the #b#t4001055##k to bring back #bMinerva the Goddess#k. The #t4001055# only grows in the garden of the Tower of Goddess. I'll take you there right now.", () => {
            eim.warpEventTeamToMapSpawnPoint(920010800, 1);
            cm.dispose();
        });
    } else if (leader && firstTalk("stage0")) {
        explain();
    } else {
        askLeave();
    }
}

function askLeave() {
    step = (mode, selection) => {
        if (mode != 1) {
            cm.dispose();
        } else if (selection == 0) {
            explain();
        } else {
            step = (sure) => {
                if (sure == 1) {
                    cm.warp(920011200, 0);
                    cm.dispose();
                } else {
                    tell("Think carefully about your options and talk to me.");
                }
            };
            cm.sendYesNo("Do you really want to leave?");
        }
    };
    cm.sendSimple("What are you going to do?#b\r\n#L0# Listen to Eak.#l\r\n#L1# Abandon the Party Quest and leave.#l");
}

// the walkway and the lounge: small pieces for a piece of the statue
function gather(stage, small, needed, piece) {
    if (eim.getProperty(stage) == "clear") {
        tell(done);
    } else if (!leader || firstTalk(stage)) {
        explain();
    } else if (!cm.haveItem(small, needed)) {
        tell("Did you collect all the #b#t" + small + "#s#k?");
    } else if (!cm.canHold(piece)) {
        tell("Please check if your inventory has free space.");
    } else {
        cm.removeAll(small);
        cm.gainItem(piece, 1);
        clear(stage, 7500);
        tell("Ohhh! You managed to gather " + needed + " #b#t" + small + "#s#k! With those I can make #b#t" + piece + "##k. Okay, I'll make it right now!");
    }
}

function storage() {
    if (eim.getProperty("stage2") == "clear") {
        tell(done);
    } else if (!leader || firstTalk("stage2")) {
        explain();
    } else if (!cm.haveItem(4001045, 1)) {
        tell("Did you collect #b#t4001045##k?");
    } else {
        clear("stage2", 7500);
        cm.dispose();
    }
}

function lobby() {
    var music = cm.getMap().getReactorByName("music").getState();

    if (eim.getProperty("stage3") == "clear") {
        tell(done);
    } else if (!leader || music == 0) {
        explain();
    } else if (music != new Date().getDay() + 1) {
        tell("This isn't it.");
    } else {
        cm.getMap().getReactorByName("stone3").forceHitReactor(1);
        clear("stage3", 7500);
        tell("Yes! This is the song! The Goddess loved to hear this song from time to time.");
    }
}

function sealed() {
    if (eim.getProperty("stage4") == "clear") {
        tell(done);
        return;
    } else if (!leader) {
        explain();
        return;
    } else if (eim.getProperty("stage4") != "s") {
        var a = Math.floor(Math.random() * 6), b = Math.floor(Math.random() * (6 - a)), answer = [a, b, 5 - a - b];
        for (var i = 2; i > 0; i--) {
            var k = Math.floor(Math.random() * (i + 1));
            [answer[i], answer[k]] = [answer[k], answer[i]];
        }
        eim.setProperty("weights", answer.join(""));
        eim.setProperty("tries", "0");
        eim.setProperty("stage4", "s");
        explain();
        return;
    }

    var weights = [0, 1, 2].map(area => cm.getMap().getNumPlayersInArea(area));
    if (weights[0] + weights[1] + weights[2] != 5) {
        tell("You'll need 5 people on top of the platforms.");
        return;
    }

    var right = weights.filter((weight, area) => "" + weight == eim.getProperty("weights").charAt(area)).length;
    if (right == 3) {
        cm.getMap().getReactorByName("stone4").forceHitReactor(1);
        clear("stage4", 7500);
        tell("Correct answer. Something appeared on top of the altar.");
        return;
    }

    var tries = eim.getIntProperty("tries") + 1;
    eim.setProperty("tries", "" + tries);
    if (tries >= 7) {
        eim.setProperty("stage4", "");
        eim.dropMessage(6, "You failed and will be removed from the room.");
        eim.warpEventTeamToMapSpawnPoint(920010100, 13);
        cm.dispose();
        return;
    }
    tell("This is try number " + tries + ".\r\n" + (right == 0 ? "All the platforms have different weights." : "The weight on " + right + " of the platforms is correct.")
        + (tries == 6 ? "\r\nYou only have one more try, be careful!" : ""));
}

function levers() {
    if (eim.getProperty("stage6") == "clear") {
        tell(done);
    } else if (!leader || firstTalk("stage6")) {
        explain();
    } else {
        if (eim.getProperty("levers") == null) {
            var a = Math.floor(Math.random() * 5), b = (a + 1 + Math.floor(Math.random() * 4)) % 5;
            eim.setProperty("levers", [0, 1, 2, 3, 4].map(i => i == a || i == b ? "1" : "0").join(""));
        }

        var now = [1, 2, 3, 4, 5].map(i => "" + cm.getMap().getReactorByName("" + i).getState()).join("");
        if (now != eim.getProperty("levers")) {
            tell("Nothing happened, which means you must not have moved the correct levers.");
        } else {
            cm.getMap().getReactorByName("stone6").forceHitReactor(1);
            clear("stage6", 7500);
            tell("You successfully moved the levers. Something appeared on top of the altar.");
        }
    }
}

function garden() {
    if (leader && cm.haveItem(4001055, 1)) {
        tell("Oh, you found the #b#t4001055##k! Now we can save the Goddess! Please go back to the center of the tower and save the Goddess!");
    } else {
        explain();
    }
}
