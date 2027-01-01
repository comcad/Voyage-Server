// Donation Box, next to Dalair: what is given here counts for the title Donation King (quest 29503)

const MedalChallenge = Java.type("client.MedalChallenge");

var status = -1, mesos = 0;

function start() {
    action(1, 0, 0);
}

function action(mode, type, selection) {
    const town = MedalChallenge.getTownName(cm.getMapId());
    if (mode < 1 || town == null) {
        cm.dispose();
        return;
    }
    status++;
    if (status == 0) {
        if (!cm.isQuestStarted(29503)) {
            cm.sendOk("This is the donation box of #b" + town + "#k.  Talk to #bDalair#k if you want to try out for the title #bDonation King#k.");
            cm.dispose();
        } else if (cm.getMeso() < 1) {
            cm.sendOk("You don't have any mesos to donate.");
            cm.dispose();
        } else {
            cm.sendGetNumber("How many mesos do you want to donate to #b" + town + "#k?", 1, 1, cm.getMeso());
        }
    } else if (status == 1) {
        mesos = selection;
        cm.sendYesNo("Do you want to donate #b" + cm.numberWithCommas(mesos) + "#k mesos to #b" + town + "#k?  You won't get them back.");
    } else {
        cm.sendOk(MedalChallenge.donate(cm.getPlayer(), mesos)
            ? "Thank you for your donation to #b" + town + "#k.  Talk to #bDalair#k to find out whether the title is yours."
            : "The donation could not be made.");
        cm.dispose();
    }
}
