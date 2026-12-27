// The banner across the top of the screen when a party first enters a room of the Forest of Poison Haze party quest (20 seconds)
const messages = {
    930000000: "Enter through the portal in the center. I will now cast my Transformation Magic on you.",
    930000010: "Look at yourself so you don't confuse yourself later!",
    930000100: "Kill all the monsters!",
    930000200: "Kill the monsters on top of the puddle in the center, then get rid of the thornbush with Diluted Poison!",
    930000300: "Where did everyone go? Come to where I am through the portal!",
    930000400: "Get Purification Marbles from me, and bring me total 20 Monster Marbles by catching monsters in them!",
    930000500: "Open the boxes in front of the Mystery Man's desk, and bring me Purple Magic Stone!",
    930000600: "Try placing the Purple Magic Stone on top of the altar!"
};

function start(ms) {
    ms.getPlayer().resetEnteredScript();    // so it shows again the next time this player does the quest
    const map = ms.getPlayer().getMap();
    const text = messages[map.getId()];
    if (text) {
        map.startMapEffect(text, 5120023, 20000);
    }
}
