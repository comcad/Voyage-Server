function enter(pi) {
    if (pi.getPlayer().getJob().getJobNiche() == 2) {
        pi.playPortalSound();
        pi.warp(pi.getEventInstance().getIntProperty("glpq5_mage"), 0);
        return true;
    } else {
        pi.playerMessage(5, "Only mages may enter this portal.");
        return false;
    }
}