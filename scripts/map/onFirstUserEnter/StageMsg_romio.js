// The banner across the top of the screen when a party first enters a room of the Magatia party quest (Romeo's side) (20 seconds)
const messages = {
    926100000: "Please find the hidden door by investigating the Lab!",
    926100001: "Please defeat all the monsters in the dark passageway!",
    926100100: "Please defeat the monster and fill the broken beaker with the liquid you have acquired!",
    926100200: "Please find the materials for experiments in the dark Lab after acquiring the keycard from the monster!",
    926100300: "Please go through the 4 security passages!",
    926100301: "Please find the platform with the correct answer and go up to the top of the passageway!",
    926100302: "Please find the platform with the correct answer and go up to the top of the passageway!",
    926100303: "Please find the platform with the correct answer and go up to the top of the passageway!",
    926100304: "Please find the platform with the correct answer and go up to the top of the passageway!"
};

function start(ms) {
    ms.getPlayer().resetEnteredScript();    // so it shows again the next time this player does the quest
    const map = ms.getPlayer().getMap();
    const text = messages[map.getId()];
    if (text) {
        map.startMapEffect(text, 5120021, 20000);
    }
}
