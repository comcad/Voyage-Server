# Scripts

A script is a small JavaScript file that says what happens: when someone talks to an NPC, steps into a portal, breaks a box. The server has about 1,800 of them in `scripts/`.

**You often don't need one.** The dialogue board of [Voyage-Editor](https://github.com/comcad/Voyage-Editor/blob/main/docs/NPCS.md) makes an NPC that talks, asks, checks, gives, takes, warps and opens a shop, and writes the script for you. Write one yourself for what the board has no box for.

## The kinds

| Folder | Named after | Runs when | What it can use |
|---|---|---|---|
| `scripts/npc/` | The NPC's number: `9000000.js` | Someone talks to it | `cm` |
| `scripts/quest/` | The quest's number: `1021.js` | A quest that asks for a script begins or ends | `qm` |
| `scripts/portal/` | The portal's script: `market00.js` | Someone goes through it | `pi` |
| `scripts/reactor/` | The reactor's number: `2001.js` | It is hit, stepped into, or finished | `rm` |
| `scripts/map/onUserEnter/` | The map's `onUserEnter` | Someone comes onto the map | `ms` |
| `scripts/map/onFirstUserEnter/` | The map's `onFirstUserEnter` | The first one comes onto it | `ms` |
| `scripts/item/` | The item's script | Someone uses it | `im` |
| `scripts/event/` | Any name | The server starts, and when called | `em`, `eim` |

The same folders inside `voyage-assets/customs/scripts` come first: see [The customs folder](CUSTOMS.md#a-script-of-your-own-in-customs).

[What scripts can call](SCRIPT-FUNCTIONS.md) lists every function.

## Trying one out

1. Save the file.
2. Talk to the NPC again. NPCs, quests, items and reactors are read anew each time; portals after `!reloadportals`, events after `!reloadevents`, maps after a restart.
3. If nothing happens, look at the console on the [admin page](ADMIN-PAGE.md): it names the file and the line.
4. If you can't talk to anybody any more, type `@dispose`. Your script ended without `cm.dispose()`.

## NPCs

### The smallest one

```js
function start() {
    cm.sendOk("Hello, #h #! Nice weather, isn't it?");
    cm.dispose();
}
```

`start` runs when someone talks to it. `sendOk` shows a box with an OK button. **`cm.dispose()` ends the talk**: every way through a script has to come to it, or the player stays stuck in the talk.

### With questions

After each box the server calls `action`, with what the player did:

| | |
|---|---|
| `mode` | 1: Next, Yes, OK or a choice. 0: Back or No. -1: closed the box |
| `type` | What sort of box it was |
| `selection` | Which choice, or the number typed |

You keep count of where the talk is yourself:

```js
var status = -1;

function start() {
    action(1, 0, 0);
}

function action(mode, type, selection) {
    if (mode !== 1) {           // No, or closed
        cm.dispose();
        return;
    }
    status++;

    if (status === 0) {
        cm.sendYesNo("I can take you to #m100000000# for #b1,000 mesos#k. Shall we go?");
    } else if (status === 1) {
        if (cm.getMeso() < 1000) {
            cm.sendOk("You don't have enough mesos.");
        } else {
            cm.gainMeso(-1000);
            cm.warp(100000000);
        }
        cm.dispose();
    }
}
```

### The boxes

| Call | What the player sees |
|---|---|
| `cm.sendOk(text)` | A text and OK |
| `cm.sendNext(text)`, `cm.sendPrev(text)`, `cm.sendNextPrev(text)` | A page of a longer text |
| `cm.sendYesNo(text)` | Yes and No |
| `cm.sendAcceptDecline(text)` | Accept and Decline |
| `cm.sendSimple(text)` | Choices to click, written in the text: `#L0#First#l\r\n#L1#Second#l`. `selection` is the number |
| `cm.sendGetNumber(text, start, lowest, highest)` | A box to type a number in |
| `cm.sendGetText(text)` | A box to type words in. Then `cm.getText()` |
| `cm.sendStyle(text, [30000, 30020])` | Hair or faces to choose from, on the player. `selection` is which one |

### A menu, a price and a gift

```js
var status = -1, choice = -1;
var goods = [[2000000, 50], [2000001, 160], [2000002, 320]];   // the item and its price

function start() {
    action(1, 0, 0);
}

function action(mode, type, selection) {
    if (mode !== 1) {
        cm.dispose();
        return;
    }
    status++;

    if (status === 0) {
        var text = "What will it be?#b";
        for (var i = 0; i < goods.length; i++) {
            text += "\r\n#L" + i + "##v" + goods[i][0] + "# #t" + goods[i][0] + "#, " + goods[i][1] + " mesos#l";
        }
        cm.sendSimple(text);
    } else if (status === 1) {
        choice = selection;
        cm.sendGetNumber("How many?", 1, 1, 100);
    } else if (status === 2) {
        var item = goods[choice][0], price = goods[choice][1] * selection;
        if (cm.getMeso() < price) {
            cm.sendOk("That is " + price + " mesos, and you don't have them.");
        } else if (!cm.canHold(item, selection)) {
            cm.sendOk("Make some room in your bag first.");
        } else {
            cm.gainMeso(-price);
            cm.gainItem(item, selection);
            cm.sendOk("Here you are!");
        }
        cm.dispose();
    }
}
```

> [!IMPORTANT]
> Check everything at the moment you give or take, as above, and not only when you ask. A player can drop the item or spend the mesos in between. Take first, then give.

### Codes in the text

| Code | Shows |
|---|---|
| `#b` `#r` `#g` `#d` `#k` | Blue, red, green, purple, black, from here on |
| `#e` `#n` | Bold, and normal again |
| `#h #` | The player's name |
| `#t2000000#`, `#z2000000#` | An item's name |
| `#v2000000#`, `#i2000000#` | Its picture |
| `#c2000000#` | How many of it the player has |
| `#m100000000#` | A map's name |
| `#o100100#` | A monster's name |
| `#p1012103#` | An NPC's name |
| `#q1000000#`, `#s1000000#` | A skill's name, its picture |
| `#L0#...#l` | A choice |
| `#f...#`, `#F...#` | A picture from the game's files |
| `#B50#` | A bar, filled that far |
| `\r\n` | A new line |

Names written this way are in the player's own language when the game has been [translated](https://github.com/comcad/Voyage-Editor/blob/main/docs/LOCALE.md).

### An NPC that does different things

```js
function start() {
    if (cm.isQuestActive(30001)) {
        cm.sendOk("Have you found it yet?");
    } else if (cm.getLevel() < 30) {
        cm.sendOk("Come back when you are level 30.");
    } else {
        cm.openShopNPC(11100);      // a shop of the database
    }
    cm.dispose();
}
```

## Portals

`enter` gives back `true` when the player went through, `false` when not:

```js
function enter(pi) {
    if (!pi.haveItem(4031045)) {
        pi.message("You need a ticket to go in here.");
        return false;
    }
    pi.gainItem(4031045, -1);
    pi.playPortalSound();
    pi.warp(100000000, "sp");       // the map, and the portal to come out of
    return true;
}
```

Save it as `scripts/portal/<name>.js`. In the editor, on **Maps**, click the portal and give it that name as its script. Its type has to be one that runs scripts; the panel says which do.

## Reactors

| Function | Runs when |
|---|---|
| `act()` | It comes to its last state |
| `hit()` | It is hit, each time |
| `touch()`, `untouch()` | Someone steps into it, or out |

```js
function act() {
    rm.dropItems(true, 2, 50, 100);          // its drops; mesos too, one time in two, 50 to 100 of them
    rm.spawnMonster(100100, 3);              // three snails
    rm.mapMessage(5, "Something was inside!");
}
```

## Quests

Most quests need none: what they ask and give is in the quest itself. One runs a script when it says so (`startscript`, `endscript` in its **Check**).

```js
var status = -1;

function start(mode, type, selection) {      // taking it
    if (mode !== 1) {
        qm.dispose();
        return;
    }
    status++;
    if (status === 0) {
        qm.sendAcceptDecline("Would you help me find my cat?");
    } else {
        qm.forceStartQuest();
        qm.dispose();
    }
}

function end(mode, type, selection) {        // handing it in
    qm.gainExp(1000);
    qm.forceCompleteQuest();
    qm.dispose();
}
```

`startQuest` and `completeQuest` look at what the quest asks for; `forceStartQuest` and `forceCompleteQuest` don't.

## Maps

```js
function start(ms) {
    ms.message("It is dark in here...");
}
```

Save it as `scripts/map/onUserEnter/<name>.js`, and give the map that name in `onUserEnter` (editor, **Maps**, **Settings**, **Add a setting...**).

## Items

An item with `spec/script` runs `scripts/item/<name>.js`, which is written like an NPC's, with `im` in place of `cm`. `spec/npc` is the NPC whose face shows. Using the item doesn't take it away: the script does, `im.gainItem(<item>, -1)`.

## Beyond the list

Scripts can use the server's own Java:

```js
const LifeFactory = Java.type('server.life.LifeFactory');
const Point = Java.type('java.awt.Point');

function start() {
    var map = cm.getMap();
    map.spawnMonsterOnGroundBelow(LifeFactory.getMonster(9300003), new Point(0, 0));
    cm.dispose();
}
```

- `cm.getPlayer()` is the character: every public function of `client/Character.java`.
- `cm.getMap()` is the map: `server/maps/MapleMap.java`.
- A Java list has `.size()` and `.get(i)`, not `.length` and `[i]`.
- `cm.getPlayer().saveLocation("...")` and `getSavedLocation` remember where someone came from.

> [!CAUTION]
> A script can do anything the server can. Read one before you run it, if you got it from somebody else.
