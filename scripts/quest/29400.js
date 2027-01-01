// Title Challenge - Veteran Hunter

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
        qm.sendAcceptDecline("#v1142004# #e#b#t1142004##k\r\n\r\n - Time Limit 30 Days\r\n - Hunt 100,000 monsters that are higher level than you\r\n\r\n#nDo you want to test your skills to see if you're worthy of this title?");
    } else {
        qm.forceStartQuest();
        qm.sendOk("I'll give you 30 days to hunt 100,000 monsters that are higher level than you.  If you are level 120 or higher, hunt monsters that are level 120 or higher.  Remember that you have to come back and see me within the time limit in order for it to be approved.");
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
            qm.sendOk("You haven't hunted enough monsters yet.  Only monsters that are higher level than you count, and if you are level 120 or higher, monsters that are level 120 or higher.");
            qm.dispose();
            return;
        }
        qm.sendNext("You hunted 100,000 monsters within 30 days!  That's a great accomplishment.");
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
        qm.sendOk("On behalf of the God of Honor, I, Dalair, announce to the world that you are the owner of this honorable title.  If you want to try out for a new title, come back and see me any time.");
        qm.dispose();
    }
}
