// The Gifted Carnivalian (special title: the highest victory rate in the 2nd Monster Carnival)

const MedalChallenge = Java.type("client.MedalChallenge");

var status = -1;

function start(mode, type, selection) {
    if (mode < 0) {
        qm.dispose();
        return;
    }
    if (mode == 0) {
        qm.sendOk("Come back when you're ready.");
        qm.dispose();
        return;
    }
    status++;
    if (status == 0) {
        qm.sendAcceptDecline("#v1142078# #e#b#t1142078##k\r\n\r\n - Have the highest victory rate in the 2nd Monster Carnival\r\n\r\n#nDo you want to test your skills to see if you're worthy of this title?");
    } else {
        qm.forceStartQuest();
        qm.sendOk("Talk to me again when you think you are the best.");
        qm.dispose();
    }
}

function end(mode, type, selection) {
    if (mode < 1) {
        qm.dispose();
        return;
    }
    status++;
    const medal = MedalChallenge.medalOf(qm.getPlayer(), qm.getQuest());
    if (status == 0) {
        if (!MedalChallenge.report(qm.getPlayer(), qm.getQuest())) {
            qm.sendOk("There is someone with a higher victory rate in the 2nd Monster Carnival than you.");
            qm.dispose();
            return;
        }
        qm.sendNext("You have the highest victory rate in the 2nd Monster Carnival!");
    } else if (status == 1) {
        if (!qm.canHold(medal)) {
            qm.sendOk("Please make room in your Equip inventory and talk to me again.");
            qm.dispose();
            return;
        }
        // asked again: someone else can have been faster
        if (!MedalChallenge.report(qm.getPlayer(), qm.getQuest())) {
            qm.dispose();
            return;
        }
        MedalChallenge.passOn(qm.getPlayer(), medal);
        qm.gainItem(medal, 1, false, true, MedalChallenge.getPeriod(medal));
        qm.forceCompleteQuest();
        qm.earnTitle("<" + MedalChallenge.getName(medal) + "> has been awarded.");
        qm.sendOk("This medal is yours, until someone does better than you!");
        qm.dispose();
    }
}
