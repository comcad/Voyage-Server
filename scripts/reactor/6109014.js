var trigger = "top left";
var flames = ["a1", "a2", "b1", "b2", "c1", "c2"];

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
