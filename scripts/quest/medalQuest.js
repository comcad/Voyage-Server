/**
 * Medal quests without a script of their own: the title is written down for a player who has its medal.
 *
 * @author Arnah, Ronan
 */

function start(mode, type, selection) {
    record();
}

function end(mode, type, selection) {
    record();
}

function record() {
    if (qm.haveItemWithId(Java.type("server.quest.Quest").getInstance(qm.getQuest()).getMedalRequirement(), true)) {
        qm.forceStartQuest();
        qm.forceCompleteQuest();
        qm.earnTitle("<" + qm.getMedalName() + "> has been awarded.");
    }
    qm.dispose();
}
