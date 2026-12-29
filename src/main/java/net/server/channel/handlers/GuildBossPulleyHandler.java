package net.server.channel.handlers;

import client.Character;
import client.Client;
import net.AbstractPacketHandler;
import net.packet.InPacket;
import server.maps.GuildBoss;

/** A hit on the pulley over the guild quest's boss. */
public final class GuildBossPulleyHandler extends AbstractPacketHandler {
    @Override
    public void handlePacket(InPacket p, Client c) {
        Character chr = c.getPlayer();
        GuildBoss guildBoss = chr.getMap().getGuildBoss();
        if (guildBoss != null && chr.isAlive()) {
            guildBoss.pull();
        }
    }
}
