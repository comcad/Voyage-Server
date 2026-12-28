// A jail's storage; the better one once all its Lucidas are gone
function enter(pi) {
    var cleared = pi.getMap().countMonster(9300044) == 0;

    pi.playPortalSound();
    pi.warp(pi.getMapId() + (cleared ? 2 : 1), 1);
    return true;
}
