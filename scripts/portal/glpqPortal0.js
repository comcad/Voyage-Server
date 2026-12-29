function enter(pi) {
    if (pi.getEventInstance().getIntProperty("glpq1") == 0) {
        pi.playerMessage(5, "Speak to the one known as Jack Barricade.");
        return false;

    } else {
        pi.playPortalSound();
        pi.warp(610030200, 0);
        return true;
    }
}

