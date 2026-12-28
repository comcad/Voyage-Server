function enter(pi) {
    if (pi.getEventInstance().getProperty("marks") != "end") {
        pi.playerMessage(5, "The portal is currently sealed shut.");
        return false;
    }

    pi.playPortalSound();
    pi.warp(925100200, 0);
    return true;
}
