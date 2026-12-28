// Lord Pirate's treasure chest: item (0: mesos), how many, chance in a million. Each one opened makes him angrier.
function act() {
    var eim = rm.getEventInstance();
    eim.setIntProperty("openedChests", eim.getIntProperty("openedChests") + 1);

    rm.dropFrom(Java.to([
        2040001, 1, 70000,
        2040002, 1, 70000,
        2040704, 1, 30000,
        2040705, 1, 30000,
        2000002, 1, 150000,
        2000006, 1, 150000,
        2020013, 1, 150000,
        2020014, 1, 150000,
        2020015, 1, 150000,
        4004004, 1, 50000,
        2022131, 1, 600000,
        2022131, 1, 600000,
        2022131, 1, 600000,
        2022131, 1, 600000,
        2022131, 1, 600000,
        2000003, 1, 300000,
        2000002, 1, 150000,
        2000002, 1, 150000,
        2000002, 1, 150000,
        2000002, 1, 150000,
        2000006, 1, 150000,
        2000006, 1, 150000,
        2000003, 1, 300000,
        2000003, 1, 300000,
        0, 200, 400000,
        0, 200, 400000,
        0, 200, 400000,
        0, 300, 400000,
        0, 300, 400000,
        0, 300, 400000
    ], "int[]"));
    rm.dropItems();     // his treasures, for those on the quest
}
