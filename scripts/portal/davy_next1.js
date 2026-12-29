function enter(pi) {
    if (pi.getEventInstance().getProperty("marks") != "end") {
        pi.playerMessage(5, "The portal is currently sealed shut.");
        return false;
    }

    pi.playPortalSound();
    pi.getEventInstance().warpEventTeamToMapSpawnPoint(925100100, 925100200, 0);    // everyone who is here comes along
    return true;
}
