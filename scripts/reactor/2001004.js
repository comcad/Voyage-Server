// The storage's floor 3: the next Cellion is on floor 14
function act() {
    rm.mapMessage(5, "Cellion in Tower of Goddess has been summoned somewhere in the map.");
    rm.spawnMonster(9300040, 1, 140, -3126);

    // the last one has the statue's second piece (see the event)
    var last = rm.getMap().getAllMonsters().stream().filter(m => m.getId() == 9300040 && m.isAlive()).findFirst().orElse(null);
    if (last != null) {
        last.disableDrops();
        rm.getEventInstance().setProperty("lastCellion", "" + last.getObjectId());
    }
}
