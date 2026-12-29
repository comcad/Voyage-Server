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

/* Mark of the Squad
 *
 * Cave of Life - The Cave of Trial entrance (240050400)
 *
 * Forms the Horntail Squad. Its leader goes in first, the others follow within the time there is to form it.
 * @author Alan (SharpAceX)
 * @author Ronan
 */

const ExpeditionType = Java.type('server.expeditions.ExpeditionType');
const PacketCreator = Java.type('tools.PacketCreator');
const type = ExpeditionType.HORNTAIL;
const partySize = 3;        // that of the party whose leader wants to lead the squad
const mostSuspended = 10;

const texts = {
    tooLow: "Only the users with level 80 or above can join in.",
    twice: "You can only enter Horntail's Cave twice a day.",
    underWay: "The quest is already in progress. You can't register now.",
    notBoss: "Party leader can apply for Squad Leader.",
    again: "You can't be a Squad Leader twice in a row.",
    wantLead: "Do you want to be a Squad Leader of Horntail?",
    noLead: "If you want to be a Squad Leader, talk to me again.",
    lowMember: "There's a character in your party whose level is below level 80. Please adjust level.",
    taken: "For the Squad leader, {name} is already appointed as a Squad Leader.",
    smallParty: "Party leader with more than three party members with level 80 or above can be a Squad Leader.",
    notice: "{name} is Squad Leader of Horntail. Please apply now to join in Squad.",
    appointed: "Are you the Leader of the Horntail Squad? Please finish organizing your Squad in five minutes. All members should enter.",
    leaderMenu: "Horntail Squad Leader, what do you like to do? \r\n#b#L0# View Squad Members List#l\r\n#L1# Expel from Squad#l\r\n#L2# Admit Blocked User#l\r\n#r#L3# Organize Squad and Enter#l#k",
    noOne: "No one has applied for the Squad.",
    lost: "You already lost the authority as a Squad Leader.",
    tooFew: "Squad should be more than 6 squad members to start quest.",
    busy: "Other parties are challenging on quest now.",
    enterNow: "Squad Leader has entered the map. Please enter the map before Squad organization time is up.",
    outsider: "Only members of Horntail Squad can enter.",
    memberMenu: "What do you want to do?\r\n#b#L0# Join in Horntail Squad#l\r\n#L1# Leave Horntail Squad#l\r\n#L2# View Squad Members List.#l#k",
    decided: "You are already allowed to enter.",
    ended: "Application for last Squad already ended.",
    rejected: "#b{name}#k, your application to join the squad is rejected by the leader.",
    already: "You are already in the squad.",
    full: "The number of applicants are full. You can't apply. ",
    joined: "{name} has joined in the Squad.",
    enrolled: "You're registered in Horntail Squad.",
    leaveRejected: "You are rejected by Squad Leader. You need to have a permission to join in.",
    notIn: "You can't leave Squad since you haven't joined the squad.",
    withdrew: "{name} has left the Horntail Squad.",
    left: "You have left the Horntail Squad.",
    list: "Total number of applicants is #b{count}#k, and the list of squad member are as follows.\r\n",
    expel: "Who do you want to expel?\r\n",
    gone: "{name} has already left the Squad.",
    expelled: "Squad Leader has expelled you from Squad.",
    suspend: "#b{name}#k will be registered for restraint.  Will you proceed?  The restrained character will not be able to apply to this squad again until the squad leader allows.",
    suspended: "The Squad leader has registered you under squad restraint list.",
    fullList: "You can block up to max of 10 members.",
    accept: "Who would you like to grant the permission to apply for the Horntail Squad?",
    noSuspended: "There is no user under restraint list.",
    lifted: "Squad Leader has released you from the block list. You can register again."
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
    em = cm.getEventManager("HorntailBattle");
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
    if (em.getInstance("Horntail" + player.getClient().getChannel()) != null) {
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
    var eim = em.getInstance("Horntail" + player.getClient().getChannel());
    if (eim == null || eim.getIntProperty("canJoin") != 1) {
        say("underWay");
    } else if (!squad.contains(player)) {
        say("outsider");
    } else {
        cm.dispose();
        eim.registerPlayer(player);
    }
}
