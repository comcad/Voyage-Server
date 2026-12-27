function enter(pi) {
    var eim = pi.getEventInstance();

    if (eim.isEventCleared()) {
        if (pi.isEventLeader()) {
            pi.playPortalSound();
            eim.warpEventTeam(930000700);     // Ellin's Forest, where she thanks them and lets them out
            return true;
        } else {
            pi.playerMessage(5, "Wait for the leader to pass through the portal.");
            return false;
        }
    } else {
        pi.playerMessage(5, "Please eliminate the Poison Golem.");
        return false;
    }
}