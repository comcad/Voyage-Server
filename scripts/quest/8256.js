// Lost Spirits, the second part (Adonis)

var status = -1;

function start(mode, type, selection) {
    if (mode < 1) {
        qm.dispose();
        return;
    }
    status++;
    if (status == 0) {
        qm.sendNext("With a relic of the old town and a #bZakum Diamond#k, I can perform a Liberation Ritual.  It frees the soul by transferring its power into the relic, and you can wear the enchanted item in battle.");
    } else {
        qm.forceStartQuest();
        qm.sendOk("Only thing is, Zakum Diamonds only come from one place: #rZakum#k himself.  This won't be easy.");
        qm.dispose();
    }
}
