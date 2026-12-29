/* Tristan's Successor: stop Balrog from reviving 200 times (event/BalrogBattle counts) */
const times = 200;
const medal = 1142079;

function end(mode, type, selection) {
    var stopped = qm.getQuestProgressInt(2244);
    if (stopped < times) {
        qm.sendOk("Your job is to stop Balrog from reviving. If you can stop him " + times + " times, you will be known as a true warrior of Maple World. So far you have stopped him #b" + stopped + "#k times.");
    } else if (!qm.canHold(medal)) {
        qm.sendOk("Please make room in your Equip inventory first.");
    } else {
        qm.gainItem(medal, 1);
        qm.gainExp(6800);
        qm.forceCompleteQuest();
        qm.sendOk("Upon preventing Balrog's revival " + times + " times, you have been named #bTristan's Successor#k.");
    }
    qm.dispose();
}
