// Karcasa of the Desert (The Rememberer): he sends you to Karcasa

var status = -1;

function start(mode, type, selection) {
    if (mode < 1) {
        if (mode == 0) {
            qm.sendOk("Hmmm… I don't know if I've told you this, but at your level, it might be easier to level-up around the desert. It's your choice, though…");
        }
        qm.dispose();
        return;
    }
    status++;
    if (status == 0) {
        qm.sendYesNo("Okay, I think I know what to do now. I'll send you to #bKarcasa#k right now. The only problem is that he's…quite the salesman. You'll know what I mean. Do you want to go over to see him right now?");
    } else if (status == 1) {
        qm.forceStartQuest();
        qm.sendNext("Alright, now head over to see #bKarcasa#k and ask him about Mushroom Castle. Again, thank you for helping me out with my research!");
    } else {
        qm.warp(260010600, 0);
        qm.dispose();
    }
}
