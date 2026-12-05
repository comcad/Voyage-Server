/*
 * Mr. Moneybags, in the Free Market Entrance: NX (cash for the Cash Shop) for mesos, for anyone, at 2,000 mesos a point.
 */
var RATE = 2000;
var status;

function start() {
    status = -1;
    action(1, 0, 0);
}

function action(mode, type, selection) {
    if (mode !== 1) {
        cm.dispose();
        return;
    }
    status++;
    if (status === 0) {
        var most = Math.floor(cm.getMeso() / RATE);
        if (most < 1) {
            cm.sendOk("I sell #bNX#k for mesos: #b" + RATE + " mesos#k a point. Come back when you have the mesos!");
            cm.dispose();
            return;
        }
        // (the box starts at a day's merchant permit, or what the mesos pay for; as many as the mesos pay for at most)
        cm.sendGetNumber("I sell #bNX#k for mesos: #b" + RATE + " mesos#k a point.\r\nYou have #b" + cm.getPlayer().getCashShop().getCash(1) + " NX#k. How many points would you like?", Math.min(most, 1700), 1, most);
    } else if (status === 1) {
        var n = selection, cost = n * RATE;
        if (n < 1 || cost > cm.getMeso()) {
            cm.sendOk("You don't have the mesos for that.");
            cm.dispose();
            return;
        }
        cm.gainMeso(-cost);
        cm.getPlayer().getCashShop().gainCash(1, n);
        cm.sendOk("Here you are: #b" + n + " NX#k for #b" + cost + " mesos#k.");
        cm.dispose();
    }
}
