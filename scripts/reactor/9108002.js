function act() {
    var eim = rm.getEventInstance();
    if (eim != null) {
        var react = rm.getReactor().getMap().getReactorByName("fullmoon");
        var stage = parseInt(eim.getProperty("stage")) + 1;
        var newStage = stage.toString();
        eim.setProperty("stage", newStage);
        react.forceHitReactor(react.getState() + 1);
        if (eim.getProperty("stage") === "6") {
            rm.mapMessage(6, "Protect the Moon Bunny!!!");
            var map = eim.getMapInstance(rm.getReactor().getMap().getId());
            map.allowSummonState(true);
            map.spawnMonsterOnGroundBelow(9300061, -183, -433);
            map.startMapEffect("Protect the Moon Bunny that's pounding the mill, and gather up 10 Moon Bunny's Rice Cakes!", 5120016, 20000);
        }
    }
}