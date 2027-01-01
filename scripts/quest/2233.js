// Raise the Rep! (Captain Al): 1,000 Rep

function end(mode, type, selection) {
    const family = qm.getPlayer().getFamilyEntry();
    if (family != null && family.getTotalReputation() >= 1000) {
        qm.forceCompleteQuest();
        qm.sendOk("You reached #r1,000 Reps#k!  You have to thank the Juniors that helped you get there.");
    } else {
        qm.sendOk("You haven't reached #r1,000 Reps#k yet.  Provide as much support as you can to have your Juniors gain EXP and level up.  You can check your Rep through the #rFamily window#k.");
    }
    qm.dispose();
}
