/*
	NPC Name: 		Insiginificant Being
	Map(s): 		Dungeon : Another Entrance
	Description: 		Takes you to another Dimension
*/

function start() {
    if (!cm.isQuestStarted(6108)) {
        cm.sendOk("I don't know what you're talking about.");
        cm.dispose();
        return;
    }

    const refusals = {
        party: "After two Bowmans who made 4th advancement make a party, party leader can take to me.",
        leader: "After two Bowmans who made 4th advancement make a party, party leader can take to me.",
        size: "You can make a quest when you have a party with two. Please make your party with two members.",
        job: "You can't enter. Your party member's job is not Bow Master or Marksman or Your party doesn't consist of two members.",
        level: "There is a character among your party whose level is not eligible. You should be level 120 above. Please adjust level.",
        busy: "Other parties are challenging on quest clear now. Try again later."
    };
    const refusal = cm.getEventManager("SkillTrials").getIv().invokeFunction("enter", "snipe", cm.getPlayer());
    if (refusal !== "") {
        cm.sendOk(refusals[refusal]);
    }
    cm.dispose();
}
