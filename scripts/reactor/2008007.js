/*
    This file is part of the HeavenMS MapleStory Server
    Copyleft (L) 2016 - 2019 RonanLana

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

/* @Author Ronan
 * 
 * 2008007.js: OrbisPQ jail obstacle trigger
*/

// A lever of the jails: each move sets off one of the spears. In the second and third jail it depends on which way it moves
const traps = {
    920010920: {5: [5, 7], 6: [8, 6]},
    920010930: {1: [1, 2], 2: [3, 4], 3: [5, 7], 4: [6, 8], 5: [9, 10], 6: [11, 12]}
};

function hit() {
    var map = rm.getMap(), lever = rm.getReactor().getName().substring(5), to = 1 - rm.getReactor().getState();
    var pair = (traps[map.getId()] || {})[lever];
    map.moveEnvironment("trap" + (pair ? pair[to] : lever), 1);
}

function act() {}
