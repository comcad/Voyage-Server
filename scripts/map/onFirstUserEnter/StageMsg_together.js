// The banner across the top of the screen when a party first enters a room of the Kerning City party quest (20 seconds)
const messages = {
    103000800: "Please collect the same number of coupons as the number of Cloto's 1:1 questions!",
    103000801: "Please find the 3 ropes that can open the door to the next stage and cling on to them!",
    103000802: "Please find the 3 platforms that can open the door to the next stage!",
    103000803: "Please find the 3 containers that can open the door to the next stage!",
    103000804: "Please defeat all the monsters and collect 10 passes!"
};

function start(ms) {
    ms.getPlayer().resetEnteredScript();    // so it shows again the next time this player does the quest
    const map = ms.getPlayer().getMap();
    const text = messages[map.getId()];
    if (text) {
        map.startMapEffect(text, 5120017, 20000);
    }
}
