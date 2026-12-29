var trigger = "bottom left";
var flames = ["g1", "g2", "h1", "h2", "i1", "i2"];

function setFlames(state) {   // 1 burning, 2 out
    var map = rm.getReactor().getMap();
    for (var i = 0; i < flames.length; i++) {
        map.moveEnvironment(flames[i], state);
    }
}

function touch() {
    var map = rm.getReactor().getMap();
    map.broadcastStringMessage(6, "The " + trigger + " flame trigger has been turned off.");
    if (rm.getReactor().countTouching() == 1) {
        setFlames(2);
    }
}

function untouch() {
    var map = rm.getReactor().getMap();
    map.broadcastStringMessage(6, "The " + trigger + " flame trigger has been turned on.");
    if (rm.getReactor().countTouching() == 0) {
        setFlames(1);
    }
}
