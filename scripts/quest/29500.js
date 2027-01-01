// Title Challenge - Maple Idol Star (special title: the most popular player of the world)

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
        if (MedalChallenge.isTriedThisMonth(qm.getPlayer(), qm.getQuest())) {
            qm.sendOk("You can only try out for this title once a month.  Come back next month.");
            qm.dispose();
            return;
        }
        qm.sendAcceptDecline("#v1142006# #e#b#t1142006##k\r\n\r\n - Special Title\r\n - Be the most popular Mapler\r\n\r\n#nDo you want to test your skills to see if you're worthy of this title?");
    } else {
        qm.forceStartQuest();
        qm.sendOk("I wish you the best.  There isn't a specific time limit, so whenever you think you're ready, come back and see me.  Also, you should know that unless you complete or quit this quest first, you won't be able to try out for another title.");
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
            qm.sendOk("There is someone who is more popular than you.  Only the most beloved Mapler can be the owner of this title.");
            qm.dispose();
            return;
        }
        qm.sendNext("You are the most popular person in Maple World!");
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
