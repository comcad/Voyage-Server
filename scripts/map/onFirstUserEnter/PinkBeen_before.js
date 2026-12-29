/* Kirston stands before the throne until somebody lets him call (npc 2141000). */
function start(ms) {
    const Point = Java.type('java.awt.Point');
    ms.getPlayer().resetEnteredScript();
    var eim = ms.getEventInstance();
    if (eim != null && eim.getProperty("summoned") == null && !ms.getMap().containsNPC(2141000)) {
        ms.spawnNpc(2141000, new Point(-190, -42), ms.getMap());
    }
}
