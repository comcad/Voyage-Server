// Title Challenge - Celebrity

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
        qm.sendAcceptDecline("#v1142003# #e#b#t1142003##k\r\n\r\n - Time Limit 30 Days\r\n - Raise Popularity by 1,000\r\n\r\n#nDo you want to test your skills to see if you're worthy of this title?");
    } else {
        qm.forceStartQuest();
        qm.sendOk("I'll give you 30 days to raise your popularity by 1,000.  After you do that, come back and see me.  Remember that you have to come back and see me within the time limit in order for it to be approved.");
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
            qm.sendOk("In order to earn the Celebrity title, you must raise 1,000 popularity points within a given time.  If you think that's too hard, why don't you quit and try for another title? ");
            qm.dispose();
            return;
        }
        qm.sendNext("You raised your popularity by 1,000 within 30 days!  That's a great accomplishment.");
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
