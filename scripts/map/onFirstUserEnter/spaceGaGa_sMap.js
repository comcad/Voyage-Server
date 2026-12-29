function start(ms) {
    ms.getPlayer().resetEnteredScript();
    // the one rescued last time makes room
    ms.getPlayer().getMap().killAllMonsters();
    ms.spawnMonster(9300331, -28, 0);
}  