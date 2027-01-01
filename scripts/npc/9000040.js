// Dalair, the Monk of Honor: who gave the most in his town, who hunted the most, and the Legendary Hunter's medal

const MedalChallenge = Java.type("client.MedalChallenge");
const LEGENDARY_HUNTER = MedalChallenge.LEGENDARY_HUNTER_MEDAL;

var status = -1;

function start() {
    action(1, 0, 0);
}

function action(mode, type, selection) {
    if (mode < 1) {
        cm.dispose();
        return;
    }
    status++;
    if (status == 0) {
        const town = MedalChallenge.getTownName(cm.getMapId());
        cm.sendSimple("I am Dalair, the representative of the God of Honor.  At the beginning of each month, the records are reset.#b\r\n"
            + (town == null ? "" : "#L0#See who donated the most to " + town + "#l\r\n")
            + "#L1#See who hunted the most monsters#l\r\n"
            + "#L2#Claim the title Legendary Hunter#l");
    } else if (status == 1 && selection == 2) {
        claim();
    } else if (status == 1) {
        cm.sendOk(standings(selection == 0 ? MedalChallenge.medalOf(cm.getPlayer(), MedalChallenge.DONATION_KING) : LEGENDARY_HUNTER, selection == 0));
        cm.dispose();
    } else {
        cm.dispose();
    }
}

function standings(medal, donations) {
    const all = MedalChallenge.getStandings(cm.getPlayer().getWorld(), medal);
    if (all.isEmpty()) {
        return "There are no records this month yet.";
    }
    var text = "#e#b#t" + medal + "##k#n\r\n";
    for (var i = 0; i < all.size() && i < 5; i++) {
        // how much the first one gave stays a secret
        text += "\r\n" + (i + 1) + ". #b" + all.get(i).name() + "#k"
            + (donations && i == 0 ? "" : " - " + withCommas(all.get(i).score()) + (donations ? " mesos" : ""));
    }
    return text;
}

function claim() {
    if (cm.haveItemWithId(LEGENDARY_HUNTER, true)) {
        cm.sendOk("You are the Legendary Hunter.");
    } else if (!cm.isQuestCompleted(MedalChallenge.VETERAN_HUNTER)) {
        cm.sendOk("Earn the title #bVeteran Hunter#k first.");
    } else if (!MedalChallenge.isFirst(cm.getPlayer(), LEGENDARY_HUNTER)) {
        cm.sendOk("There is someone who hunted more monsters than you this month.");
    } else if (!cm.canHold(LEGENDARY_HUNTER)) {
        cm.sendOk("Please make room in your Equip inventory and talk to me again.");
    } else {
        MedalChallenge.passOn(cm.getPlayer(), LEGENDARY_HUNTER);
        cm.gainItem(LEGENDARY_HUNTER, 1, false, true, MedalChallenge.getPeriod(LEGENDARY_HUNTER));
        cm.earnTitle("<" + MedalChallenge.getName(LEGENDARY_HUNTER) + "> has been awarded.");
        cm.sendOk("No one can trump your hunting skills!  You are the #bLegendary Hunter#k of this month.");
    }
    cm.dispose();
}

function withCommas(number) {
    var text = String(number);
    for (var at = text.length - 3; at > 0; at -= 3) {
        text = text.substring(0, at) + "," + text.substring(at);
    }
    return text;
}
