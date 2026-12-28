function count(pi, maps) {
    return maps.reduce((n, map) => n + pi.getEventInstance().getMapInstance(map).getCharacters().size(), 0);
}

// Only the leader leaves a room, and takes everyone along
function enter(pi) {
    if (!pi.isEventLeader()) {
        pi.playerMessage(5, "Only the leader of the party can decide to leave this room.");
        return false;
    }

    const rooms = {
        920010200: [4, "Walkway"],
        920010300: [12, "Storage"],
        920010400: [5, "Lobby"],
        920010500: [13, "Sealed Room"],
        920010600: [15, "Lounge"],
        920010700: [14, "On the Way Up"],
        920011000: [16, "Room of Darkness"]
    };
    var map = pi.getMapId(), room = rooms[map];

    if (map == 920010600 && count(pi, [920010601, 920010602, 920010603, 920010604]) > 0) {
        pi.playerMessage(5, "Someone of your party is still in one of the rooms, so you can't leave.");
        return false;
    }

    pi.playPortalSound();
    pi.getEventInstance().dropMessage(6, "The leader of the party has left the <" + room[1] + ">.");
    pi.getEventInstance().warpEventTeamToMapSpawnPoint(920010100, room[0]);
    return true;
}
