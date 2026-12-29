function touch() {
    var eim = rm.getEventInstance();
    if (eim == null || eim.getIntProperty("glpq_s") != 0) {
        return;
    }

    if (rm.getReactor().countTouching() >= 5) {
        eim.setIntProperty("glpq_s", 1);
        rm.mapMessage(6, "All stirges have disappeared.");
        rm.getMap().killAllMonsters();
    }
}

function untouch() {}
