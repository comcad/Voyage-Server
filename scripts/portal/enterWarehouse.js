// The library of the camp: once the key is handed over, the Gentleman of the Black Wings is at the Seal Stone
function enter(pi) {
    if (pi.isQuestCompleted(21751) && pi.getQuestStatus(21753) == 0) {
        var map = pi.getWarpMap(300000011);
        if (pi.getQuestProgressInt(21753, 21764) == 0) {
            pi.setQuestProgress(21753, 21764, 1);
            pi.playerMessage(5, "The Seal Stone is gone. The Gentleman of the Black Wings has taken it!");
        }
    }
    pi.playPortalSound();
    pi.warp(300000011, 0);
    return true;
}
