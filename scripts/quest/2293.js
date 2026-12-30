/*
	This file is part of the DietStory Maple Story Server
    Copyright (C) 2017
    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License as
    published by the Free Software Foundation version 3 as published by
    the Free Software Foundation. You may not use, modify or distribute
    this program under any other version of the GNU Affero General Public
    License.
    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.
    You should have received a copy of the GNU Affero General Public License
    along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/
/* Author: Benji 
	NPC Name: 		Maestro Rho
	Map(s): 		Kerning Square Lobby
	Description: 	The Last Song
*/

// The Spirit of Rock leaves this for each player as he dies (event/RockSpirit.js): the three samples' numbers, then which
// of the three he played (1 to 3). The samples already listened to are added behind it.
const lines = ["Awkwardly familiar...", "Was it this?", "You heard that?"];
var status = -1;
var songs;

function start(mode, type, selection) {
    if (mode != 1) {
        qm.dispose();
        return;
    }
    status++;

    if (status == 0) {
        songs = qm.getQuestProgress(2293);
        if (songs.length < 4) {
            qm.sendOk("If you can't remember the last song, the only thing left to do is to destroy #rSpirit of Rock#k again.");
            qm.dispose();
            return;
        }
        qm.sendNext("Do you remember the last song that the Spirit of Rock played? I can think of a few songs that he may be imitating, so listen carefully and tell me which song it is. #bYou only get one chance,#k so please choose wisely.");
    } else if (status == 1) {
        var menu = "Here, I'll give you some samples. Please listen to them and choose one. I'll play each of them #bonly once#k, so please listen carefully before making your choice.\r\n#b";
        for (var i = 1; i <= 3; i++) {
            if (songs.indexOf(i, 4) < 0) {
                menu += "\r\n#L" + i + "# Listen to song No. " + i + "#l";
            }
        }
        qm.sendSimple(menu + "\r\n\r\n#e#L4# Enter the correct song.#l");
    } else if (status == 2) {
        if (selection == 4) {
            qm.sendGetNumber("Now, please tell me the answer. You only get #bone chance#k, so please choose wisely. Please enter #b1, 2, or 3#k in the window below.\r\n", 1, 1, 3);
        } else if (selection >= 1 && selection <= 3 && songs.indexOf(selection, 4) < 0) {
            songs += selection;
            remember(songs);
            qm.playSound("quest2288/" + songs.charAt(selection - 1));
            qm.sendNext(lines[selection - 1]);
            status = 0;
        } else {
            qm.dispose();
        }
    } else {
        if (selection == songs.charAt(3)) {
            qm.forceCompleteQuest();
            qm.gainExp(32500);
            qm.sendOk("So that was the song he was playing... Well, it wasn't my song after all, but I'm glad I can know that now with certainty. Thank you so much.");
        } else {
            remember("");   // he has to be destroyed again
            qm.sendOk("This isn't the song.");
        }
        qm.dispose();
    }
}

function remember(what) {
    qm.getPlayer().getQuest(2293).setProgress(0, what);
}
