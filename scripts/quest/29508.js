// Outstanding Citizen

const MedalChallenge = Java.type("client.MedalChallenge");

var status = -1;

function end(mode, type, selection) {
    if (mode < 1) {
        qm.dispose();
        return;
    }
    status++;
    const medal = MedalChallenge.medalOf(qm.getPlayer(), qm.getQuest());
    if (status == 0) {
        if (!MedalChallenge.report(qm.getPlayer(), qm.getQuest())) {
            qm.sendOk("You have to be married, be in a guild and have at least 1 Junior.  There are no time restrictions, so let me know when you think you're ready!");
            qm.dispose();
            return;
        }
        qm.sendNext("You are married, in a guild and a Senior to someone.  You are an active citizen!");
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
