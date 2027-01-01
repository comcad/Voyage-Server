function enter(pi) {
    const eim = pi.getEventInstance();
    if (eim != null && !eim.getEm().getIv().invokeFunction("guarded", eim)) {
        pi.playerMessage(5, "Tylus was not guarded yet.");
        return false;
    }

    pi.playPortalSound();
    pi.warp(921100301, 0);
    return true;
}
