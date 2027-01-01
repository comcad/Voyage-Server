// A spot to look into in the Mushroom Castle (quest 2322)
function enter(pi) {
    if (pi.isQuestStarted(2322) && pi.getQuestProgressInt(2322) == 0) {
        pi.setQuestProgress(2322, 1);
        pi.openNpc(1300014);
    }
    return false;
}
