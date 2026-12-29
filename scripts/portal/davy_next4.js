function enter(pi) {
    var map = pi.getMap();
    if ([9300120, 9300121, 9300122, 9300126].some(mob => map.countMonster(mob) > 0)
        || [1, 2, 3, 4].some(door => map.getReactorByName("sMob" + door).getState() != 1)) {
        pi.playerMessage(5, "The portal is currently sealed shut.");
        return false;
    }

    pi.playPortalSound();
    pi.getEventInstance().warpEventTeamToMapSpawnPoint(925100400, 925100500, 0);    // everyone who is here comes along
    return true;
}
