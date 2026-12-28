function count(pi, maps) {
    return maps.reduce((n, map) => n + pi.getEventInstance().getMapInstance(map).getCharacters().size(), 0);
}

// The leader goes first; the others only to where the leader is
function enter(pi) {
    if (pi.getEventInstance().getProperty("stage4") == "clear") {
        pi.playerMessage(5, "There is nothing left to do in this room.");
        return false;
    }

    if (pi.isEventLeader()) {
        pi.getEventInstance().dropMessage(6, "The leader of the party has entered the <Sealed Room>.");
    } else if (count(pi, [920010500]) == 0) {
        pi.playerMessage(5, "You can only enter the place your party leader is in.");
        return false;
    }

    pi.playPortalSound();
    pi.warp(920010500, 3);
    return true;
}
