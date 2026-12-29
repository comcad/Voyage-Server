// Spiegelmann in the rooms after a match of the 2nd Monster Carnival

const TOWN = 980030000;
const WIN_EXP = [87500, 70000, 55500, 10000], LOSE_EXP = [3500, 2500, 1250, 350];
const WIN_WORDS = [
    "Congratulations on your victory!!! That was an amazing performance! The opposing party couldn't do a thing! I'll be expecting the same effort next time!",
    "Congratulations on your victory! That was quite impressive! You did quite a number on the opposing party! Just a little more, and you will definitely get an A next time.",
    "Congratulations on your victory. You did some things here and there, but this can't be considered a great victory. I'll expect more from you the next time up.",
    "Congratulations on your victory, although your performance didn't really reflect that. Be more active the next time you participate in Monster Carnival!"
];
const LOSE_WORDS = [
    "Unfortunately, you have either tied or lost the battle, despite your amazing performance. Victory should be yours the next time up.",
    "Unfortunately, you have either tied or lost the battle, even with your great performance. Just a little bit more, and the victory could have been yours.",
    "Unfortunately, you have either tied or lost the battle. Victory is available to those who put in the effort. I can see your effort, so victory shouldn't be too far from reach. Keep working!",
    "Unfortunately, you have either tied or lost the battle, and your performance clearly reflected it. I'll be expecting more from you next time."
];

var state = "start";
var prize;

function start() {
    var map = cm.getPlayer().getMap();
    if (map.isCPQWinnerMap() || map.isCPQLoserMap()) {
        showResult(map.isCPQWinnerMap());
    } else {
        state = "leave";
        cm.sendOk("I'll get you out of here right now.");
    }
}

function action(mode, type, selection) {
    if (mode == 1 && state == "prize") {
        givePrize();
        return;
    }
    if (mode == 1 && state == "leave") {
        cm.warp(TOWN, 0);
    }
    cm.dispose();
}

// The rank goes by the team's CP, the EXP by the rank and by how long the match lasted: nothing under two minutes, 30 %
// under five and half under eight.
function showResult(won) {
    var cp = cm.getPlayer().getFestivalPoints(), seconds = cm.getPlayer().getFestivalSeconds();
    var rank = cp > 500 ? 0 : cp > 250 ? 1 : cp > 50 ? 2 : 3;
    var share = seconds < 120 ? 0 : seconds < 300 ? 3 : seconds < 480 ? 5 : 10;
    prize = Math.floor((won ? WIN_EXP : LOSE_EXP)[rank] * share / 10);
    state = "prize";
    cm.sendOk((won ? WIN_WORDS : LOSE_WORDS)[rank] + "\r\n\r\n#bMonster Carnival Rank : " + "ABCD".charAt(rank));
}

function givePrize() {
    cm.getPlayer().setFestivalPoints(0);
    cm.getPlayer().setFestivalSeconds(0);
    if (prize > 0) {
        cm.gainExp(prize);
    }
    cm.warp(TOWN, 0);
    cm.dispose();
}
