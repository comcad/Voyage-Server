/*
    The trials of the fourth job's skill quests. Each has its rooms, its time in seconds and who may come in; one
    group at a time may be in each. When the time is up, everybody is sent to the room's own way back.
*/
const warriors = [112, 122, 132];
const bowmen = [312, 322];

// party: nobody gets in without one. size: how many it must have. jobs: what all of them must be.
const trials = [
    {name: "resurrection1", maps: [923000100], time: 300},
    {name: "resurrection2", maps: [922020000], time: 1200},
    {name: "lava", maps: [921100000], time: 300},
    {name: "ice", maps: [921100100], time: 300},
    {name: "snipe", maps: [910500000], time: 1200, party: true, size: 2, jobs: bowmen},
    {name: "rush", maps: [910500100], time: 900, party: true, size: 2, jobs: warriors},
    {name: "blocking", maps: [924000001], time: 1200},
    {name: "berserk", maps: [910500200], time: 1200},
    {name: "ambush", maps: [910300000], time: 1200},
    {name: "hitman", maps: [910200000, 910200001, 910200002], time: 1200},
    {name: "crack", maps: [923000000], time: 300, party: true, fourthJob: true},
    {name: "nest", maps: [924000100], time: 1200},
    {name: "tylus", maps: [921100300], time: 480, party: true, fourthJob: true}
];

const minLevel = 120;
const guardTime = 300;      // how long Tylus must be guarded before the way out opens
const tylus = 9300093;

function init() {}

function getMaxLobbies() {
    return trials.length;
}

/**
 * Lets the player, or their party, into a trial. Answers what stands in the way:
 * "" (they are in), "party", "leader", "size", "level", "job" or "busy".
 */
function enter(name, player) {
    const lobby = trials.findIndex(t => t.name === name);
    const trial = trials[lobby];
    if (!trial.party) {
        return em.startInstance(lobby, player, player, 1) ? "" : "busy";
    }

    const party = player.getParty();
    if (party == null) {
        return "party";
    }
    if (!player.isPartyLeader()) {
        return "leader";
    }

    const members = Java.from(party.getMembers().toArray());
    if (trial.size && members.length != trial.size) {
        return "size";
    }
    if (trial.jobs && members.some(m => !trial.jobs.includes(m.getJobId()))) {
        return "job";
    }
    if (trial.fourthJob && members.some(m => m.getJobId() % 100 < 10 || m.getJobId() % 10 != 2)) {
        return "job";
    }
    if (members.some(m => m.getLevel() < minLevel)) {
        return "level";
    }
    if (trial.size && members.some(m => player.getMap().getCharacterById(m.getId()) == null)) {
        return "size";
    }

    party.setEligibleMembers(party.getMembers());
    return em.startInstance(lobby, party, player.getMap(), 1) ? "" : "busy";
}

function setup(level, lobby) {
    const trial = trials[lobby];
    const eim = em.newInstance("SkillTrial_" + trial.name);
    const room = trial.maps[Math.floor(Math.random() * trial.maps.length)];
    eim.setIntProperty("trial", lobby);
    eim.setIntProperty("room", room);

    eim.getInstanceMap(room).resetPQ(1);
    if (trial.name === "berserk") {
        eim.getInstanceMap(room).shuffleReactors();
    }
    eim.getMapInstance(room).instanceMapForceRespawn();
    eim.schedule("respawn", 10 * 1000);
    eim.setProperty("clear", "0");     // only now: clearing the room took the Tylus of before away
    eim.startEventTimer(trial.time * 1000);
    if (trial.name === "tylus") {
        eim.schedule("askProtection", 4 * 1000);
        eim.schedule("showWayOut", guardTime * 1000);
    }
    return eim;
}

function afterSetup(eim) {}

function respawn(eim) {
    if (eim.getProperty("clear") !== "1") {
        eim.getMapInstance(eim.getIntProperty("room")).instanceMapRespawn();
        eim.schedule("respawn", 10 * 1000);
    }
}

function askProtection(eim) {
    eim.dropMessage(6, "Please protect Tylus.");
}

function showWayOut(eim) {
    if (eim.getProperty("fallen") == null) {
        eim.dropMessage(6, "You have almost reached the destination. Please exit by the portal within the time left.");
    }
}

/** At Tylus's way out: has he been guarded long enough? From then on no more monsters come. */
function guarded(eim) {
    if (eim.getProperty("clear") === "1") {
        return true;
    }
    if (eim.getProperty("fallen") != null || eim.getTimeLeft() > (480 - guardTime) * 1000) {
        return false;
    }
    eim.setProperty("clear", "1");
    eim.getMapInstance(eim.getIntProperty("room")).killAllMonsters();
    return true;
}

function playerEntry(eim, player) {
    const map = eim.getMapInstance(eim.getIntProperty("room"));
    player.changeMap(map, map.getPortal(0));
}

function changedMap(eim, player, mapid) {
    if (mapid != eim.getIntProperty("room")) {
        leave(eim, player);
    }
}

function leave(eim, player) {
    eim.unregisterPlayer(player);
    if (eim.getPlayerCount() < 1) {
        eim.dispose();
    }
}

function scheduledTimeout(eim) {
    const back = eim.getMapInstance(eim.getIntProperty("room")).getForcedReturnId();
    for (const player of Java.from(eim.getPlayers().toArray())) {
        eim.unregisterPlayer(player);
        player.changeMap(back, 0);
    }
    eim.dispose();
}

function playerRevive(eim, player) {
    return true;
}

function playerDisconnected(eim, player) {
    leave(eim, player);
}

function friendlyKilled(mob, eim) {
    if (mob.getId() == tylus && eim.getProperty("clear") === "0") {
        eim.setProperty("fallen", "1");
    }
}

function monsterValue(eim, mobId) {
    return 1;
}

function playerDead(eim, player) {}

function playerUnregistered(eim, player) {}

function leftParty(eim, player) {}

function disbandParty(eim) {}

function changedLeader(eim, leader) {}

function monsterKilled(mob, eim) {}

function allMonstersDead(eim) {}

function clearPQ(eim) {}

function cancelSchedule() {}

function dispose(eim) {}
