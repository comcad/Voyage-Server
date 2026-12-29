// Spiegelmann, in the towns, before the fields of the 1st Monster Carnival and in the rooms after a match

const FIRST = true, TOWN = 980000000;
const WIN_EXP = [30000, 25500, 21500, 7500], LOSE_EXP = [10000, 8500, 7000, 1000];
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
const TOPICS = [
    [
        "Haha! I'm Spiegelmann, the leader of this traveling carnival. I started the 1st ever #bMonster Carnival#k here, waiting for travelers like you to participate in this extravaganza!",
        "What's the #bMonster Carnival#k? Hahaha! I'm glad you asked! Let's just say that it's an experience unlike anything you've ever imagined! It's a #bbattle against other travelers!#k",
        "I know that it is way too dangerous for you to fight one another using real weapons; and would never advocate such a thing. No, what I offer is the spirit of competition. A test of unity, strength and will! The basic premise is that there are two parties. Both #bsummon monsters, and defeat the monsters summoned by the opposing party. That's the essence of the Monster Carnival. Also, you can use Maple Coins earned during the Monster Carnival to obtain new items and weapons! #k",
        "Of course, it's not as simple as that. There are different ways to prevent the other party from hunting monsters, and it's up to you to figure out how. What do you think? Interested in a little competition?"
    ],
    [
        "#bMonster Carnival#k consists of 2 parties entering the battleground, and hunting the monsters summoned by the other party. It's a #bcombat quest that determines the victor by the amount of Carnival Points (CP) earned#k.",
        "Once you enter the Carnival Field, the task is to #bearn Carnival Points by hunting monsters summoned by the opposing party, and use those Carnival Points to distract the opposing party from hunting monsters#k.",
        "There are three ways to distract the other party: #bSummon a Monster, Skill, and Protector#k. I'll give you more details in the Detailed Instructions of the Game.",
        "Please remember this, though. It's never a good idea to save up CP just for the sake of it. #bThe CP's you've used will also help determine the winner and the loser of the carnival#k.",
        "Oh, and don't worry about turning into a ghost. At Monster Carnival, #byou won't lose EXP even after death#k. It's truly an experience like no other!"
    ],
    [
        "Once you enter the Carnival Field, you'll see a Monster Carnival window pop up. It's actually really easy to use. All you have to do is #bselect the ones you want to use, and press OK#k.",
        "Once you get used to it, try using #bthe Hotkeys TAB and F1 ~ F12#k. #bTAB toggles between Summon a Monster/Skill/Protector,#k and, #bF1~ F12 allows you to directly enter one of the windows#k.",
        "#bSummon a Monster#k is a command that sends a monster to attack the opposing party, all under your control. Use CP to bring out a Summoned Monster, and it'll appear in the same area, attacking the opposing party.",
        "#bSkill#k is an option of using skills such as Darkness, Weakness, and others to directly affect the opposing party and prevent them from defeating the monsters. It requires a lot of CP, but it's well worth it. The only problem is that it doesn't last that long. Use it wisely!",
        "#bProtector#k is basically a summoned item that greatly boosts the abilities of the monsters summoned by your party. Protector works as long as it's not demolished by the opposing party, so I suggest you summon a lot of monsters first, and then bring out the Protector.",
        "Lastly, at Monster Carnival, #byou cannot use the recovery items/potions that you carry around with you.#k But, the monsters will drop those items every once in a while, and #bas soon as you pick it up, the item will activate immediately#k. That's why it's just as important to know WHEN to pick up those items."
    ]
];
// what the coins buy: [item, coins]
const WARRIOR = [[1302004, 7], [1402006, 7], [1302009, 10], [1402007, 10], [1302010, 20], [1402003, 20], [1312006, 7], [1412004, 7], [1312007, 10], [1412005, 10], [1312008, 20], [1412003, 20]];
const WARRIOR_2 = [[1322015, 7], [1422008, 7], [1322016, 10], [1422007, 10], [1322017, 20], [1422005, 20], [1432003, 7], [1442003, 7], [1432005, 10], [1442009, 10], [1442005, 20], [1432004, 20]];
const MAGICIAN = [[1372001, 7], [1382018, 7], [1372012, 10], [1382019, 10], [1382001, 20], [1372007, 20]];
const BOWMAN = [[1452006, 7], [1452007, 10], [1452008, 20], [1462005, 7], [1462006, 10], [1462007, 20]];
const THIEF = [[1472013, 7], [1472017, 10], [1472021, 20], [1332014, 7], [1332031, 10], [1332011, 10], [1332016, 20], [1332003, 20]];
const PIRATE = [[1482005, 7], [1482006, 10], [1482007, 20], [1492005, 7], [1492006, 10], [1492007, 20]];
const COIN = 4001129, SHINY_COIN = 4001254;

var state = "start";
var room, prize = 0, field, waiting, topic, line, goods;

function start() {
    const YamlConfig = Java.type('config.YamlConfig');
    if (!YamlConfig.config.server.USE_CPQ) {
        cm.sendOk("The Monster Carnival is currently unavailable.");
        cm.dispose();
        return;
    }

    var map = cm.getPlayer().getMap();
    room = map.getId();
    if (map.getId() == 980000010) {
        state = "leave";
        cm.sendOk("I'll get you out of here right now.");
    } else if (map.isCPQWinnerMap() || map.isCPQLoserMap()) {
        showResult(map.isCPQWinnerMap());
    } else if (map.getId() == TOWN) {
        signUp();
    } else {
        state = "town";
        cm.sendSimple("What would you like to do? If you have never participated in the Monster Carnival, you'll need to know a thing or two about it before joining.\r\n#b#L0# Go to the 1st Monster Carnival Field.#l\r\n#L1# Go to the 2nd Monster Carnival Field.#l\r\n#L2# Learn about the Monster Carnival.#l\r\n#L3# Trade #t4001129#.#l");
    }
}

function action(mode, type, selection) {
    if (state == "leave" || state == "prize") {     // (a single page: its OK answers as End Chat does)
        leaveRoom();
    } else if (state == "confirm" && mode == 0) {
        confirmField(false);
    } else if (state == "topic" && mode == 0 && line > 0) {
        line--;
        showLine();
    } else if (mode != 1) {
        cm.dispose();
    } else if (state == "fields") {
        if (selection == 6) {
            showTopics();
        } else {
            pickField(selection);
        }
    } else if (state == "confirm") {
        confirmField(true);
    } else if (state == "town") {
        fromTown(selection);
    } else if (state == "topics") {
        if (selection == 3) {
            cm.dispose();
        } else {
            topic = TOPICS[selection];
            line = 0;
            state = "topic";
            showLine();
        }
    } else if (state == "topic") {
        line++;
        if (line < topic.length) {
            showLine();
        } else {
            showTopics();
        }
    } else if (state == "shop") {
        pickShelf(selection);
    } else if (state == "goods") {
        if (selection == goods.length) {
            showGoods(goods == WARRIOR ? WARRIOR_2 : WARRIOR);
        } else {
            trade(goods[selection][0], goods[selection][1], COIN);
        }
    }
}

function fromTown(selection) {
    if (selection == 0 && !cm.getPlayer().isGM() && (cm.getLevel() < 30 || cm.getLevel() > 50)) {
        cm.sendOk("I'm sorry, but only the users within Level 30~50 may participate in Monster Carnival.");
        cm.dispose();
    } else if (selection == 0 || selection == 1) {
        cm.getPlayer().saveLocation("MONSTER_CARNIVAL");
        cm.warp(selection == 0 ? TOWN : 980030000, 0);
        cm.dispose();
    } else if (selection == 2) {
        showTopics();
    } else {
        state = "shop";
        cm.sendSimple("Remember, if you have Maple Coins, you can trade them in for items. Please make sure you have enough Maple Coins for the item you want. Select the item you'd like to trade for! \r\n#b#L0# #t1122007#(50 coins)#l\r\n#L1# #t2041211#(40 coins)#l\r\n#L2# Weapon for Warriors#l\r\n#L3# Weapon for Magicians#l\r\n#L4# Weapon for Bowmen#l\r\n#L5# Weapon for Thieves#l\r\n#L6# Weapon for Pirates#l\r\n#L7# #t1122058#(150 #t4001254#s)#l");
    }
}

function showTopics() {
    state = "topics";
    cm.sendSimple("What do you want to do?\r\n#b#L0# What's the Monster Carnival?#l\r\n#L1# General overview of the Monster Carnival#l\r\n#L2# Detailed instructions about the Monster Carnival#l\r\n#L3# Nothing, really. I've changed my mind.#l");
}

function showLine() {
    if (line == 0) {
        cm.sendNext(topic[line]);
    } else {
        cm.sendNextPrev(topic[line]);
    }
}

function pickShelf(selection) {
    if (selection == 0) {
        trade(1122007, 50, COIN);
    } else if (selection == 1) {
        trade(2041211, 40, COIN);
    } else if (selection == 7) {
        trade(1122058, 150, SHINY_COIN);
    } else {
        showGoods([WARRIOR, MAGICIAN, BOWMAN, THIEF, PIRATE][selection - 2]);
    }
}

function showGoods(list) {
    goods = list;
    state = "goods";
    var text = "Please make sure you have enough Maple Coins for the weapon you desire. Select the weapon you'd like to trade Maple Coins for. The selection I have is pretty good, if I do say so myself! \r\n#b";
    for (var i = 0; i < goods.length; i++) {
        text += "#L" + i + "# #z" + goods[i][0] + "#(" + goods[i][1] + " coins)#l\r\n";
    }
    if (goods == WARRIOR || goods == WARRIOR_2) {
        text += "#L" + goods.length + (goods == WARRIOR ? "# Go to the next page(1/2)#l" : "# Go back to the first page(2/2)#l");
    }
    cm.sendSimple(text);
}

function trade(item, coins, coin) {
    if (cm.haveItem(coin, coins) && cm.canHold(item)) {
        cm.gainItem(coin, -coins);
        cm.gainItem(item, 1, true, true);   // (its stats vary, as those of an item that a monster drops)
    } else {
        cm.sendOk("You either don't have enough #b#t" + coin + "##k, or your inventory must be full. Check again.");
    }
    cm.dispose();
}

function signUp() {
    if (!cm.isLeader()) {
        cm.sendOk("The party leader can make a request to join the Monster Carnival.");
        cm.dispose();
        return;
    }
    var no = cm.whyNotCPQ(FIRST);
    if (no != null) {
        cm.sendOk(no);
        cm.dispose();
        return;
    }
    state = "fields";
    cm.sendCPQFields(FIRST);
}

function pickField(selection) {
    field = selection;
    waiting = cm.isCPQFieldWaiting(FIRST, field);
    var no = cm.whyNotCPQField(FIRST, field);
    if (no != null) {
        cm.sendOk(no);
        cm.dispose();
        return;
    }
    state = "confirm";
    if (waiting) {
        cm.sendAcceptDecline(cm.getCPQWaitingParty(FIRST, field) + "\r\n\r\nWould you like to battle this party at the Monster Carnival?");
    } else {
        cm.sendYesNo("Do you want to create a #bCarnival Field#k? Once the Carnival Field is open, you may accept invitations from other parties for #b3 minutes#k. Once you accept an invitation, the opposing party will automatically enter the Carnival Field.");
    }
}

function confirmField(yes) {
    if (!yes) {
        cm.sendOk(waiting ? "Why? Are you afraid to battle this party? You should pursue a party closer to your level to face off against next time." : "Think carefully before making the decision. Let me know when you are ready.");
    } else if (waiting) {
        cm.challengeCPQ(FIRST, field);
    } else {
        cm.enterCPQLobby(FIRST, field);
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

function leaveRoom() {
    if (cm.getPlayer().getMapId() == room) {
        cm.getPlayer().setFestivalPoints(0);
        cm.getPlayer().setFestivalSeconds(0);
        if (prize > 0) {
            cm.gainExp(prize);
        }
        cm.warp(TOWN, 0);
    }
    cm.dispose();
}
