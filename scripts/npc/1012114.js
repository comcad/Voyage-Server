/*
  Growlie (that fatass uhh.. hungry lion or whatever)

  @author FightDesign (RageZONE)
  @author Ronan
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

const cake = 4001101, needed = 10;

var eim, step;

function start() {
    eim = cm.getEventInstance();

    if (eim == null) {
        cm.dispose();
    } else if (eim.isEventCleared()) {
        if (cm.isEventLeader()) {
            thanks();
        } else {
            tell("Please proceed with the party leader.");
        }
    } else {
        step = (mode, selection) => {
            if (mode != 1) {
                cm.dispose();
            } else if (selection == 0) {
                tell(["This place can be best described as the prime spot where you can taste the delicious rice cakes made by Moon Bunny every full moon.",
                    "Gather up the primrose seeds from the primrose leaves all over this area, and plant the seeds at the footing near the crescent moon to see the primrose bloom. There are 6 types of primroses, and all of them require different footings. It is imperative that the footing fits the seed of the flower.",
                    "When the flowers of primrose blooms, the full moon will rise, and that's when the Moon Bunnies will appear and start pounding the mill. Your task is to fight off the monsters to make sure that Moon Bunny can concentrate on making the best rice cake possible.",
                    "I would like for you and your party members to cooperate and get me 10 rice cakes. I strongly advise you to get me the rice cakes within the allotted time."]);
            } else if (selection == 1 && cm.isEventLeader()) {
                bring();
            } else {
                leave();
            }
        };
        cm.sendSimple("Growl! I am Growlie, always ready to protect this place. What brought you here?\r\n#b#L0# Please tell me what this place is all about.#l"
            + (cm.isEventLeader() ? "\r\n#L1# I have brought #t4001101#.#l" : "") + "\r\n#L2# I would like to leave this place.#l");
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

function bring() {
    if (!cm.haveItem(cake, needed)) {
        tell("I advise you to check and make sure that you have indeed gathered up #b10 #t4001101#s#k.");
        return;
    }

    tell("Oh... isn't this rice cake made by Moon Bunny? Please hand me the rice cake.", () => {
        if (!cm.haveItem(cake, needed)) {
            tell("Did you happen to lose the rice cake?");
            return;
        }
        if (!eim.isEventCleared()) {
            cm.gainItem(cake, -needed);
            eim.setProperty("1stageclear", "true");
            eim.showClearEffect(cm.getMapId());
            eim.giveEventPlayersStageReward(1);
            eim.clearPQ();
        }
        thanks();
    });
}

function thanks() {
    step = (mode) => {
        if (mode == 1) {
            eim.invokeScriptFunction("moveOn", eim);
        }
        cm.dispose();
    };
    cm.sendNextPrev("Mmmm ... this is delicious. Please come see me next time for more #b#t4001101##k. Have a safe trip home!");
}

function leave() {
    step = (mode) => {
        if (mode == 1) {
            tell("Alright, then. See you around.", () => {
                cm.warp(910010300);
                cm.dispose();
            });
        } else {
            tell("Good. Keep trying.");
        }
    };
    cm.sendYesNo("If you leave now, you will not be able to complete the mission. Are you sure you want to leave?");
}
