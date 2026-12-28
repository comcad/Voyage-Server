function count(pi, maps) {
    return maps.reduce((n, map) => n + pi.getEventInstance().getMapInstance(map).getCharacters().size(), 0);
}

// The leader goes first; the others only to where the leader is
function enter(pi) {
    if (pi.isEventLeader()) {
        pi.getEventInstance().dropMessage(6, "The leader of the party has entered the <Room of Darkness>.");
    } else if (count(pi, [920011000]) == 0) {
        pi.playerMessage(5, "You can only enter the place your party leader is in.");
        return false;
    }

    pi.playPortalSound();
    pi.warp(920011000, 1);
    return true;
}
