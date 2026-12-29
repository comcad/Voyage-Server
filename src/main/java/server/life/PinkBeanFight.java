package server.life;

import client.Character;
import client.inventory.Item;
import server.TimerManager;
import server.maps.MapleMap;
import server.maps.Reactor;

import java.awt.*;
import java.util.List;
import java.util.concurrent.ScheduledFuture;

/**
 * Pink Bean's guardians: five waves of them, from one to all five. Each wave has a monster of its own that stands for
 * all of it. That one is out of sight and has the HP bar, with as much HP as the wave's guardians together, and loses
 * what they lose. The guardians that do not fight, or are down, are statues.
 * <p>
 * With the last wave gone the thunder strikes (an item for the reactor in the middle), which breaks the Pink Bean
 * nobody can hurt and brings out the real one: reactor 2708000 and the event do that.
 */
public class PinkBeanFight {
    private static final int SHELL = 8820000;
    private static final int THUNDER = 4001193, THUNDER_REACTOR = 2708000;
    private static final int FIRST_STATUE = 8820019, LAST_STATUE = 8820027;

    private static final long STATUE_TIME = 500;     // the last one down has turned to stone by then

    private record Wave(int whole, List<Integer> guardians, List<Integer> statues) {}

    private static final List<Wave> WAVES = List.of(
            new Wave(8820010, List.of(8820003), List.of(8820019, 8820021, 8820022, 8820023)),
            new Wave(8820011, List.of(8820003, 8820004), List.of(8820019, 8820026, 8820027)),
            new Wave(8820012, List.of(8820003, 8820004, 8820005), List.of(8820019, 8820027)),
            new Wave(8820013, List.of(8820003, 8820004, 8820005, 8820006), List.of(8820019)),
            new Wave(8820014, List.of(8820002, 8820015, 8820016, 8820017, 8820018), List.of()));

    private final MapleMap map;
    private final Point pos;
    private Monster whole = null;
    private int wave = -1;
    private int standing = 0;
    private boolean over = false;
    private ScheduledFuture<?> timer = null;

    public PinkBeanFight(MapleMap map, Point pos) {
        this.map = map;
        this.pos = pos;
    }

    public synchronized void start() {
        if (wave >= 0) {
            return;
        }

        Monster shell = LifeFactory.getMonster(SHELL);
        shell.disableDrops();
        shell.setHpHeld(true);     // hits do nothing to him
        map.spawnMonsterOnGroundBelow(shell, pos);
        nextWave();
    }

    private synchronized void nextWave() {
        if (over) {
            return;
        }

        clear();
        wave++;
        if (wave == WAVES.size()) {
            strike();
            return;
        }

        Wave now = WAVES.get(wave);
        whole = LifeFactory.getMonster(now.whole());
        whole.setHpHeld(true);
        map.spawnMonsterOnGroundBelow(whole, pos);

        for (int statue : now.statues()) {
            spawnStatue(statue);
        }

        standing = now.guardians().size();
        for (int guardian : now.guardians()) {
            Monster mob = LifeFactory.getMonster(guardian);
            mob.addListener(listener(whole));
            map.spawnMonsterOnGroundBelow(mob, pos);
        }
    }

    private MonsterListener listener(Monster whole) {
        return new MonsterListener() {
            @Override
            public void monsterKilled(int aniTime) {
                guardianDown(aniTime);
            }

            @Override
            public void monsterDamaged(Character from, int trueDmg) {
                whole.applyFakeDamage(from, trueDmg, true);
            }

            @Override
            public void monsterHealed(int trueHeal) {
                whole.addHp(trueHeal);
            }
        };
    }

    private synchronized void guardianDown(int aniTime) {
        standing--;
        if (standing == 0 && !over) {
            timer = TimerManager.getInstance().schedule(this::nextWave, aniTime + STATUE_TIME);
        }
    }

    private void spawnStatue(int id) {
        Monster statue = LifeFactory.getMonster(id);
        map.spawnMonsterOnGroundBelow(statue, pos);
    }

    /** The wave is over: the statues of it go, and what stood for it. */
    private void clear() {
        for (Monster mob : map.getAllMonsters()) {
            int id = mob.getId();
            if (id >= FIRST_STATUE && id <= LAST_STATUE || mob == whole) {
                mob.forgetAttackers();
                map.killMonster(mob, null, false, (short) 0);
            }
        }
        whole = null;
    }

    private void strike() {
        Reactor middle = map.getReactorById(THUNDER_REACTOR);
        List<Character> players = map.getAllPlayers();
        if (middle != null && !players.isEmpty()) {
            Character dropper = players.get(0);
            map.spawnItemDrop(dropper, dropper, new Item(THUNDER, (short) 0, (short) 1), middle.getPosition(), true, true);
        }
    }

    /** The event is over: no more waves. */
    public synchronized void stop() {
        over = true;
        if (timer != null) {
            timer.cancel(false);
        }
    }
}
