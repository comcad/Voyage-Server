package client;

import client.inventory.InventoryType;
import client.inventory.Item;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import server.maps.MapleMap;
import tools.DatabaseConnection;
import tools.PacketCreator;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;

/**
 * Hit numbers made in Voyage-Editor: items of the Cash tab, 5600000 to 5600999. Using one puts its numbers on what you
 * hit, for everyone to see; using it again takes them off, using another changes to that one: one set at a time. The item stays. Which one
 * is on is kept with the character, and counts only while the item is there and hasn't run out. Nobody is told
 * anything about a character who has none on.
 */
public final class HitNumbers {
    private static final Logger log = LoggerFactory.getLogger(HitNumbers.class);
    private static final int FIRST = 5600000, LAST = 5600999;

    private HitNumbers() {
    }

    public static boolean isHitNumbers(int itemId) {
        return itemId >= FIRST && itemId <= LAST;
    }

    /** Puts one on, or takes it off when it is on; `item`: what the slot named really holds. */
    public static void use(Client c, Item item, int itemId) {
        Character chr = c.getPlayer();
        if (item != null && item.getItemId() == itemId && has(chr, itemId) && chr.isAlive()) {
            put(chr, chr.getHitNumbers() == itemId ? 0 : itemId);
        }
        c.sendPacket(PacketCreator.enableActions());
    }

    /** As a character comes in: one whose item was put away, or has run out, since is off for good. */
    public static void check(Character chr) {
        if (chr.getHitNumbersSet() != 0 && chr.getHitNumbers() == 0) {
            chr.setHitNumbers(0);
            save(chr.getId(), 0);
        }
    }

    /** Off again when the item that was on is gone. */
    public static void itemGone(Character chr, int itemId) {
        if (isHitNumbers(itemId) && chr.getHitNumbersSet() == itemId && chr.getHitNumbers() == 0) {
            put(chr, 0);
        }
    }

    /** Whether the character has the item, and it hasn't run out. */
    static boolean has(Character chr, int itemId) {
        long now = System.currentTimeMillis();
        for (Item item : chr.getInventory(InventoryType.CASH).listById(itemId)) {
            if (item.getExpiration() == -1 || item.getExpiration() > now) {
                return true;
            }
        }
        return false;
    }

    private static void put(Character chr, int itemId) {
        chr.setHitNumbers(itemId);
        save(chr.getId(), itemId);

        chr.sendPacket(PacketCreator.hitNumbers(chr.getId(), itemId));
        MapleMap map = chr.getMap();
        if (map != null) {
            if (chr.isHidden()) {
                map.broadcastGMMessage(chr, PacketCreator.hitNumbers(chr.getId(), itemId), false);
            } else {
                map.broadcastMessage(chr, PacketCreator.hitNumbers(chr.getId(), itemId), false);
            }
        }
    }

    private static void save(int chrId, int itemId) {
        try (Connection con = DatabaseConnection.getConnection();
             PreparedStatement ps = con.prepareStatement("UPDATE characters SET hitnumbers = ? WHERE id = ?")) {
            ps.setInt(1, itemId);
            ps.setInt(2, chrId);
            ps.executeUpdate();
        } catch (SQLException e) {
            log.error("Could not keep the hit numbers of character {}", chrId, e);
        }
    }
}
