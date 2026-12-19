/*
    This file is part of the HeavenMS MapleStory Server, commands OdinMS-based
    Copyleft (L) 2016 - 2019 RonanLana

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License as
    published by the Free Software Foundation, either version 3 of the
    License, or (at your option) any later version.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.

    You should have received a copy of the GNU Affero General Public License
    along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

package client.command.commands.gm0;

import client.Client;
import client.command.Command;

/**
 * Reports the requesting character's own GM level, in a fixed one-line format the client can parse
 * ("GM level: N"). Registered at rank 0 so every character can ask — the GM panel uses the answer to
 * decide whether to open, and which commands to show. The reply travels as a yellow message, the same
 * stream command refusals use.
 */
public class CheckGmCommand extends Command {
    {
        setDescription("Check the GM level of the current character.");
    }

    @Override
    public void execute(Client c, String[] params) {
        c.getPlayer().yellowMessage("GM level: " + c.getPlayer().gmLevel());
    }
}