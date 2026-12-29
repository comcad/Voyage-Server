/* Deep Place of Temple - Forgotten Twilight: whoever was sent to look after the Mirror of the Goddess (3522, for
 * Knights 3538) has been here. */
function start(ms) {
    [3522, 3538].filter(quest => ms.isQuestStarted(quest)).forEach(quest => ms.setQuestProgress(quest, 7402, 1));
}
