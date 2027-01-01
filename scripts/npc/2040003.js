var status = 0;
var em;
var eim;

function sendBaseText() {
    cm.sendOk("Access is restricted to the public.");
    cm.dispose();
}

function start() {
    em = cm.getEventManager("q3239");
    if (em != null)
        eim = cm.getEventInstance();

    if (em == null) { // No event handler
        sendBaseText();
        return;
    }
    else if (eim == null && !cm.isQuestStarted(3239)) { // Not in instance, quest is not in progress
        sendBaseText();
        return;
    }

    if (eim == null) { // Not in instance
        cm.sendYesNo("Are you ready to enter #b#m922000000##k?");
    }
    else if (cm.isQuestStarted(3239) && cm.haveItem(4031092, 10)) { // All the parts found: he takes them right here
        if (!cm.canHold(2040704)) {
            cm.sendOk("Free a space on your USE inventory before receiving your prize.");
            cm.dispose();
            return;
        }
        cm.gainItem(4031092, -10);
        cm.gainItem([2040704, 2040705, 2040707, 2040708][Math.floor(Math.random() * 4)], 1);
        cm.gainExp(2700);
        cm.forceCompleteQuest(3239);
        cm.sendNext("Well done! You brought back all the #t4031092# that were missing. Here, take this scroll as a token of my gratitude...");
    }
    else { // Inside the instance
        cm.sendYesNo("Are you ready to leave this place?");
    }
}

function action(mode, type, selection) {
    if (mode < 1) {
        cm.dispose();
        return;
    }

    if (eim == null) { // Not in instance, ready to enter
        cm.removeAll(4031092); // This handling is done in the portal script and in the event end, just for legacy purposes here
        if (!em.startInstance(cm.getPlayer())) {
            cm.sendOk("Someone else is already gathering some parts for me. Please wait until the area is cleared.");
        }
    }
    else { // Inside the instance, ready to exit
        eim.removePlayer(cm.getPlayer()); // This will end the event and warp the player out
    }
    cm.dispose();
}