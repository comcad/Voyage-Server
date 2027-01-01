// Title Challenge - Donation King (special title of each town: the most mesos given in a month)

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
        qm.sendAcceptDecline("#v1142014# #e#b#t1142014##k\r\n\r\n - Special Title\r\n - Time Limit 1 Hour\r\n - Donate the most mesos to a town\r\n\r\n#nDo you want to test your skills to see if you're worthy of this title?");
    } else {
        qm.forceStartQuest();
        qm.sendOk("I'll give you one hour.  Put your donation into the Donation Box next to me, in the town you want to represent, and then talk to me there.  At the beginning of each month, the donation record of every town is reset.");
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
            qm.sendOk(MedalChallenge.hasDonated(qm.getPlayer()) ? "Someone has donated more to this town than you." : "Did you make a donation?");
            qm.dispose();
            return;
        }
        qm.sendNext("Nobody has donated more to this town than you!");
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
