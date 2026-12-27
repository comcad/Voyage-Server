package server.life;

import client.Character;
import server.maps.MapleMap;

import java.awt.*;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Balrog: a body and two claws that are fought, and one more monster that stands for all of him: it has the HP bar, with
 * as much HP as the three parts together, and speaks his last words. Only then is it put on the map: standing there it
 * is the dark shape he hides in.
 * <p>
 * Until he is awake the hits on him are only added up (getHeldDamage) and take no HP. His left claw is sealed; it can't
 * be hurt, and the event frees it. From then on the bar shows, the parts lose HP, and he loses the same.
 */
public class BalrogFight {
    private final MapleMap map;
    private final Monster whole;
    private final List<Monster> parts = new CopyOnWriteArrayList<>();
    private final AtomicLong heldDamage = new AtomicLong();
    private volatile boolean awake = false;

    public BalrogFight(MapleMap map, int wholeId, int bodyId, int rightClawId, int sealedClawId, Point pos) {
        this.map = map;

        whole = LifeFactory.getMonster(wholeId);
        whole.setMap(map);
        whole.setPosition(map.getGroundBelow(pos));

        Monster body = LifeFactory.getMonster(bodyId);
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
                if (awake) {
                    whole.applyFakeDamage(from, trueDmg, true);
                } else {
                    heldDamage.addAndGet(trueDmg);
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

    public void wake() {
        awake = true;
        for (Monster part : parts) {
            part.setHpHeld(false);
        }

        map.broadcastMessage(whole.makeBossHPBarPacket());
    }

    /** All three parts are down: he goes too. */
    public void finish() {
        whole.forgetAttackers();
        map.spawnMonster(whole);
        map.killMonster(whole, null, false, (short) 0);
    }
}
