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

package server.partyquest;

import client.Character;
import constants.id.MapId;
import net.server.world.Party;
import server.ItemInformationProvider;
import server.TimerManager;
import server.life.LifeFactory;
import server.life.Monster;
import server.life.SpawnPoint;
import server.maps.MapManager;
import server.maps.MapleMap;
import tools.PacketCreator;
import tools.Pair;
import tools.Randomizer;

import java.awt.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ScheduledFuture;

import static java.util.concurrent.TimeUnit.SECONDS;

/**
 * Nett's Pyramid: five stages of as many monsters as you can beat, alone or as a party, while the Act Gauge runs down.
 * Hits are counted for each player, the gauge is everybody's. The numbers are the stage maps' own (mobMassacre).
 *
 * @author kevintjuh93
 */
public class Pyramid extends PartyQuest {
    public enum PyramidMode {
        EASY(40, 60), NORMAL(46, 60), HARD(51, 60), HELL(61, 200);

        public final int minLevel, maxLevel;

        PyramidMode(int minLevel, int maxLevel) {
            this.minLevel = minLevel;
            this.maxLevel = maxLevel;
        }

        public int getMode() {
            return ordinal();
        }
    }

    public static final int KILLS_INFO = 7760;      // where the kills for the Protector of Pharaoh medal are kept
    public static final int PASSED_INFO = 9708;     // the mode someone passed and has had no prize for yet
    private static final int LAST_STAGE = 5;
    private static final int SOLO_ROOMS = 5, PARTY_ROOMS = 10;
    private static final int WAVE_SECONDS = 3;
    private static final int TOMB_SECONDS = 60;
    private static final int YETI = 9700021;
    private static final int YETI_IN_90_SECONDS = 9700023;      // unseen; the Yeti comes out of it
    private static final int[][] YETIS = {{}, {YETI_IN_90_SECONDS}, {YETI}, {YETI, YETI_IN_90_SECONDS}, {YETI, YETI}};

    // by mode
    private static final int[] SOLO_DECREASE = {1, 2, 2, 3}, SOLO_COOL = {5, 6, 7, 8}, SOLO_MISS = {4, 5, 6, 7};
    private static final int[] PARTY_DECREASE = {3, 3, 5, 8}, PARTY_COOL = {5, 5, 8, 7}, PARTY_MISS = {10, 12, 14, 15};

    // for so many hits: a Pharaoh's Blessing (or none), and from the second on one use of Rage of Pharaoh
    private static final int[] BONUS_HITS = {250, 500, 1000, 1500, 2000, 2500, 3000};
    private static final int[] BONUS_BUFF = {2022585, 2022586, 2022587, 0, 2022588, 0, 0};

    /** Who is in a tomb, or was a moment ago: the clock that takes them out. */
    private static final Map<Integer, ScheduledFuture<?>> tombClocks = new HashMap<>();

    private static class Score {
        int kill, cool, miss, skill, bonuses;
    }

    private final PyramidMode mode;
    private final int firstMap;
    private final int gaugeTotal, decrease, coolAdd, missSub;
    private final Map<Integer, Score> scores = new HashMap<>();
    private int stage = 0, seconds, passed, earned, speech;
    private boolean over = false, won = false;
    private MapleMap map;
    private ScheduledFuture<?> timer;

    private Pyramid(Party party, PyramidMode mode, boolean solo, int firstMap) {
        super(party);
        this.mode = mode;
        this.firstMap = firstMap;
        int m = mode.getMode();
        gaugeTotal = solo ? 100 : 200;
        decrease = (solo ? SOLO_DECREASE : PARTY_DECREASE)[m];
        coolAdd = (solo ? SOLO_COOL : PARTY_COOL)[m];
        missSub = (solo ? SOLO_MISS : PARTY_MISS)[m];
    }

    /** Takes the party (or the one alone) into a free room; false when all of them are in use. */
    public static synchronized boolean start(Character leader, Party party, PyramidMode mode, boolean solo) {
        MapManager maps = leader.getClient().getChannelServer().getMapFactory();
        int base = (solo ? MapId.NETTS_PYRAMID_SOLO_BASE : MapId.NETTS_PYRAMID_PARTY_BASE) + mode.getMode() * 1000;
        for (int room = 0; room < (solo ? SOLO_ROOMS : PARTY_ROOMS); room++) {
            boolean free = true;
            for (int i = 0; i < LAST_STAGE && free; i++) {
                free = maps.getMap(base + i * 100 + room).getCharacters().isEmpty();
            }
            if (free) {
                Pyramid pyramid = new Pyramid(party, mode, solo, base + room);
                for (Character chr : pyramid.getParticipants()) {
                    pyramid.scores.put(chr.getId(), new Score());
                    chr.setPartyQuest(pyramid);
                }
                pyramid.nextStage();
                pyramid.timer = TimerManager.getInstance().register(pyramid::tick, 1000, 1000);
                return true;
            }
        }
        return false;
    }

    private void nextStage() {
        MapleMap next = getParticipants().get(0).getClient().getChannelServer().getMapFactory().getMap(firstMap + stage * 100);
        next.clearMapObjects();
        next.restoreMapSpawnPoints();   // clearing closes them
        List<Character> team;
        synchronized (this) {
            stage++;
            seconds = stage == 1 ? 120 : 180;
            passed = 0;
            earned = 0;
            speech = Randomizer.rand(55, 61);
            map = next;
            team = List.copyOf(getParticipants());
        }

        for (Character chr : team) {
            chr.changeMap(next, next.getPortal(0));
            sendCounts(chr);
        }
        next.broadcastMessage(PacketCreator.getClock(seconds));
        next.broadcastMessage(PacketCreator.pyramidGauge(0));
        next.broadcastMessage(PacketCreator.showEffect("killing/first/start"));
        next.broadcastMessage(PacketCreator.showEffect("killing/first/stage"));
        next.broadcastMessage(PacketCreator.showEffect("killing/first/number/" + stage));

        List<SpawnPoint> spots = List.copyOf(next.getAllMonsterSpawn());
        for (int id : YETIS[stage - 1]) {
            next.spawnMonsterOnGroundBelow(LifeFactory.getMonster(id), spots.get(Randomizer.nextInt(spots.size())).getPosition());
        }
    }

    private void sendCounts(Character chr) {
        Score s = scores.get(chr.getId());
        chr.sendPacket(PacketCreator.getEnergy("massacre_hit", s.kill));
        chr.sendPacket(PacketCreator.getEnergy("massacre_cool", s.cool));
        chr.sendPacket(PacketCreator.getEnergy("massacre_miss", s.miss));
        chr.sendPacket(PacketCreator.getEnergy("massacre_skill", s.skill));
    }

    private void tick() {
        boolean stageOver, lost;
        synchronized (this) {
            if (over) {
                return;
            }
            // whoever died and went on, left or went offline is out; the others play on
            getParticipants().removeIf(chr -> !chr.isLoggedinWorld() || chr.getMap() != map);
            passed++;
            stageOver = passed >= seconds;
            lost = getParticipants().isEmpty() || !stageOver && gauge() <= 0;
            over = lost || stageOver && stage == LAST_STAGE;
            won = over && !lost;
        }

        if (over) {
            finish();
        } else if (stageOver) {
            nextStage();
        } else {
            if (passed % WAVE_SECONDS == 0) {
                map.instanceMapRespawn();
            }
            if (seconds - passed == speech) {
                map.broadcastMessage(PacketCreator.showEffect("killing/yeti" + Randomizer.nextInt(5)));
            }
        }
    }

    private void finish() {
        timer.cancel(false);
        if (!won) {
            map.broadcastMessage(PacketCreator.showEffect("killing/fail"));
        }
        MapleMap result = null;
        for (Character chr : List.copyOf(getParticipants())) {
            if (won) {
                chr.updateAreaInfo(PASSED_INFO, String.valueOf(mode.getMode()));
            }
            if (result == null) {
                result = chr.getClient().getChannelServer().getMapFactory().getMap(MapId.NETTS_PYRAMID + mode.getMode());
            }
            chr.changeMap(result, result.getPortal(0));
        }
        map.clearMapObjects();
    }

    private int gauge() {
        return gaugeTotal - passed * decrease + earned;
    }

    /** What is won back counts only as far as the gauge is full. */
    private void earn(int amount) {
        earned = Math.min(earned + amount, passed * decrease);
        map.broadcastMessage(PacketCreator.pyramidGauge(earned));
    }

    /** Someone hit a monster here (0 damage: missed it). False when that does it no harm. */
    public boolean hit(Character chr, Monster monster, int damage, int skill) {
        int buff = 0;
        boolean harm = damage > 0;
        synchronized (this) {
            Score s = scores.get(chr.getId());
            if (over || s == null || chr.getMap() != map || !monster.isAlive()) {
                return false;
            }
            if (monster.getId() == YETI && !isRage(skill)) {
                harm = false;
            }

            if (harm) {
                Pair<Integer, Integer> cool = monster.getStats().getCool();
                if (cool != null && damage >= cool.getLeft() && Randomizer.nextInt(100) < cool.getRight()) {
                    s.cool++;
                    earn(coolAdd);
                    chr.sendPacket(PacketCreator.getEnergy("massacre_cool", s.cool));
                } else {
                    s.kill++;
                    earn(1);
                    chr.sendPacket(PacketCreator.getEnergy("massacre_hit", s.kill));
                }
                if (s.bonuses < BONUS_HITS.length && s.kill + s.cool >= BONUS_HITS[s.bonuses]) {
                    buff = BONUS_BUFF[s.bonuses];
                    if (s.bonuses > 0) {
                        s.skill++;
                        chr.sendPacket(PacketCreator.getEnergy("massacre_skill", s.skill));
                    }
                    s.bonuses++;
                }
            } else {
                s.miss++;
                earn(-missSub);
                chr.sendPacket(PacketCreator.getEnergy("massacre_miss", s.miss));
            }
        }

        if (buff != 0) {
            ItemInformationProvider.getInstance().getItemEffect(buff).applyTo(chr);
        }
        if (!harm && monster.getStats().removeOnMiss()) {
            map.killMonster(monster, null, false, (short) 0);
        }
        return harm;
    }

    public static boolean isRage(int skill) {
        return skill % 10000000 == 1020 || skill == 20011020;
    }

    /** Rage of Pharaoh: false when none is left. */
    public synchronized boolean useSkill(Character chr) {
        Score s = scores.get(chr.getId());
        if (over || s == null || s.skill < 1) {
            return false;
        }
        s.skill--;
        chr.sendPacket(PacketCreator.getEnergy("massacre_skill", s.skill));
        return true;
    }

    /** The result, once: on the map after the stages, wherever they ended. */
    public void sendScore(Character chr) {
        Score s;
        synchronized (this) {
            s = scores.remove(chr.getId());
        }
        chr.setPartyQuest(null);
        if (s == null) {
            return;
        }

        int hits = s.kill + s.cool, m = mode.getMode();
        int rank = !won || hits < 500 ? 4 : hits >= 3000 ? 0 : hits >= 2000 ? 1 : hits >= 1500 ? 2 : 3;
        int exp = s.kill * 2 + s.cool * 10 + switch (rank) {
            case 0 -> 60500 + 5500 * m;
            case 1 -> 55000 + 5000 * m;
            case 2 -> 46750 + 4250 * m;
            case 3 -> 22000 + 2000 * m;
            default -> 0;
        };
        for (int buff : BONUS_BUFF) {
            if (buff != 0) {
                chr.cancelEffect(buff);
            }
        }
        chr.sendPacket(PacketCreator.getEnergy("massacre_hit", s.kill));
        chr.sendPacket(PacketCreator.getEnergy("massacre_cool", s.cool));
        chr.sendPacket(PacketCreator.getEnergy("massacre_miss", s.miss));
        chr.sendPacket(PacketCreator.pyramidScore((byte) rank, exp));
        chr.gainExp(exp, true, true);
        chr.updateAreaInfo(KILLS_INFO, String.valueOf(getKills(chr) + hits));
    }

    /** Everything someone has beaten in the Pyramid. */
    public static int getKills(Character chr) {
        String kept = chr.getAreaInfo(KILLS_INFO);
        return kept == null || kept.isEmpty() ? 0 : Integer.parseInt(kept);
    }

    /** Pharaoh Yeti's Tomb: a minute with the little Yetis, alone. False when every tomb is in use. */
    public static synchronized boolean enterTomb(Character chr, int mode) {
        boolean hell = mode == PyramidMode.HELL.getMode();
        MapManager maps = chr.getClient().getChannelServer().getMapFactory();
        for (int id = hell ? 926010070 : 926010010; id <= (hell ? 926010089 : 926010069); id++) {
            MapleMap tomb = maps.getMap(id);
            if (!tomb.getCharacters().isEmpty()) {
                continue;
            }
            tomb.clearMapObjects();
            chr.changeMap(tomb, tomb.getPortal(0));
            tomb.broadcastMessage(PacketCreator.getClock(TOMB_SECONDS));
            tomb.broadcastMessage(PacketCreator.showEffect("killing/bonus/bonus"));
            tomb.broadcastMessage(PacketCreator.showEffect("killing/bonus/stage"));
            int yetis = Math.min(30 + 10 * mode, 50);
            for (int i = 0; i < yetis; i++) {       // on the two ledges and the floor
                Point spot = switch (i % 4) {
                    case 0 -> new Point(Randomizer.rand(-480, -205), -115);
                    case 1 -> new Point(Randomizer.rand(205, 480), -115);
                    default -> new Point(Randomizer.rand(-480, 480), 60);
                };
                tomb.spawnMonsterOnGroundBelow(LifeFactory.getMonster(hell ? 9700029 : 9700019), spot);
            }
            ScheduledFuture<?> clock = TimerManager.getInstance().schedule(() -> {
                if (chr.isLoggedinWorld() && chr.getMap() == tomb) {
                    chr.changeMap(MapId.NETTS_PYRAMID_DUNES);
                }
            }, SECONDS.toMillis(TOMB_SECONDS));
            ScheduledFuture<?> before = tombClocks.put(chr.getId(), clock);
            if (before != null) {       // they left that one early
                before.cancel(false);
            }
            return true;
        }
        return false;
    }
}
