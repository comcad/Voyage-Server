/**
 * @author: Eric
 * @author: Ronan
 * @npc: Red Sign
 * @map: 101st Floor Eos Tower (221024500)
 * @func: Ludi PQ
 */

function start() {
    var em = cm.getEventManager("LudiPQ"), party = cm.getParty();

    if (party == null || !cm.isLeader()) {
        cm.sendOk("From here on above, this place is full of dangerous objects and monsters, so I can't let you make your way up anymore. If you're interested in saving us and bring peace back into Ludibrium, however, that's a different story. If you want to defeat a powerful creature residing at the very top, then please gather up your party members. It won't be easy, but ... I think you can do it.");
    } else {
        var here = party.getMembers().stream().filter(member => member.isOnline() && member.getMapId() == cm.getMapId()).toList();
        if (party.getMembers().size() != 6 || here.size() != 6) {
            cm.sendOk("Your party cannot participate in the quest because it does not have 6 members. Please gather up 6 people in your party.");
        } else if (here.stream().anyMatch(member => member.getLevel() < 35 || member.getLevel() > 50)) {
            cm.sendOk("Someone in your party is not between levels 35 ~ 50. Please take care of this and try again.");
        } else if (em == null || em.getEligibleParty(party).size() == 0) {
            cm.sendOk("I have reasons not to let you in. Please try again later.");
        } else if (!em.startInstance(party, cm.getPlayer().getMap(), 1)) {
            cm.sendOk("Another party is inside participating in the quest. Please try again after the party vacates the room.");
        }
    }
    cm.dispose();
}
