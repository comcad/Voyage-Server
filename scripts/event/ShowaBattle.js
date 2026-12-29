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
 * @event: Showa Boss Battle
 */

/* The boss of the Showa hideout: people go in one by one. Once the boss is called nobody else gets in, until the room is empty again. */
const room = 801040100;

function init() {
    em.setProperty("begun", "false");
}

function begin() {
    em.setProperty("begun", "true");
    em.schedule("watch", 5000);
}

function watch() {
    const map = em.getChannelServer().getMapFactory().getMap(room);
    if (map.getAllPlayers().size() > 0) {
        em.schedule("watch", 5000);
        return;
    }

    map.resetFully();
    em.setProperty("begun", "false");
}

function cancelSchedule() {}
