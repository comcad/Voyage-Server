function start(ms) {
    if (ms.getJobId() == 1000 && ms.getLevel() >= 10) {
        ms.unlockUI();
        // who was shown the five paths before the leaders' quests opened with it
        if (ms.isQuestCompleted(20020) && !ms.isQuestCompleted(20100)) {
            ms.forceCompleteQuest(20100);
        }
    }
}