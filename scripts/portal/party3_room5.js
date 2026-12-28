function count(pi, maps) {
    return maps.reduce((n, map) => n + pi.getEventInstance().getMapInstance(map).getCharacters().size(), 0);
}

// The leader goes first; the others only to where the leader is
function enter(pi) {
    if (pi.getEventInstance().getProperty("stage5") == "clear") {
        pi.playerMessage(5, "There is nothing left to do in this room.");
        return false;
    }

    if (pi.isEventLeader()) {
        pi.getEventInstance().dropMessage(6, "The leader of the party has entered the <Lounge>.");
    } else if (count(pi, [920010600, 920010601, 920010602, 920010603, 920010604]) == 0) {
        pi.playerMessage(5, "You can only enter the place your party leader is in.");
        return false;
    }

    pi.playPortalSound();
    pi.warp(920010600, 17);
    return true;
}
