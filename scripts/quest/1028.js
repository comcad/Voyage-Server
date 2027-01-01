// To Lith Harbor! (Shanks): on board for free

var status = -1;

function start(mode, type, selection) {
    if (mode < 1) {
        if (mode == 0) {
            qm.sendOk("Hmm... I guess you still have things to do here?");
        }
        qm.dispose();
        return;
    }
    status++;
    if (status == 0) {
        qm.sendYesNo("#b#p12000##k told me about you.  You want to go to #bVictoria Island#k to deliver a message for him, right?  Since it's a favor for him, I'll let you on board for free.  Do you want to leave now?");
    } else {
        qm.forceStartQuest();
        qm.warp(104000000, 0);
        qm.dispose();
    }
}
