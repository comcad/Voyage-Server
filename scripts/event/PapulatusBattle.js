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
/**
 * @author: Ronan
 * @event: Vs Papulatus
 */

/* Papulatus: people go in one by one. Once the boss is called nobody else gets in, until the room is empty again. */
const room = 220080001;

function init() {
    em.setProperty("begun", "false");
}

function begin() {
    em.setProperty("begun", "true");
    setGates(1);
    em.schedule("watch", 5000);
}

function watch() {
    const map = em.getChannelServer().getMapFactory().getMap(room);
    if (map.getAllPlayers().size() > 0) {
        em.schedule("watch", 5000);
        return;
    }

    map.resetFully();
    setGates(0);
    em.setProperty("begun", "false");
}

// the three gates of the hall in front: 1 is shut
function setGates(state) {
    const hall = em.getChannelServer().getMapFactory().getMap(220080000);
    for (const id of [2208001, 2208002, 2208003]) {
        hall.getReactorById(id).forceHitReactor(state);
    }
}

function cancelSchedule() {}
