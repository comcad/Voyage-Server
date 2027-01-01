// The pipe in Magatia's square: to Yulete's hidden lab, for those who made peace with him
function enter(pi) {
    if (!pi.isQuestCompleted(7770)) {
        pi.playerMessage(5, "This pipe seems too dark to venture inside.");
        return false;
    }
    if (pi.getQuestProgressInt(3365, 7072) == 0 && pi.getQuestStatus(3365) == 0) {
        pi.setQuestProgress(3365, 7072, 1);
    }
    pi.playPortalSound();
    pi.warp(926130000, "out00");
    return true;
}
