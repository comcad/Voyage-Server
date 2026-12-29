/**
 * @Author Lerk
 * @Author Ronan
 * The vassals' offering at the Fountain of the Wiseman: four statues, each wants one of four gifts.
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

const intro = ["The four statues you see in front of the fountain are the old vassals of the Sharenian. These vassals possessed priceless treasures bestowed by the king while they were alive. If you put those royal gifts as offerings, then they'll open the secret door that'll reveal the path to the inside of the castle..",
    "These are the items you'll need as offerings:\r\n#v4001027# #t4001027#\r\n#v4001028# #t4001028#\r\n#v4001029# #t4001029#\r\n#v4001030# #t4001030#\r\n. However, there's no way to find out who wants what, and some of the items may be downright foreign, so discard the unnecessary ones.",
    "Lay down the offering in front of the statue, and then ask if it's the right one. Please beware that these vassals will not be pleased if you make too many mistakes here. You have 7 chances to make this right!"];

var eim;

function start() {
    eim = cm.getEventInstance();

    if (eim.getProperty("watergateopen") != null) {
        tell("The vassals are thankful that you have found the royal gift. Here's hoping everything turns out well for you...");
    } else if (!cm.isEventLeader()) {
        tell(intro.concat("Now, please start the Guild Quest with your Guild leader."));
    } else if (eim.getProperty("vassals") == null || eim.getProperty("vassals") == "") {
        var wanted = "";
        for (var i = 0; i < 4; i++) {
            wanted += Math.floor(Math.random() * 4);
        }
        eim.setProperty("vassals", wanted);
        eim.setProperty("vassalTries", "0");
        tell(intro);
    } else {
        judge();
    }
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else {
        told(mode);
    }
}

// What lies in front of each vassal: "0" to "3" for the four gifts, or null when it's not one gift for each
function offerings() {
    var laid = [[], [], [], []], items = cm.getMap().getItems();

    for (var i = 0; i < items.size(); i++) {
        var drop = items.get(i);
        if (drop.getItem() == null) {
            continue;
        }
        var gift = drop.getItem().getItemId() - 4001027;
        for (var a = 0; a < 4 && gift >= 0 && gift < 4; a++) {
            if (cm.getMap().getArea(a).contains(drop.getPosition()) && laid[a].indexOf(gift) < 0) {
                laid[a].push(gift);
            }
        }
    }

    for (var a = 0; a < 4; a++) {
        if (laid[a].length > 1) {
            tell("Only one offering per statue.");
            return null;
        } else if (laid[a].length == 0) {
            tell("Either you have not dropped the offering, or this item is bestowed by the king.");
            return null;
        }
    }
    return laid.map(gifts => gifts[0]);
}

function judge() {
    var laid = offerings();
    if (laid == null) {
        return;
    }

    var tries = parseInt(eim.getProperty("vassalTries")) + 1;
    eim.setProperty("vassalTries", "" + tries);

    // the right gift for this vassal, a gift another one wants, or a gift nobody (else) wants
    var wanted = eim.getProperty("vassals").split("").map(Number), left = [], right = 0, wrong = 0;
    for (var i = 0; i < 4; i++) {
        if (wanted[i] == laid[i]) {
            right++;
        } else {
            left.push(laid[i]);
        }
    }
    for (var i = 0; i < 4; i++) {
        if (wanted[i] != laid[i] && left.indexOf(wanted[i]) >= 0) {
            left.splice(left.indexOf(wanted[i]), 1);
            wrong++;
        }
    }
    var unknown = 4 - right - wrong;

    if (right == 4) {
        tell(["All the vassals agree that this is the right offering.", "The vassals are most pleased with regaining the items bestowed to them by the king. They will open the secret door for you. Here's hoping everything turns out well for you."], function () {
            eim.setProperty("watergateopen", "yes");
            eim.dropMessage(6, "You have passed the vassal's offering. The secret door is now open.");
            cm.getMap().getReactorByName("watergate").forceHitReactor(1);
            eim.showClearEffect(cm.getMapId());
            cm.dispose();
        });
        return;
    }

    if (tries >= 7) {
        eim.setProperty("vassals", "");
        eim.dropMessage(6, unknown == 4 ? "Failure to find out the correct offering of the vassals have resulted in monsters being summoned here."
            : "Failure to place the offering of the vassals the right way have resulted in monsters being summoned here.");
        [-184, -116, -48, 36, 142, 205, 270].forEach((x, i) => cm.spawnMonster(9300036 + i % 2, x, 140));
        tell("You have enraged the vassals by bringing strange offerings to the table! The Dark Knights shall be swiftly summoned by them, so be careful!");
        return;
    }

    var said = [];
    if (unknown == 4) {
        said.push("No vassal knows of this offering.");
    } else {
        if (right > 0) {
            said.push(right + " agreed that the offering is correct.");
        }
        if (wrong > 0) {
            said.push(wrong + " have declared the offering incorrect.");
        }
        if (unknown > 0) {
            said.push(unknown + (right > 0 ? " have said it's an unknown offering." : " have even said it's an unknown offering."));
        }
    }
    said.push("You have tried this " + tries + " time(s).");
    if (tries == 6) {
        said.push("You have one chance left. Be careful!");
    }

    cm.spawnMonster(9300036, -476, 140);
    cm.spawnMonster(9300037, 552, 140);
    tell(said.join("\r\n"));
}
