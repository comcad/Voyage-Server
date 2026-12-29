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
package net.server.channel.handlers;

import client.Character;
import client.Client;
import net.AbstractPacketHandler;
import net.packet.InPacket;
import server.partyquest.CarnivalFactory;
import server.partyquest.MonsterCarnival;
import tools.PacketCreator;

/**
 * Something is called from the Monster Carnival window: a monster (tab 0), a skill (1) or a protector (2), by its place in
 * the field's list.
 *
 * @author Drago (Dragohe4rt)
 */
public final class MonsterCarnivalHandler extends AbstractPacketHandler {

    @Override
    public void handlePacket(InPacket p, Client c) {
        if (!c.tryacquireClient()) {
            return;
        }
        try {
            int tab = p.readByte();
            int num = p.readInt();
            Character chr = c.getPlayer();
            MonsterCarnival match = chr.getMonsterCarnival();

            int answer = MonsterCarnival.UNKNOWN_ERROR;
            if (match != null && chr.isAlive() && chr.getMap() == match.getEventMap()) {
                if (tab == 0) {
                    answer = match.summonMonster(chr, num);
                } else if (tab == 1) {
                    answer = match.useSkill(chr, num);
                } else if (tab == 2) {
                    answer = match.summonProtector(chr, num);
                }
            }

            if (answer == MonsterCarnival.CALLED) {
                int cost = switch (tab) {
                    case 0 -> chr.getMap().getMobsToSpawn().get(num).getRight();
                    case 1 -> CarnivalFactory.getInstance().getSkill(chr.getMap().getSkillIds().get(num)).cpLoss();
                    default -> CarnivalFactory.getInstance().getGuardian(num).cpLoss();
                };
                chr.gainCP(-cost);
                chr.getMap().broadcastMessage(PacketCreator.playerSummoned(chr.getName(), tab, num));
            } else {
                c.sendPacket(PacketCreator.CPQMessage((byte) answer));
            }
            c.sendPacket(PacketCreator.enableActions());
        } finally {
            c.releaseClient();
        }
    }
}
