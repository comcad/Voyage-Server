/*
	This file is part of the OdinMS Maple Story Server
    Copyright (C) 2008 Patrick Huy <patrick.huy@frz.cc>
		       Matthias Butz <matze@odinms.de>
		       Jan Christian Meyer <vimes@odinms.de>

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
package client;

import server.BeautyParlour;

/** A character's skin: one of the game's, or one of the customs folder's (20 to 99, made in Voyage-Editor). */
public record SkinColor(int id) {
    public static final SkinColor LIGHT = new SkinColor(0);
    public static final SkinColor TANNED = new SkinColor(1);
    public static final SkinColor DARK = new SkinColor(2);
    public static final SkinColor PALE = new SkinColor(3);
    public static final SkinColor BLUE = new SkinColor(4);
    public static final SkinColor GREEN = new SkinColor(5);
    public static final SkinColor WHITE = new SkinColor(9);
    public static final SkinColor PINK = new SkinColor(10);
    public static final SkinColor BROWN = new SkinColor(11);

    private static final SkinColor[] GAME = {LIGHT, TANNED, DARK, PALE, BLUE, GREEN, WHITE, PINK, BROWN};

    public int getId() {
        return id;
    }

    /**
     * The skin of this number, or null when there is none. One of the customs folder's is given whether or not it is
     * there now: a character keeps the number of one that was taken out, and is drawn with the first skin meanwhile.
     */
    public static SkinColor getById(int id) {
        for (SkinColor l : GAME) {
            if (l.id == id) {
                return l;
            }
        }
        return BeautyParlour.isOwnSkin(id) ? new SkinColor(id) : null;
    }
}
