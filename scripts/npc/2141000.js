/* Kirston
 *
 * Twilight of the Gods (270050100)
 *
 * Accepting what he says brings Pink Bean and his guardians, and the hour to beat them starts.
 */
function start() {
    cm.sendAcceptDecline("If only I had the Mirror of Goodness then I can re-summon the Black Wizard! \r\nWait! something's not right! Why is the Black Wizard not summoned? Wait, what's this force? I feel something... totally different from the Black Wizard Ahhhhh!!!!! \r\n\r\n #b(Places a hand on the shoulder of Kirston.)");
}

function action(mode, type, selection) {
    var eim = cm.getEventInstance();
    if (mode == 1 && eim != null) {
        eim.schedule("summon", 0);
    }
    cm.dispose();
}
