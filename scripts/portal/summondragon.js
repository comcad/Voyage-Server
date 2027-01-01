/**
 * Nine Spirit's nest: whoever stands on it with the egg puts it down. Struck after that, it hatches.
 */
function enter(pi) {
    const nest = pi.getMap().getReactorByName("dragonBaby");
    if (nest == null || nest.getState() != 0 || !pi.haveItem(4001094)) {
        return false;
    }

    pi.gainItem(4001094, -1);
    nest.forceHitReactor(1);
    pi.playerMessage(5, "The Egg of Nine Spirit, which was comfortably nested, has emitted a mysterious light and has returned to its nest.");
    return true;
}
