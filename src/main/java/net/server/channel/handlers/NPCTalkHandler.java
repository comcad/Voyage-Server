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

import client.Client;
import client.processor.npc.DueyProcessor;
import config.YamlConfig;
import constants.id.NpcId;
import net.AbstractPacketHandler;
import net.packet.InPacket;
import server.AdminShop;
import server.BeautyParlour;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import scripting.npc.NPCScriptManager;
import server.life.NPC;
import server.life.PlayerNPC;
import server.maps.MapObject;
import tools.PacketCreator;

import java.nio.file.Files;
import java.nio.file.Path;

public final class NPCTalkHandler extends AbstractPacketHandler {
    private static final Logger log = LoggerFactory.getLogger(NPCTalkHandler.class);

    @Override
    public void handlePacket(InPacket p, Client c) {
        if (!c.getPlayer().isAlive()) {
            c.sendPacket(PacketCreator.enableActions());
            return;
        }

        if (System.currentTimeMillis() - c.getPlayer().getNpcCooldown() < YamlConfig.config.server.BLOCK_NPC_RACE_CONDT) {
            c.sendPacket(PacketCreator.enableActions());
            return;
        }

        int oid = p.readInt();
        MapObject obj = c.getPlayer().getMap().getMapObject(oid);
        if (obj instanceof NPC npc) {
            if (YamlConfig.config.server.USE_DEBUG) {
                c.getPlayer().dropMessage(5, "Talking to NPC " + npc.getId());
            }

            if (npc.getId() == NpcId.DUEY) {
                DueyProcessor.dueySendTalk(c, false);
            } else {
                if (c.getCM() != null || c.getQM() != null) {
                    c.sendPacket(PacketCreator.enableActions());
                    return;
                }

                // hair, faces and skins of the customs folder this NPC gives: offered beside what it does otherwise
                if (BeautyParlour.isAt(c.getPlayer(), npc.getId())) {
                    BeautyParlour.open(c, npc.getId(), oid, !hasUsual(npc) ? null : () -> {
                        c.removeClickedNPC();
                        talk(c, npc, oid);
                    });
                    return;
                }
                talk(c, npc, oid);
            }
        } else if (obj instanceof PlayerNPC pnpc) {
            NPCScriptManager nsm = NPCScriptManager.getInstance();

            if (pnpc.getScriptId() < NpcId.CUSTOM_DEV && !nsm.isNpcScriptAvailable(c, "" + pnpc.getScriptId())) {
                nsm.start(c, pnpc.getScriptId(), "rank_user", null);
            } else {
                nsm.start(c, pnpc.getScriptId(), null);
            }
        }
    }

    /** Whether an NPC does anything of its own when talked to. */
    private static boolean hasUsual(NPC npc) {
        int id = npc.getId();
        return AdminShop.of(id) != null || AdminShop.hasOwnScript(id) || Files.exists(Path.of("scripts", "npc", id + ".js")) || npc.hasShop()
                || id >= NpcId.GACHAPON_MIN && id <= NpcId.GACHAPON_MAX || isMapleTv(npc);
    }

    /** The Maple TV screens share one script, by their name. */
    private static boolean isMapleTv(NPC npc) {
        return npc.getName().endsWith("Maple TV");
    }

    /** What an NPC does when talked to: its shop, or its script. */
    private static void talk(Client c, NPC npc, int oid) {
        // a shop the customs folder gives the NPC opens, unless that folder has a script of its own for it
        if (AdminShop.of(npc.getId()) != null && !AdminShop.hasOwnScript(npc.getId())) {
            AdminShop.open(c, npc.getId());
            return;
        }

        // Custom handling to reduce the amount of scripts needed.
        if (npc.getId() >= NpcId.GACHAPON_MIN && npc.getId() <= NpcId.GACHAPON_MAX) {
            NPCScriptManager.getInstance().start(c, npc.getId(), "gachapon", null);
        } else if (isMapleTv(npc)) {
            NPCScriptManager.getInstance().start(c, npc.getId(), "mapleTV", null);
        } else {
            boolean hasNpcScript = NPCScriptManager.getInstance().start(c, npc.getId(), oid, null);
            if (!hasNpcScript) {
                if (!npc.hasShop()) {
                    log.warn("NPC {} ({}) is not coded", npc.getName(), npc.getId());
                    return;
                } else if (c.getPlayer().getShop() != null) {
                    c.sendPacket(PacketCreator.enableActions());
                    return;
                }

                npc.sendShop(c);
            }
        }
    }
}
