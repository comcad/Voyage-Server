function enter(pi) {
    var eim = pi.getEventInstance();
    if (eim != null) {
        pi.playPortalSound();
        pi.warp(610030300, 0);

        if (eim.getIntProperty("glpq3") < 5 || eim.getIntProperty("glpq3_p") < 5) {
            if (eim.getIntProperty("glpq3_p") == 5) {
                pi.mapMessage(6, "Not all Sigils have been activated yet. Make sure they have all been activated to proceed to the next stage.");
            } else {
                var passed = "glpq3_p" + pi.getPlayer().getId();   // each adventurer counts once
                if (eim.getProperty(passed) != null) {
                    return true;
                }
                eim.setProperty(passed, "1");
                eim.setIntProperty("glpq3_p", eim.getIntProperty("glpq3_p") + 1);
                pi.mapMessage(6, "The " + ["first", "second", "third", "fourth", "fifth"][eim.getIntProperty("glpq3_p") - 1] + " adventurer has passed!");

                if (eim.getIntProperty("glpq3") == 5 && eim.getIntProperty("glpq3_p") == 5) {
                    pi.mapMessage(6, "The required amount of adventurers have passed. The Antellion grants access to the next stage. Proceed!");

                    eim.showClearEffect(610030300, "3pt", 2);
                    eim.giveEventPlayersStageReward(3);
                }
            }
        } else {
            pi.getPlayer().dropMessage(6, "The portal at the bottom has already been opened! Proceed there!");
        }

        return true;
    }

    return false;
}