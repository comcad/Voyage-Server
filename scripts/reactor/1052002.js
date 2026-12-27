function act() {
    rm.sprayItems(true, 1, 500, 1000, 15);
    rm.getMap().dropLootOf(8830007, rm.getPlayer(), rm.getReactor().getPosition());    // Balrog's own treasure
}