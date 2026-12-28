// Guon on board the pirate ship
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

const deck = ["This is the deck of the pirate ship controlled by Lord Pirate. Lord Pirate rests at the very end of the ship. #bWu Yang#k should also be there. Please defeat the pirates and rescue #bWu Yang#k!"];
const servants = ["This is an area where only the servants of Lord Pirates stay. They have a special ability to suddenly appear, only to disappear afterwards.",
    "It looks like Lord Pirate left something very important to his most trustworthy servant..."];
const story = {
    925100000: ["I'm Guon, the servant of the king of bellflowers, Wu Yang. Did you see the bellflowers at the herb field? They have collectively turned into violent monsters and are attacking people at will. You must know that we, the bellflowers, are not responsible for this. It's all because of #bLord Pirate#k!",
        "#bLord Pirate#k kidnapped the king of bellflowers, #b#p2094001##k, and has been ruthlessly controlling us ever since. We the bellflowers have no other choice but to follow his order, for we do not wish to risk the life of #b#p2094001##k.",
        "I would like nothing more than for you to rescue #b#p2094001##k from the evil hands of #bLord Pirate#k. That would be the only way we, the bellflowers, can regain peace. Please be aware that the pirate ship that carries both Lord Pirate and Wu Yang is ready to leave any minute. I strongly advise you board the ship that's located at the tail end of the East!"],
    925100200: deck,
    925100202: servants,
    925100300: deck,
    925100302: servants,
    925100400: ["All the pirates are now aware that you are on their ship. Everyone is ready to attack you, even the ones not appointed to fight. This will be a never-ending flow of pirates, so I suggest you close the door where the pirates are coming from.",
        "The #b#t4001117##k needed to close the door is probably with the pirates right now. Defeat them and close the door of the ship!"]
};

const marks = [4001120, 4001121, 4001122], pirates = [9300114, 9300115, 9300116], needed = 20;

var step;

function start() {
    var map = cm.getMapId();

    if (map == 925100700) {
        [4001117, 4001119, 4001120, 4001121, 4001122, 4001123].forEach(item => cm.removeAll(item));
        cm.warp(251010404, 0);
        cm.dispose();
    } else if (cm.getEventInstance() == null) {
        cm.warp(925100700, 0);
        cm.dispose();
    } else if (map == 925100500) {
        askLeave();
    } else if (map == 925100201 || map == 925100301) {
        bellflowers();
    } else {
        step = (mode, selection) => {
            if (mode != 1) {
                cm.dispose();
            } else if (selection == 1) {
                askLeave();
            } else if (map == 925100100) {
                seals();
            } else {
                tell(story[map]);
            }
        };
        cm.sendSimple("What do you wish to do?\r\n#b#L0# " + (map == 925100100 ? "Get on with the quest." : "Listen to Guon's story.") + "#l\r\n#L1# Get off the pirate ship.#l");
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

function askLeave() {
    step = (mode) => {
        if (mode == 1) {
            cm.warp(925100700, 0);
            cm.dispose();
        } else {
            tell("Please think again carefully, and then talk to me.");
        }
    };
    cm.sendYesNo("Would you like to discontinue this quest and leave the area?");
}

// ---- The head of the ship: three seals, each for the marks of one kind of pirate.
// "marks": 1, 3, 5 while they come, 2 and 4 in between, "end" when all is done

function seals() {
    var eim = cm.getEventInstance(), at = eim.getProperty("marks"), map = cm.getMap();

    if (!cm.isEventLeader()) {
        tell(at == "end" ? "You have succeeded in unsealing the seal created by Lord Pirate. Please move to the next spot immediately."
            : ["Watch out! You may see pirates popping up any minute here. That does NOT mean, however, that you can just walk past this area, thanks to Lord Pirate sealing up the portal that sends you to the next stage 3 times!",
                "To break the seal, you'll need to acquire the #bPirate Emblem#k, an item that identifies the carrier as a pirate. Place the emblem in front of the seal, and the seal will be automatically disarmed. What you'll need to do is defeat the pirates here, find a way to obtain the #bPirate Emblem#k, and give it to me so I can find a way to disable the seal.",
                "Please start this through the leader of your party."]);
        return;
    } else if (at == "end") {
        tell("You have done everything you could here. Please move on to the next spot immediately.");
        return;
    }

    var n = Number(at), i = Math.floor(n / 2), mark = marks[i];
    if (n % 2 == 0) {       // (the next ones come)
        var come = () => {
            if (eim.getProperty("marks") == at) {
                eim.setProperty("marks", "" + (n + 1));
                map.setMobGen(pirates[i], true);
            }
        };
        if (n == 0) {
            tell(["Watch out! You may see pirates popping up around here any minute now. Thanks to Lord Pirate sealing up the portal to the next stage 3 times, you cannot just walk past this area!",
                "To break the seal, you'll need to acquire the #bPirate Emblem#k, an item that identifies the carrier as a pirate. Place the emblem in front of the seal, and the seal will be automatically disarmed. Please defeat the pirates that appear and collect the emblems they drop. Once you have enough #bPirate emblems#k, hand them to me and I will break the seal for you.",
                "The pirates will be rushing out here soon. I want you to defeat them and obtain at least #b20 #t" + mark + "# emblems#k. "], () => {
                come();
                cm.dispose();
            });
        } else {
            come();
            tell(n == 2 ? "Okay, now I want you to find a way to gather #b20 #t" + mark + "# emblems#k. And be careful--the pirates are on their way!"
                : "You're nearly finished--to open the last seal, you'll need #b20 #t" + mark + "# emblems#k. Hurry! The Pirates are on their way!");
        }
    } else if (!cm.haveItem(mark, needed)) {
        tell("I do not think you have gathered up #b20 #t" + mark + "# emblems#k, yet." + (n == 5 ? " Or do you wish to get off the pirate ship now?" : ""));
    } else {
        cm.gainItem(mark, -needed);
        eim.setProperty("marks", n == 5 ? "end" : "" + (n + 1));
        map.killAllMonsters();
        pirates.forEach(mob => map.setMobGen(mob, false));
        map.broadcastStringMessage(6, ["Guon has disabled the portal's first seal.", "Guon has disabled the portal's second seal.", "Guon has disabled the portal's final seal. Please move to the next spot immediately."][i]);
        tell("I see that you have gathered up all the #b#t" + mark + "# emblems#k. " + (n == 5 ? "Great work defeating these pirates. Now move to the portal located on the very right side of the ship."
            : "Let me know when you are ready to take on more pirates."));
    }
}

// ---- The bellflowers' rooms: once they are gone the chest is there

function bellflowers() {
    var eim = cm.getEventInstance(), map = cm.getMap(), room = "bellflowers" + map.getId(), at = eim.getProperty(room);

    if (at == null) {
        eim.setProperty(room, "asked");
        tell("The bellflowers here are completely taken over by the Lord Pirate. It's a very unfortunate situation, but please defeat them with your hands. Once you have defeated them all, then talk to me.");
    } else if (map.countMonster(9300112) + map.countMonster(9300113) > 0) {
        tell("Have you defeated all of Lord Pirate's bellflowers?");
    } else if (at == "chest") {
        tell("Now that you have found the treasures, Lord Pirate may get incredibly incensed over this...");
    } else {
        eim.setProperty(room, "chest");
        map.setReactorState();
        tell("It looks like you have successfully defeated Lord Pirate's bellflowers! Hey, isn't ... aren't those Lord Pirate's treasures that they have feverishly tried to protect? Well, if anyone takes the treasure away, Lord Pirate will not be very happy about this. Also, in order to open this treasure chest, we'll need a key...");
    }
}
