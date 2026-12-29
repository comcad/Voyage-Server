/*
	This file is part of the OdinMS Maple Story Server
    Copyright (C) 2008 Patrick Huy <patrick.huy@frz.cc> 
                       Matthias Butz <matze@odinms.de>
                       Jan Christian Meyer <vimes@odinms.de>

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License version 3
    as published by the Free Software Foundation. You may not use, modify
    or distribute this program under any other version of the
    GNU Affero General Public License.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.

    You should have received a copy of the GNU Affero General Public License
    along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

/* Forgotten Temple Keeper
 *
 * Deep Place of Temple - Forgotten Twilight (270050000)
 *
 * Forms the squad against Pink Bean. Its leader goes in first, the others follow within the time there is to form it.
 * @author Ronan
 */

const ExpeditionType = Java.type('server.expeditions.ExpeditionType');
const PacketCreator = Java.type('tools.PacketCreator');
const type = ExpeditionType.PINKBEAN;
const partySize = 3;        // that of the party whose leader wants to lead the squad
const mostSuspended = 10;

const texts = {
    tooLow: "Only players with level 120 or above are qualified to join the Twilight of the Gods Squad.",
    twice: "You may enter the Twilight of the Gods up to 2 times a day.",
    underWay: "Unable to apply for the quest due to the fact that the quest is currently under way.",
    notBoss: "The leader of the party may apply for the leader of the expedition squad.",
    again: "You may not be the leader of the squad for consecutive missions.",
    wantLead: "Would you like to become the leader of the Twilight of the Gods Squad?",
    noLead: "Talk to me if you want to become the leader of the squad.",
    lowMember: "There's a user in the party that is below Level 120. Please match the level of the members.",
    taken: "{name} has already been appointed the leader of the squad.",
    smallParty: "Only the leader of the party that consists of 3 or more members is eligible to become the leader of the Twilight of the Gods Squad.",
    notice: "{name} has been appointed the leader of the Twilight of the Gods Squad. To those willing to participate in the Expedition Squad, APPLY NOW!",
    appointed: "You have been appointed the leader of the Twilight of the Gods Squad. You'll now have 5 minutes to form the squad and have every member enter the mission.",
    leaderMenu: "Greetings, leader of the Twilight of the Gods Squad. What would you like to do? \r\n#b#L0# Check out the list of the Squad#l\r\n#L1# Expel a member from the Squad#l\r\n#L2# Re-accept a member from the Suspended List#l\r\n#r#L3# Form the Squad and enter#l#k",
    noOne: "No user has applied for the squad.",
    lost: "You have already lost the privilages of being the leader of the squad.",
    tooFew: "The squad needs to consist of 6 or members in order to start the quest.",
    busy: "Unable to apply for the quest due to the fact that the quest is currently under way.",
    enterNow: "The leader of the squad has entered the map. Please enter the map before time runs out on the squad.",
    outsider: "You may not enter this premise if you are not a member of the Twilight of the Gods Squad.",
    memberMenu: "What would you like to do?\r\n#b#L0# Enter the Twilight of the Gods Squad#l\r\n#L1# Leave the Twilight of the Gods Squad#l\r\n#L2# Check out the list of the Squad.#l#k",
    decided: "The entering of the quest has already been decided.",
    ended: "The application process for the Twilight of the Gods Squad had already been concluded.",
    rejected: "#b{name}#k has been formally rejected from participating in the squad by the leader.",
    already: "You are already part of the expedition squad.",
    full: "Unable to apply for a spot due to number of applicants already reaching the maximum.",
    joined: "{name} has joined the expedition squad.",
    enrolled: "You have been enrolled in the Twilight of the Gods Squad.",
    leaveRejected: "Your participation is formally rejected from the squad. You may only participate with an approval from the leader of the squad.",
    notIn: "Unable to leave the squad due to the fact that you're not participating in the squad.",
    withdrew: "{name} has withdrawn from the squad.",
    left: "You have formally withdrawn from the squad.",
    list: "The total number of applicants are #b{count}#k, and the list of the applicants is as follows.\r\n",
    expel: "Which of these members would you like to expel?\r\n",
    gone: "{name} is a member that has already withdrawn from the squad.",
    expelled: "The leader of the squad has decided to remove you from the squad.",
    suspend: "Are you sure you want to enter #b{name}#k in the Suspended List? Once suspended, the user may not re-apply for a spot until the suspension is lifted by the leader of the squad.",
    suspended: "The leader of the squad has entered you in the squad's Suspended List.",
    fullList: "You may enter up to 10 users in the Suspended List.",
    accept: "Whose application are you willing to accept?",
    noSuspended: "No user is currently in the Suspended List.",
    lifted: "The leader of the squad has decided to lift the suspension, and you are now eligible to re-apply for the squad."
};

var em, player, squad, step;

function text(key, name) {
    return texts[key].replace("{name}", name);
}

function say(key, name) {
    cm.sendOk(text(key, name));
    cm.dispose();
}

/** Asks, and goes on with what was picked. */
function menu(question, next) {
    step = (mode, selection) => mode == 1 ? next(selection) : cm.dispose();
    cm.sendSimple(question);
}

function tellPlayer(name, key, about) {
    var chr = em.getChannelServer().getPlayerStorage().getCharacterByName(name);
    if (chr != null) {
        chr.dropMessage(6, text(key, about));
    }
}

function start() {
    player = cm.getPlayer();
    em = cm.getEventManager("PinkBeanBattle");
    squad = cm.getExpedition(type);

    if (player.getLevel() < type.getMinLevel()) {
        say("tooLow");
    } else if (squad == null) {
        apply();
    } else if (squad.isInProgress()) {
        follow();
    } else if (squad.isLeader(player)) {
        menu(texts.leaderMenu, lead);
    } else if (squad.isBanned(player)) {
        say("rejected", player.getName());
    } else {
        menu(texts.memberMenu, join);
    }
}

function action(mode, type, selection) {
    if (mode == -1) {
        cm.dispose();
    } else {
        step(mode, selection);
    }
}

// ---- Nobody leads one yet

function apply() {
    if (em.getInstance("PinkBean" + player.getClient().getChannel()) != null) {
        say("underWay");
    } else if (!cm.isPartyLeader()) {
        say("notBoss");
    } else if (em.getProperty("lastLeader") == player.getName() && type.getMinSize() > 1) {
        say("again");
    } else {
        step = (mode) => mode == 1 ? appoint() : say("noLead");
        cm.sendYesNo(texts.wantLead);
    }
}

function appoint() {
    var party = Java.from(cm.getParty().getMembers().toArray()).filter(member => member.isOnline());
    if (party.some(member => member.getLevel() < type.getMinLevel())) {
        say("lowMember");
    } else if (party.length < Math.min(partySize, type.getMinSize())) {
        say("smallParty");
    } else if (cm.getExpedition(type) != null) {
        say("taken", cm.getExpedition(type).getLeader().getName());
    } else {
        var res = cm.createExpedition(type, true, 0, 0);
        if (res != 0) {
            say(res > 0 ? "twice" : "underWay");
            return;
        }
        em.setProperty("lastLeader", player.getName());
        cm.getMap().broadcastMessage(PacketCreator.serverNotice(6, text("notice", player.getName())));
        say("appointed");
    }
}

// ---- The leader

function members() {
    return Java.from(squad.getMemberList().toArray());
}

/** Whether there still is this squad to lead or join. */
function stillForming() {
    var now = cm.getExpedition(type);
    if (now != null && now.equals(squad) && !squad.isInProgress()) {
        return true;
    }
    say(squad.isLeader(player) ? "lost" : squad.isInProgress() ? "decided" : "ended");
    return false;
}

function lead(selection) {
    if (!stillForming()) {
        return;
    }
    if (selection == 3) {
        enter();
    } else if (selection == 2) {
        accept();
    } else if (members().length < 2) {
        say("noOne");
    } else if (selection == 1) {
        expel();
    } else {
        list();
    }
}

function list() {
    var all = members();
    cm.sendOk(texts.list.replace("{count}", all.length) + all.map((member, i) => (i + 1) + " : " + (i == 0 ? "#b" + member.getValue() + "#k (The Leader of the Squad)" : member.getValue())).join("\r\n"));
    cm.dispose();
}

function names(entries) {
    return entries.map((entry, i) => "\r\n#L" + i + "##b" + entry.getValue() + "#k#l").join("");
}

function expel() {
    var all = members().slice(1);
    menu(texts.expel + names(all), selection => {
        var member = all[selection];
        if (!stillForming()) {
            return;
        }
        if (!squad.getMembers().containsKey(member.getKey())) {
            say("gone", member.getValue());
            return;
        }
        squad.removeMember(member.getKey());
        tellPlayer(member.getValue(), "expelled");
        if (squad.getBannedList().size() >= mostSuspended) {
            say("fullList");
            return;
        }
        step = (mode) => {
            if (mode == 1 && stillForming()) {
                squad.ban(member);
                tellPlayer(member.getValue(), "suspended");
            }
            cm.dispose();
        };
        cm.sendYesNo(text("suspend", member.getValue()));
    });
}

function accept() {
    var all = Java.from(squad.getBannedList().toArray());
    if (all.length == 0) {
        say("noSuspended");
        return;
    }
    menu(texts.accept + names(all), selection => {
        if (stillForming()) {
            squad.unban(all[selection].getKey());
            tellPlayer(all[selection].getValue(), "lifted");
            cm.dispose();
        }
    });
}

function enter() {
    if (members().length < type.getMinSize()) {
        say("tooFew");
        return;
    }
    var left = squad.getStartTime() - Date.now();     // of the time to form the squad
    em.setProperty("entryTime", "" + Math.max(left, 1000));
    if (!em.startInstance(squad)) {
        say("busy");
        return;
    }
    members().slice(1).forEach(member => {
        var chr = em.getChannelServer().getPlayerStorage().getCharacterByName(member.getValue());
        if (chr != null) {
            chr.dropMessage(6, texts.enterNow);
            chr.sendPacket(PacketCreator.getClock(Math.max(Math.floor(left / 1000), 1)));
        }
    });
    cm.dispose();
}

// ---- The others

function join(selection) {
    var name = player.getName();
    if (selection == 2) {
        list();
    } else if (!stillForming()) {
        return;
    } else if (squad.isBanned(player)) {
        say(selection == 0 ? "rejected" : "leaveRejected", name);
    } else if (selection == 1) {
        if (!squad.contains(player)) {
            say("notIn");
        } else {
            squad.removeMember(player);
            tellPlayer(squad.getLeader().getName(), "withdrew", name);
            say("left");
        }
    } else if (squad.contains(player)) {
        say("already");
    } else if (members().length >= squad.getMaxSize()) {
        say("full");
    } else {
        squad.addMember(player);
        if (squad.contains(player)) {
            tellPlayer(squad.getLeader().getName(), "joined", name);
            say("enrolled");
        } else {
            say("twice");
        }
    }
}

/** The leader is inside: the others may follow as long as there is time. */
function follow() {
    var eim = em.getInstance("PinkBean" + player.getClient().getChannel());
    if (eim == null || eim.getIntProperty("canJoin") != 1) {
        say("underWay");
    } else if (!squad.contains(player)) {
        say("outsider");
    } else {
        cm.dispose();
        eim.registerPlayer(player);
    }
}
