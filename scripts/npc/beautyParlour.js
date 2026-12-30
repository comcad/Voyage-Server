/*
    Beauty parlour: the hair, faces and skin colours made in Voyage-Editor, at the NPCs they were given to and by coupon
    (server/BeautyParlour.java keeps what is offered). An NPC with something else to do offers that first; its own
    script is not touched.
*/
var visit, from = 0, step = "", kinds, offers, offer, shown, colours, chosen;

function start() {
    visit = cm.getPlayer().getBeautyVisit();
    if (visit == null) {
        cm.dispose();
        return;
    }
    if (visit.coupon() > 0) {
        from = visit.coupon();
        kinds = kindsOf(visit.offers(from));
        if (kinds.length == 0) {
            cm.sendOk("There is nothing for you on this coupon at the moment.");
            cm.dispose();
        } else if (kinds.length == 1) {
            pickStyle(kinds[0]);
        } else {
            askKind("What would you like to change with your #b#t" + from + "##k?", []);
        }
        return;
    }
    kinds = kindsOf(visit.offers(0));
    var says = String(visit.says());
    if (!visit.hasUsual() && kinds.length == 1 && visit.coupons().length == 0) {
        pickStyle(kinds[0], says);
    } else {
        askKind(says.length > 0 ? says : "Hello! What can I do for you today?", visit.coupons());
    }
}

function kindOf(id) {
    return id < 1000 ? 2 : id < 30000 ? 1 : 0;
}

function kindsOf(list) {
    var out = [];
    for (var k = 0; k < 3; k++) {
        for (var i = 0; i < list.length; i++) {
            if (kindOf(list[i].ids()[0]) == k) {
                out.push(k);
                break;
            }
        }
    }
    return out;
}

var WORDS = ["A new hairstyle", "A new face", "A new skin colour"], ONE = ["hairstyle", "face", "skin colour"];

function askKind(text, coupons) {
    step = "kind";
    if (visit.hasUsual()) {
        text += "\r\n#L100#What you usually do#l";
    }
    for (var i = 0; i < kinds.length; i++) {
        text += "\r\n#L" + kinds[i] + "#" + WORDS[kinds[i]] + "#l";
    }
    for (var j = 0; j < coupons.length; j++) {
        text += "\r\n#L" + coupons[j] + "#Use my #t" + coupons[j] + "##l";
    }
    cm.sendSimple(text);
}

/** The colour of a style nearest to what is worn: the same one, when it comes in that. */
function inMyColour(ids) {
    var hair = cm.getPlayer().getHair(), face = cm.getPlayer().getFace();
    for (var i = 0; i < ids.length; i++) {
        var k = kindOf(ids[i]);
        if (k == 0 && ids[i] % 10 == hair % 10 || k == 1 && Math.floor(ids[i] / 100) % 10 == Math.floor(face / 100) % 10) {
            return ids[i];
        }
    }
    return ids[0];
}

function pickStyle(kind, says) {
    var list = visit.offers(from);
    offers = [];
    shown = [];
    for (var i = 0; i < list.length; i++) {
        if (kindOf(list[i].ids()[0]) == kind) {
            offers.push(list[i]);
            shown.push(inMyColour(list[i].ids()));
        }
    }
    chosen = kind;
    if (offers.length == 0) {
        cm.sendOk("I'm sorry, I have nothing of that for you at the moment.");
        cm.dispose();
    } else if (offers.length == 1) {
        offer = offers[0];
        pickColour();
    } else {
        step = "style";
        cm.sendStyle(says ? says : "Which " + ONE[kind] + " would you like?", shown);
    }
}

function pickColour() {
    var ids = offer.ids();
    colours = [];
    for (var i = 0; i < ids.length; i++) {
        if (!visit.isWearing(ids[i])) {
            colours.push(ids[i]);
        }
    }
    if (colours.length == 0) {
        cm.sendOk("But that is what you have already!");
        cm.dispose();
        return;
    }
    step = "colour";
    cm.sendStyle(colours.length == 1 ? "Would you like this one? " + price() : "Which colour shall it be? " + price(), colours);
}

function price() {
    if (from > 0) {
        return "It takes your #b#t" + from + "##k.";
    }
    var out = [];
    if (offer.coupon() > 0) {
        out.push("one #b#t" + offer.coupon() + "##k");
    }
    if (offer.meso() > 0) {
        out.push("#b" + cm.numberWithCommas(offer.meso()) + " mesos#k");
    }
    return out.length > 0 ? "It costs " + out.join(" and ") + "." : "It costs nothing.";
}

function action(mode, type, selection) {
    if (mode < 1) {
        cm.dispose();
        return;
    }
    if (step == "kind") {
        if (selection == 100 && visit.hasUsual()) {
            cm.dispose();
            visit.theUsual();
        } else if (selection >= 0 && selection < 3 && kinds.indexOf(selection) >= 0) {
            pickStyle(selection);
        } else if (selection > 100) {
            from = selection;
            kinds = kindsOf(visit.offers(from));
            if (kinds.length == 0) {
                cm.dispose();
            } else if (kinds.length == 1) {
                pickStyle(kinds[0]);
            } else {
                askCouponKind();
            }
        } else {
            cm.dispose();
        }
    } else if (step == "couponKind") {
        if (kinds.indexOf(selection) >= 0) {
            pickStyle(selection);
        } else {
            cm.dispose();
        }
    } else if (step == "style") {
        if (selection < 0 || selection >= offers.length) {
            cm.dispose();
            return;
        }
        offer = offers[selection];
        pickColour();
    } else if (step == "colour") {
        if (selection < 0 || selection >= colours.length) {
            cm.dispose();
            return;
        }
        var no = visit.give(from, offer, colours[selection]);
        if (no == 0) {
            cm.sendOk("There you are. Enjoy your new " + ONE[chosen] + "!");
        } else if (no == 1) {
            cm.sendOk("You don't have #b#t" + (from > 0 ? from : offer.coupon()) + "##k with you. I can't do it without that.");
        } else if (no == 2) {
            cm.sendOk("I'm sorry, you don't have enough mesos for that.");
        } else {
            cm.sendOk("I'm sorry, I don't do that one any more.");
        }
        cm.dispose();
    }
}

function askCouponKind() {
    step = "couponKind";
    var text = "What would you like to change with your #b#t" + from + "##k?";
    for (var i = 0; i < kinds.length; i++) {
        text += "\r\n#L" + kinds[i] + "#" + WORDS[kinds[i]] + "#l";
    }
    cm.sendSimple(text);
}
