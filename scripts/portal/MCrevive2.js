/*
 [CelticMS] Monster Carnival Reviving Field 1
 */

function enter(pi) {
    pi.playPortalSound();
    if (pi.getPlayer().getMonsterCarnival() == null) {
        pi.warp(980000010, 0);     // the match is over
    } else {
        pi.warp(pi.getMapId() - 1, pi.getPlayer().getTeam() == 0 ? "red_revive" : "blue_revive");
    }
    return true;
}
