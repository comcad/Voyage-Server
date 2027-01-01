// What you see at the barrier (106020300) and at the castle wall (106020500)
function start() {
    if (cm.getMapId() == 106020300 && cm.isQuestStarted(2314)) {
        cm.sendOk("The barrier is a powerful force of magic.  It cannot be broken through by hand.  I should report this to the #bSecretary of Domestic Affairs#k.", 2);
    } else if (cm.getMapId() == 106020500 && cm.isQuestStarted(2322)) {
        cm.sendOk("Thorny vines cover the whole castle wall.  It won't be easy to get past them.  I should report this to the #bSecretary of Domestic Affairs#k.", 2);
    }
    cm.dispose();
}
