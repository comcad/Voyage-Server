// Noblesse: the medal for the quest "Greetings From the Young Empress" (20015)

const MEDAL = 1142065;

function start(mode, type, selection) {
    if (qm.haveItemWithId(MEDAL, true) || qm.canHold(MEDAL)) {
        if (!qm.haveItemWithId(MEDAL, true)) {
            qm.gainItem(MEDAL, 1);
        }
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.earnTitle("<" + qm.getMedalName() + "> has been awarded.");
    }
    qm.dispose();
}
