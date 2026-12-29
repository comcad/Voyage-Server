// Spiegelmann, before the fields of the 2nd Monster Carnival

const FIRST = false;

var state = "start";
var field, waiting;

function start() {
    signUp();
}

function action(mode, type, selection) {
    if (state == "confirm" && mode >= 0) {
        confirmField(mode == 1);
    } else if (state == "fields" && mode == 1) {
        pickField(selection);
    } else {
        cm.dispose();
    }
}

function signUp() {
    if (!cm.isLeader()) {
        cm.sendOk("The party leader can make a request to join the Monster Carnival.");
        cm.dispose();
        return;
    }
    var no = cm.whyNotCPQ(FIRST);
    if (no != null) {
        cm.sendOk(no);
        cm.dispose();
        return;
    }
    state = "fields";
    cm.sendCPQFields(FIRST);
}

function pickField(selection) {
    field = selection;
    waiting = cm.isCPQFieldWaiting(FIRST, field);
    var no = cm.whyNotCPQField(FIRST, field);
    if (no != null) {
        cm.sendOk(no);
        cm.dispose();
        return;
    }
    state = "confirm";
    if (waiting) {
        cm.sendAcceptDecline(cm.getCPQWaitingParty(FIRST, field) + "\r\n\r\nWould you like to battle this party at the Monster Carnival?");
    } else {
        cm.sendYesNo("Do you want to create a #bCarnival Field#k? Once the Carnival Field is open, you may accept invitations from other parties for #b3 minutes#k. Once you accept an invitation, the opposing party will automatically enter the Carnival Field.");
    }
}

function confirmField(yes) {
    if (!yes) {
        cm.sendOk(waiting ? "Why? Are you afraid to battle this party? You should pursue a party closer to your level to face off against next time." : "Think carefully before making the decision. Let me know when you are ready.");
    } else if (waiting) {
        cm.challengeCPQ(FIRST, field);
    } else {
        cm.enterCPQLobby(FIRST, field);
    }
    cm.dispose();
}
