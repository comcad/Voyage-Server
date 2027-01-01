// The end of the Field of Wolves: the run with the wolf is done (Scadur's Advice)
function enter(pi) {
    if (pi.isQuestStarted(21610)) {
        pi.setQuestProgress(21610, 21619, 0);
    }
    pi.playPortalSound();
    pi.warp(211050000, 0);
    return true;
}
