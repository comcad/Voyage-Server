// Enjoy the Entitlement! (Captain Al): a total of 2,000 Rep, less than 500 of it left

function end(mode, type, selection) {
    const family = qm.getPlayer().getFamilyEntry();
    if (family != null && family.getTotalReputation() >= 2000 && family.getReputation() < 500) {
        qm.forceCompleteQuest();
        qm.sendOk("You accomplished all the missions!  You have the looks to become a great Senior.  Don't forget how important it is to support your Juniors and everyone in the Family.");
    } else {
        qm.sendOk("I want you to achieve a #rtotal Rep of 2,000 or above#k, and bring your #rcurrent Rep down to below 500#k.  Make sure to check your Rep level through the Family window.");
    }
    qm.dispose();
}
