// A spot to look into in the Mushroom Castle (quest 2314)
function enter(pi) {
    if (pi.isQuestStarted(2314) && pi.getQuestProgressInt(2314) == 0) {
        pi.setQuestProgress(2314, 1);
        pi.openNpc(1300014);
    }
    return false;
}
