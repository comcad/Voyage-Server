function enter(pi) {
    if (!pi.getEventInstance().invokeScriptFunction("enterServants", pi.getEventInstance(), pi.getPlayer(), 925100202)) {
        pi.playerMessage(5, "This portal has been closed due to excessive time spent here.");
        return false;
    }

    pi.playPortalSound();
    pi.warp(925100202, 0);
    return true;
}
