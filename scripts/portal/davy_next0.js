function enter(pi) {
    var map = pi.getMap();
    if ([9300108, 9300109, 9300110, 9300111].some(mob => map.countMonster(mob) > 0)) {
        pi.playerMessage(5, "You must defeat all the monsters in this premise in order to move on to the next stage.");
        return false;
    }

    pi.playPortalSound();
    pi.warp(925100100, 0);
    return true;
}
