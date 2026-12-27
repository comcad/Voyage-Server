// The banner across the top of the screen when a party first enters a room of the Magatia party quest (Juliet's side) (20 seconds)
const messages = {
    926110000: "Please find the hidden door by investigating the Lab!",
    926110001: "Please defeat all the monsters in the dark passageway!",
    926110100: "Please defeat the monster and fill the broken beaker with the liquid you have acquired!",
    926110200: "Please find the materials for experiments in the dark Lab after acquiring the keycard from the monster!",
    926110300: "Please go through the 4 security passages!",
    926110301: "Please find the platform with the correct answer and go up to the top of the passageway!",
    926110302: "Please find the platform with the correct answer and go up to the top of the passageway!",
    926110303: "Please find the platform with the correct answer and go up to the top of the passageway!",
    926110304: "Please find the platform with the correct answer and go up to the top of the passageway!"
};

function start(ms) {
    ms.getPlayer().resetEnteredScript();    // so it shows again the next time this player does the quest
    const map = ms.getPlayer().getMap();
    const text = messages[map.getId()];
    if (text) {
        map.startMapEffect(text, 5120022, 20000);
    }
}
