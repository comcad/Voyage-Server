function start() {
    if (!cm.isQuestStarted(6192)) {
        leave();
        return;
    }
    cm.sendNext("Thank you for guarding me. I could do my mission thanks to you. Talk to me when you're out.");
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
        return;
    }
    if (!cm.haveItem(4031495)) {
        if (!cm.canHold(4031495)) {
            cm.sendOk("You're not given items as there's no blank in Others box. Make a blank and talk to me again.");
            cm.dispose();
            return;
        }
        cm.gainItem(4031495, 1);
    }
    leave();
}

function leave() {
    cm.warp(211000001, 0);
    cm.dispose();
}
