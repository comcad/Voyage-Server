package server.life;

import client.Character;
import server.TimerManager;
import server.maps.MapleMap;
import server.maps.Reactor;
import tools.PacketCreator;
import tools.Randomizer;

import java.awt.*;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Balrog: a body and two claws that are fought, and one more monster that stands for all of him. That one has the HP
 * bar, with as much HP as the three parts together, speaks his last words, and is the dark shape he hides in: it is
 * disabled (out of sight) until then.
 * <p>
 * Until he is awake the hits on him are only added up (getHeldDamage) and take no HP. His left claw is sealed; it can't
 * be hurt, and the event frees it. From then on the bar shows, the parts lose HP, and he loses the same.
 * <p>
 * Now and then he hides to recover: the body goes out of sight, the dark shape comes in its place (blows do nothing to
 * it) and calls small Balrogs, and one of the three altars lights up. Three plain hits on the altar bring him back; if
 * it goes out by itself his body has all its HP again.
 */
public class BalrogFight {
    private static final long FIRST_HIDING = 100 * 1000;    // from his left claw breaking free
    private static final long NEXT_HIDING = 90 * 1000;      // from the end of the last one
    private static final long ALTAR_WATCH = 200;
    private static final int ALTARS = 3;
    private static final int ALTAR_OUT = 0, ALTAR_LIT = 1, ALTAR_BROKEN = 4, ALTAR_EXPIRED = 5;    // its states

    private final MapleMap map;
    private final Monster whole;
    private final Monster body;
    private final List<Monster> parts = new CopyOnWriteArrayList<>();
    private final AtomicLong heldDamage = new AtomicLong();
    private volatile boolean awake = false;
    private volatile boolean hiding = false;
    private boolean over = false;
    private Reactor altar = null;
    private boolean calledAgain = false;
    private ScheduledFuture<?> timer = null;

    public BalrogFight(MapleMap map, int wholeId, int bodyId, int rightClawId, int sealedClawId, Point pos) {
        this.map = map;

        whole = LifeFactory.getMonster(wholeId);
        whole.setHpHeld(true);
        whole.setHpBarHidden(true);
        whole.setShut(false, true);
        map.spawnMonsterOnGroundBelow(whole, pos);

        body = LifeFactory.getMonster(bodyId);
        body.disableDrops();    // his treasure is in the next room
        addPart(body);
        map.spawnMonsterOnGroundBelow(body, pos);

        Monster rightClaw = LifeFactory.getMonster(rightClawId);
        addPart(rightClaw);
        map.spawnMonsterOnGroundBelow(rightClaw, pos);

        Monster sealedClaw = LifeFactory.getMonster(sealedClawId);
        sealedClaw.setHpHeld(true);
        map.spawnMonsterOnGroundBelow(sealedClaw, pos);
    }

    public final void addPart(Monster part) {
        part.setHpHeld(!awake);
        part.addListener(new MonsterListener() {
            @Override
            public void monsterKilled(int aniTime) {}

            @Override
            public void monsterDamaged(Character from, int trueDmg) {
                if (!awake) {
                    heldDamage.addAndGet(trueDmg);
                } else if (!(hiding && part == body)) {
                    whole.applyFakeDamage(from, trueDmg, true);
                }
            }

            @Override
            public void monsterHealed(int trueHeal) {
                if (awake) {
                    whole.addHp(trueHeal);
                }
            }
        });
        parts.add(part);
    }

    public long getHeldDamage() {
        return heldDamage.get();
    }

    public synchronized void wake() {
        awake = true;
        for (Monster part : parts) {
            part.setHpHeld(false);
        }

        whole.setHpBarHidden(false);
        map.broadcastMessage(whole.makeBossHPBarPacket());
        timer = TimerManager.getInstance().schedule(this::hide, FIRST_HIDING);
    }

    private synchronized void hide() {
        if (over || !body.isAlive()) {
            return;
        }

        hiding = true;
        calledAgain = false;
        body.setHpHeld(true);
        body.setShut(false, true);
        whole.setShut(false, false);    // he turns dark...
        whole.setShut(true, false);     // ...and nothing touches him
        whole.readySkills();

        altar = map.getReactorByName("totem" + (1 + Randomizer.nextInt(ALTARS)));
        altar.forceHitReactor((byte) ALTAR_LIT);
        map.broadcastMessage(PacketCreator.serverNotice(6, "Use regular attacks to strike the altar and call Balrog, who is recovering his strength."));
        timer = TimerManager.getInstance().register(this::watchAltar, ALTAR_WATCH, ALTAR_WATCH);
    }

    private synchronized void watchAltar() {
        if (over || !hiding) {
            return;
        }

        int state = altar.getState();
        if (state == ALTAR_BROKEN) {
            comeBack(false);
        } else if (state == ALTAR_EXPIRED || state == ALTAR_OUT) {
            comeBack(true);
        } else if (!calledAgain) {
            calledAgain = whole.readySkills();     // the small Balrogs come three at a time, twice
        }
    }

    private void comeBack(boolean recovered) {
        timer.cancel(false);
        if (recovered) {
            body.heal(body.getMaxHp() - body.getHp(), 0);
            map.broadcastMessage(whole.makeBossHPBarPacket());
        }

        whole.setShut(false, true);
        body.setShut(false, false);
        body.setHpHeld(false);
        hiding = false;
        timer = TimerManager.getInstance().schedule(this::hide, NEXT_HIDING);
    }

    /** No more hiding: the fight is over, won or not. */
    public synchronized void stop() {
        over = true;
        if (timer != null) {
            timer.cancel(false);
        }
    }

    /** All three parts are down: he goes too. */
    public void finish() {
        stop();
        whole.forgetAttackers();
        whole.setShut(true, false);
        map.killMonster(whole, null, false, (short) 0);
    }
}
