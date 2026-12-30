/*
        @author RMZero213 (RaGEZONE)
	Just keep this header here and don't claim that you made it.
*/
/* Mar the Fairy (Marr's Forest, 101000200)
	Brings a pet that has turned into a doll back to life with the Water of Life: the same talk as when the water is
	double-clicked. Without the water or a doll she says her own lines. Pets evolve at Garnox (quest 8189).
 */

var status = -1;

function start() {
    if (cm.haveItem(5180000, 1) && cm.getDriedPets().size() > 0) {
        cm.dispose();
        cm.openNpc(1032102, "waterOfLife");
        return;
    }
    cm.sendNext("Hi, I'm Mar the Fairy and I study various kinds of magic.");
}

function action(mode, type, selection) {
    if (mode == 1 && ++status == 0) {
        cm.sendPrev("I've been studying on life magic for hundreds of years, but I see no end to it.");
    } else {
        cm.dispose();
    }
}
