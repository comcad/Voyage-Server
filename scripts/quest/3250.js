// Operation Strategy 3: A Cute Baby Bird (Ghosthunter Bob): an egg to raise with 30 Springy Worms

const TIMERS_EGG = 4220046;

var status = -1;

function start(mode, type, selection) {
    if (mode < 0) {
        qm.dispose();
        return;
    }
    if (mode == 0) {
        if (status == 2) {
            qm.sendOk("Hmm... guess you're not a huge fan of animals. But how? They're so cute... I'd even give them my hamburger.");
            qm.dispose();
            return;
        }
        status -= 2;
    }
    status++;
    if (status == 0) {
        qm.sendNext("Wow! I fed this one, this one... did I feed this one? No! I haven't fed the 3rd one yet! Here, have some food. Hehehe~it fills my appetite to just see them eat... Oh, are you here?");
    } else if (status == 1) {
        qm.sendNextPrev("Pheeeew... I've been running around all day. Some researchers have said that #o5220003#s, though they've undergone changes under the management of Papulatus, can become cute, obedient birds when you tame them. Since all the monsters have been wiped out, I've decided to raise birds with all the time in my hands.");
    } else if (status == 2) {
        qm.sendYesNo("But it's so much work to raise not just one, but ten birds at once... not to mention how hard it is to find food to feed all of them. Well, they're much too cute, though. Would you like to raise one?");
    } else if (status == 3) {
        if (!qm.haveItem(TIMERS_EGG)) {
            if (!qm.canHold(TIMERS_EGG)) {
                qm.sendOk("Please make room in your ETC inventory and talk to me again.");
                qm.dispose();
                return;
            }
            qm.gainItem(TIMERS_EGG, 1);
        }
        qm.forceStartQuest();
        qm.sendNext("Here, I'll give you one. Please take good care of it. You can feed them #b#t4031992##k that feed off of monsters at the Clocktower.");
    } else if (status == 4) {
        qm.sendPrev("#o5220003#s must be returned to their original habitat when full-fledged, so bring the #o5220003# back to me #bwhen it's fully grown#k. I'll be counting on you.");
    } else {
        qm.dispose();
    }
}

function end(mode, type, selection) {
    if (qm.haveItem(TIMERS_EGG) && qm.getQuestProgressInt(3250, 7067) >= 3000) {
        qm.gainItem(TIMERS_EGG, -1);
        qm.gainFame(11);
        qm.forceCompleteQuest();
        qm.sendOk("Oh, the #o5220003# is all grown up!  You took really good care of it.  I'll return it to its original habitat.  Be well, bird.");
    }
    qm.dispose();
}
