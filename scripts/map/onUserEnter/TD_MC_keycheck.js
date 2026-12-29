// East Castle Tower: the key to the Wedding Hall, for whoever has beaten the three Yetis and came out without it
function start(ms) {
    if (!ms.isQuestStarted(2330) && !ms.isQuestCompleted(2330) || ms.isQuestCompleted(2332) || ms.haveItem(4032388)) {
        return;
    }
    if ([3300005, 3300006, 3300007].some(yeti => ms.getQuestProgressInt(2330, yeti) < 1)) {
        return;
    }
    if (!ms.canHold(4032388)) {
        ms.getPlayer().message("Please make room in your ETC inventory.");
        return;
    }
    ms.getPlayer().message("You have aquired a key to the Wedding Hall. King Pepe must have dropped it.");
    ms.gainItem(4032388, 1);
}
