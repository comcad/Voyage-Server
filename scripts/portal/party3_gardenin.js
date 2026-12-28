function enter(pi) {
    if (!pi.isEventLeader()) {
        pi.playerMessage(5, "Only the leader of the party can decide to leave this room.");
        return false;
    } else if (!pi.haveItem(4001055, 1)) {
        pi.playerMessage(5, "The power of the Grass of Life is needed.");
        return false;
    }

    pi.playPortalSound();
    pi.getEventInstance().warpEventTeamToMapSpawnPoint(920010800, 920010100, 3);
    return true;
}
