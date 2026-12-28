function count(pi, maps) {
    return maps.reduce((n, map) => n + pi.getEventInstance().getMapInstance(map).getCharacters().size(), 0);
}

// One at a time
function enter(pi) {
    if (count(pi, [920010910, 920010911, 920010912]) > 0) {
        pi.playerMessage(5, "Someone is already inside.");
        return false;
    }

    pi.playPortalSound();
    pi.warp(920010910, 1);
    return true;
}
