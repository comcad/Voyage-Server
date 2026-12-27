// The banner across the top of the screen when a party first enters a room of the Pirate party quest (20 seconds)
const messages = {
    925100000: "Defeat all the monsters within the time restriction and board the Pirate Ship!",
    925100100: "Please bring 20 Marks of the Pirate of each stage within the time restriction!",
    925100200: "Advance forward after defeating all the monsters within the time restriction!",
    925100300: "Advance forward after defeating all the monsters within the time restriction!",
    925100400: "Close all the doors by obtaining a key from the monster within the time restriction!",
    925100500: "Defeat the Lord Pirate of the Red-Nose Pirates!"
};

function start(ms) {
    ms.getPlayer().resetEnteredScript();    // so it shows again the next time this player does the quest
    const map = ms.getPlayer().getMap();
    const text = messages[map.getId()];
    if (text) {
        map.startMapEffect(text, 5120020, 20000);
    }
}
