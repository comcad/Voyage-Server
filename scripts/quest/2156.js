// A rainbow snail shell that makes wishes come true!? (Pia)

const RAINBOW_SHELL = 2210006;

var status = -1;

function end(mode, type, selection) {
    if (mode < 1) {
        qm.dispose();
        return;
    }
    status++;
    if (status == 0) {
        if (!qm.haveItem(RAINBOW_SHELL)) {
            qm.sendOk("You don't have the #b#t2210006##k yet?  Defeat #rMano#k in the thicket around the beach and bring it back to me.");
            qm.dispose();
            return;
        }
        qm.sendNext("Is that the #b#t2210006##k?  Great!  Now my wish will come true... Huh?  W-what's happening?!  I'm turning into a snail!");
    } else {
        if (qm.haveItem(RAINBOW_SHELL)) {
            qm.gainItem(RAINBOW_SHELL, -1);
            qm.gainExp(7500);
            qm.gainMeso(30000);
            qm.gainFame(3);
            qm.forceCompleteQuest();
            qm.sendOk("Phew... I'm back.  So it doesn't make wishes come true at all, it turns people into snails.  I won't believe in rumors anymore...");
        }
        qm.dispose();
    }
}
