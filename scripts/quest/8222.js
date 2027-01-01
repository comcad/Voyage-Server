// The Brewing Storm (Lukan): 10 Stormbreaker Badges

const BADGE = 4032006;

var status = -1;

function start(mode, type, selection) {
    if (mode < 1) {
        if (mode == 0) {
            qm.sendOk("Then leave me be, traveler.");
        }
        qm.dispose();
        return;
    }
    status++;
    if (status == 0) {
        qm.sendNext("Halt!  I am #bLukan de Vrisien#k.  Do you know anything about the #bStormbreakers#k, the warriors who wander this forest?");
    } else if (status == 1) {
        qm.sendAcceptDecline("My armor looks like theirs?  I will say nothing about that until you prove you are not in league with them.  Defeat the Stormbreakers and bring me #b10 of their badges#k.  Do you accept my challenge?");
    } else {
        qm.forceStartQuest();
        qm.sendOk("Then you are honor-bound to bring me #b10 Stormbreaker Badges#k.  Return when you have acquired all of them.");
        qm.dispose();
    }
}

function end(mode, type, selection) {
    if (mode < 1) {
        qm.dispose();
        return;
    }
    status++;
    if (status == 0) {
        qm.sendNext("You brought all 10 badges!  You are no friend of the Stormbreakers, then.  I am a #bStormcaster Knight#k from Crimsonwood Keep.");
    } else {
        if (qm.haveItem(BADGE, 10)) {
            qm.gainItem(BADGE, -10);
            qm.gainExp(85000);
            qm.forceCompleteQuest();
            qm.sendOk("What?  Crimsonwood Keep is ancient history, and Masteria was lost for a millennium?  Then this is not my time... Strange things are brewing indeed.");
        }
        qm.dispose();
    }
}
