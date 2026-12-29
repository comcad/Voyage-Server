function enter(pi) {
    var map = pi.getMap();
    if ([9300123, 9300124, 9300125].some(mob => map.countMonster(mob) > 0)) {
        pi.playerMessage(5, "The portal is currently sealed shut.");
        return false;
    }

    pi.playPortalSound();
    pi.getEventInstance().warpEventTeamToMapSpawnPoint(925100200, 925100300, 0);    // everyone who is here comes along
    return true;
}
