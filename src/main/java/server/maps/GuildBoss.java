package server.maps;

import client.Client;
import net.server.guild.GuildPackets;
import server.TimerManager;
import server.life.Monster;
import tools.Randomizer;

import java.util.concurrent.ScheduledFuture;

/**
 * The healer over the guild quest's boss and the pulley that draws it up (the map's "healer" and "pulley").
 * While the boss lives the healer sinks to the bottom, and heals the boss as long as it hangs there; a hit on the pulley
 * draws it up to the top again, from where it sinks once more.
 */
public class GuildBoss {
    private static final int STEP = 200;        // ms between two moves
    private static final int HEAL = 3300;       // ms between two heals

    private final MapleMap map;
    private final int top, bottom, fall, rise, healMin, healMax;

    private int y;
    private boolean pulled = false;
    private long healed = 0;
    private Monster boss = null;
    private ScheduledFuture<?> moves = null;

    public GuildBoss(MapleMap map, int top, int bottom, int fall, int rise, int healMin, int healMax) {
        this.map = map;
        this.top = top;
        this.bottom = bottom;
        this.fall = fall;
        this.rise = rise;
        this.healMin = healMin;
        this.healMax = healMax;
        this.y = top;
    }

    public synchronized void start(Monster boss) {
        stop();
        this.boss = boss;
        moves = TimerManager.getInstance().register(this::move, STEP, STEP);
    }

    private synchronized void stop() {
        if (moves != null) {
            moves.cancel(false);
            moves = null;
        }
        boss = null;
    }

    private synchronized void move() {
        if (boss == null) {
            return;
        }
        if (!boss.isAlive() || map.getMonsterByOid(boss.getObjectId()) != boss) {
            stop();
            return;
        }

        if (pulled) {
            setY(Math.max(top, y - rise));
            if (y == top) {
                setPulled(false);
            }
        } else if (y < bottom) {
            setY(Math.min(bottom, y + fall));
            healed = System.currentTimeMillis();
        } else if (System.currentTimeMillis() - healed >= HEAL) {
            healed = System.currentTimeMillis();
            boss.heal(Randomizer.rand(healMin, healMax), 0);
        }
    }

    private void setY(int y) {
        this.y = y;
        map.broadcastMessage(GuildPackets.GuildBoss_HealerMove((short) y));
    }

    private void setPulled(boolean pulled) {
        this.pulled = pulled;
        map.broadcastMessage(GuildPackets.GuildBoss_PulleyStateChange((byte) (pulled ? 1 : 0)));
    }

    /** Someone hit the pulley. */
    public synchronized void pull() {
        if (boss != null && !pulled && y > top) {
            setPulled(true);
        }
    }

    /** Where the healer is and whether it's on its way up, for someone who comes in. */
    public synchronized void sendTo(Client c) {
        if (y != top) {
            c.sendPacket(GuildPackets.GuildBoss_HealerMove((short) y));
            c.sendPacket(GuildPackets.GuildBoss_PulleyStateChange((byte) (pulled ? 1 : 0)));
        }
    }
}
