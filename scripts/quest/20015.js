// Greetings From the Young Empress (Cygnus)

const NOBLESSE_MEDAL = 1142065;

var status = -1;

function start(mode, type, selection) {
    if (mode < 1) {
        qm.dispose();
        return;
    }
    status++;
    if (status == 0) {
        qm.sendNext("Ah, you've come... this is exhilarating. I am grateful for your decision to become a Cygnus Knight. I have been waiting a long time for someone like you. Someone that is courageous enough to face the Black Mage and not flinch...");
    } else if (status == 1) {
        qm.sendNext("The battle against the evil nature of the Black Mage who wants to swallow up Maple World as a whole, the cunning nature of his disciples, and the physical battle against the crazy monsters will await you. There will also come a time where even you may turn against yourself into an enemy and torment you ...");
    } else {
        if (!qm.haveItemWithId(NOBLESSE_MEDAL, true)) {
            if (!qm.canHold(NOBLESSE_MEDAL)) {
                qm.sendOk("Please make room in your Equip inventory and talk to me again.");
                qm.dispose();
                return;
            }
            qm.gainItem(NOBLESSE_MEDAL, 1);
        }
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.sendOk("But I won't worry about that. I am confident that you will be able to fight through all that and protect Maple World from the Black Mage. Of course, you'll have to become a bit stronger than you are right now, right?");
        qm.dispose();
    }
}
