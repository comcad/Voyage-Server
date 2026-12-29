package server.partyquest;

import client.Character;
import client.Disease;
import client.PartyQuestRecord;
import config.YamlConfig;
import constants.string.LanguageConstants;
import net.packet.Packet;
import net.server.Server;
import net.server.channel.Channel;
import net.server.world.Party;
import net.server.world.PartyCharacter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import server.TimerManager;
import server.life.LifeFactory;
import server.life.MobSkillType;
import server.life.Monster;
import server.maps.MapleMap;
import server.maps.Reactor;
import server.partyquest.CarnivalFactory.MCSkill;
import tools.PacketCreator;
import tools.Pair;
import tools.Randomizer;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ScheduledFuture;

import static java.util.concurrent.TimeUnit.MINUTES;
import static java.util.concurrent.TimeUnit.SECONDS;

/**
 * One match of the Monster Carnival, from the moment both parties enter the field until they are moved out of it. The
 * players of a team are the match's own list, taken when it starts: someone who leaves is taken off it and the others
 * play on, and a team with no one left has lost.
 *
 * @author Drago (Dragohe4rt)
 */
public class MonsterCarnival {
    private static final Logger log = LoggerFactory.getLogger(MonsterCarnival.class);

    public static final int RED = 0, BLUE = 1;

    /** Why something could not be called (MONSTER_CARNIVAL_MESSAGE); 0 is that it could. */
    public static final int CALLED = 0, NOT_ENOUGH_CP = 1, NO_MORE_MONSTERS = 2, NO_MORE_PROTECTORS = 3,
            ALREADY_CALLED = 4, UNKNOWN_ERROR = 5;

    /** How it ended (MONSTER_CARNIVAL_RESULT). */
    private static final int WON = 8, LOST = 9, DRAWN = 10, ABANDONED = 11;

    /** A team that is gone this early leaves the match without a result; later on it has lost. */
    private static final long TOO_EARLY = MINUTES.toMillis(2);
    /** The field's time runs this long past the ten minutes of the match. */
    private static final int LEAD_SECONDS = 10;
    private static final int FINISH_SECONDS = 12;
    private static final int PARTY_SKILL_CHANCE = 80;

    private enum State {PLAYING, ENDED, OVER}

    private static final class Team {
        final List<Character> players = new ArrayList<>();
        Character leader;
        int cp, totalCp, summons;
        int[] summoned = new int[0];
    }

    private final Team[] teams = {new Team(), new Team()};
    private final boolean cpq1;
    private final int room;
    private final Channel channel;
    private final MapleMap map;
    private final long startTime = System.currentTimeMillis();

    private State state = State.PLAYING;
    private boolean overtime = false;
    private long endTime;
    private int playedSeconds;
    private ScheduledFuture<?> timer, respawnTask;

    /** @param room the field's place in the list of fields, from 0 */
    public MonsterCarnival(Party red, Party blue, int mapid, boolean cpq1, int room) {
        this.cpq1 = cpq1;
        this.room = room;
        channel = Server.getInstance().getWorld(red.getLeader().getWorld()).getChannel(red.getLeader().getChannel());
        map = channel.getMapFactory().getDisposableMap(mapid);
        channel.initMonsterCarnival(cpq1, room);

        gather(teams[RED], red);
        gather(teams[BLUE], blue);

        int seconds = map.getTimeDefault() - LEAD_SECONDS;
        endTime = startTime + SECONDS.toMillis(seconds);
        timer = TimerManager.getInstance().schedule(this::timeUp, SECONDS.toMillis(seconds));
        respawnTask = TimerManager.getInstance().register(map::respawn, YamlConfig.config.server.RESPAWN_INTERVAL);

        for (int team : new int[]{RED, BLUE}) {
            for (Character chr : playersOf(team)) {
                chr.resetCP();
                chr.setFestivalPoints(0);
                chr.setTeam(team);
                chr.setMonsterCarnival(this);
                PartyQuestRecord.tried(chr, recordQuest());
            }
        }
        for (int team : new int[]{RED, BLUE}) {
            for (Character chr : playersOf(team)) {
                chr.forceChangeMap(map, map.getPortal(team == RED ? "red00" : "blue00"));
            }
        }
    }

    private void gather(Team team, Party party) {
        for (PartyCharacter member : party.getPartyMembers()) {
            Character chr = member.getPlayer();
            if (chr != null) {
                team.players.add(chr);
                if (team.leader == null || member.getId() == party.getLeaderId()) {
                    team.leader = chr;
                }
            }
        }
        team.summoned = new int[map.getMobsToSpawn().size()];
    }

    private int recordQuest() {
        return cpq1 ? PartyQuestRecord.MONSTER_CARNIVAL : PartyQuestRecord.MONSTER_CARNIVAL_2;
    }

    private synchronized List<Character> playersOf(int team) {
        return new ArrayList<>(teams[team].players);
    }

    private synchronized List<Character> everyone() {
        List<Character> all = new ArrayList<>(teams[RED].players);
        all.addAll(teams[BLUE].players);
        return all;
    }

    /** To both teams, those in the revival room too. */
    private void broadcast(Packet packet) {
        for (Character chr : everyone()) {
            chr.sendPacket(packet);
        }
    }

    public int getRoom() {
        return room;
    }

    public MapleMap getEventMap() {
        return map;
    }

    public synchronized boolean isPlaying() {
        return state == State.PLAYING;
    }

    public int getTimeLeftSeconds() {
        return (int) Math.max(0, (endTime - System.currentTimeMillis() + 500) / 1000);
    }

    public synchronized int getCP(int team) {
        return teams[team].cp;
    }

    public synchronized int getTotalCP(int team) {
        return teams[team].totalCp;
    }

    /** How often a team has called each of the field's monsters. */
    public synchronized int[] getSummoned(int team) {
        return teams[team].summoned.clone();
    }

    public void gainCP(int team, int gain) {
        int cp, total;
        synchronized (this) {
            Team t = teams[team];
            t.cp += gain;
            if (gain > 0) {
                t.totalCp += gain;
            }
            cp = t.cp;
            total = t.totalCp;
        }
        broadcast(PacketCreator.CPUpdate(true, cp, total, team));
    }

    // ------------------------------------------------------------------ what a team can call

    /** Calls the monster at this place of the field's list; from then on it comes back like the field's own. */
    public synchronized int summonMonster(Character chr, int num) {
        List<Pair<Integer, Integer>> mobs = map.getMobsToSpawn();
        Team team = teams[chr.getTeam()];
        if (state != State.PLAYING || num < 0 || num >= mobs.size()) {
            return UNKNOWN_ERROR;
        }
        if (chr.getCP() < mobs.get(num).getRight()) {
            return NOT_ENOUGH_CP;
        }
        List<CarnivalSpawnPoint> places = map.getCarnivalSpawns(chr.getTeam());
        if (team.summons >= map.getMaxMobs() || places.isEmpty()) {
            return NO_MORE_MONSTERS;
        }

        CarnivalSpawnPoint place = places.get(Randomizer.nextInt(places.size()));
        Monster mob = LifeFactory.getMonster(mobs.get(num).getLeft());
        mob.setPosition(place.position());
        mob.setFh(place.fh());
        map.addMonsterSpawn(mob, 1, chr.getTeam());
        map.addAllMonsterSpawn(mob, 1, chr.getTeam());

        team.summons++;
        team.summoned[num]++;
        return CALLED;
    }

    /** Sets up a protector: it strengthens its team's monsters until the other team breaks it. */
    public synchronized int summonProtector(Character chr, int num) {
        MCSkill protector = CarnivalFactory.getInstance().getGuardian(num);
        if (state != State.PLAYING || protector == null) {
            return UNKNOWN_ERROR;
        }
        if (chr.getCP() < protector.cpLoss()) {
            return NOT_ENOUGH_CP;
        }
        return map.spawnGuardian(chr.getTeam(), num);
    }

    public int useSkill(Character chr, int num) {
        List<Integer> skills = map.getSkillIds();
        MCSkill skill = num < 0 || num >= skills.size() ? null : CarnivalFactory.getInstance().getSkill(skills.get(num));
        if (skill == null || !isPlaying()) {
            return UNKNOWN_ERROR;
        }
        if (chr.getCP() < skill.cpLoss()) {
            return NOT_ENOUGH_CP;
        }
        if (!sometimesFails(skill) || Randomizer.nextInt(100) < PARTY_SKILL_CHANCE) {
            castOnOpponents(chr, skill);
        }
        return CALLED;
    }

    private static boolean sometimesFails(MCSkill skill) {
        MobSkillType type = skill.mobSkillType();
        return type == MobSkillType.DARKNESS || type == MobSkillType.WEAKNESS || type == MobSkillType.POISON || type == MobSkillType.SLOW;
    }

    /** One of the other team, or all of it: those alive in the field. */
    public void castOnOpponents(Character chr, MCSkill skill) {
        if (!isPlaying()) {
            return;
        }
        List<Character> targets = playersOf(chr.getTeam() == RED ? BLUE : RED);
        targets.removeIf(target -> !target.isAlive() || target.getMap() != map);
        if (targets.isEmpty()) {
            return;
        }
        if (!skill.targetsAll()) {
            targets = List.of(targets.get(Randomizer.nextInt(targets.size())));
        }

        Disease disease = skill.getDisease();
        for (Character target : targets) {
            if (disease == null) {
                target.dispel();
            } else {
                target.giveDebuff(disease, skill.getSkill());
            }
        }
    }

    /** A protector was broken. */
    public synchronized void protectorBroken(Reactor protector) {
        GuardianSpawnPoint place = protector.getGuardian();
        if (place != null) {
            place.setTaken(false);
        }
        protector.setAlive(false);      // (someone who comes back into the field isn't shown it any more)
    }

    // ------------------------------------------------------------------ leaving

    public void playerDisconnected(int charid) {
        leave(charid, false);
    }

    public void leftParty(int charid) {
        leave(charid, true);
    }

    /** Someone of the match is on this map now: any but the field and its revival room takes them out of it. */
    public void playerEntered(Character chr, int mapid) {
        if (mapid != map.getId() && mapid != map.getReturnMapId()) {
            leave(chr.getId(), false);
        }
    }

    private void leave(int charid, boolean moveOut) {
        Character gone = null, newLeader = null;
        int team;
        boolean teamGone, everyoneGone;
        synchronized (this) {
            if (state == State.OVER) {
                return;
            }
            for (team = RED; team <= BLUE; team++) {
                for (Character chr : teams[team].players) {
                    if (chr.getId() == charid) {
                        gone = chr;
                    }
                }
                if (gone != null) {
                    break;
                }
            }
            if (gone == null) {
                return;
            }

            Team t = teams[team];
            t.players.remove(gone);
            if (t.leader == gone && !t.players.isEmpty()) {
                newLeader = t.leader = t.players.get(0);
            }
            teamGone = t.players.isEmpty() && state == State.PLAYING;
            everyoneGone = teams[RED].players.isEmpty() && teams[BLUE].players.isEmpty();
        }

        PartyQuestRecord.forfeited(gone, recordQuest());
        release(gone);
        if (moveOut) {
            MapleMap out = channel.getMapFactory().getMap(map.getForcedReturnId());
            revive(gone);
            gone.changeMap(out, out.getPortal(0));
        }

        broadcast(PacketCreator.leftMonsterCarnival(newLeader != null, team, (newLeader != null ? newLeader : gone).getName()));
        if (everyoneGone) {
            close();
        } else if (teamGone) {
            boolean early = System.currentTimeMillis() - startTime < TOO_EARLY;
            end(early ? ABANDONED : WON, team == RED ? BLUE : RED);
        }
    }

    private static void release(Character chr) {
        chr.resetCP();
        chr.setTeam(-1);
        chr.dispelDebuffs();
    }

    private static void revive(Character chr) {
        if (!chr.isAlive()) {
            chr.updateHp(50);
        }
    }

    // ------------------------------------------------------------------ the end

    private void timeUp() {
        int red, blue;
        boolean goesOn;
        synchronized (this) {
            if (state != State.PLAYING) {
                return;
            }
            red = teams[RED].totalCp;
            blue = teams[BLUE].totalCp;
            goesOn = red == blue && !overtime;
            if (goesOn) {
                overtime = true;
                endTime = System.currentTimeMillis() + SECONDS.toMillis(map.getTimeExpand());
                timer = TimerManager.getInstance().schedule(this::timeUp, SECONDS.toMillis(map.getTimeExpand()));
            }
        }

        if (goesOn) {
            for (Character chr : everyone()) {
                chr.dropMessage(6, LanguageConstants.getMessage(chr, LanguageConstants.CPQExtendTime));
            }
            broadcast(PacketCreator.getClock(getTimeLeftSeconds()));
        } else {
            end(red == blue ? DRAWN : WON, red > blue ? RED : BLUE);
        }
    }

    /** Shows how it ended and moves everyone out a little later. @param winner the team that won, or that is left */
    private void end(int result, int winner) {
        synchronized (this) {
            if (state != State.PLAYING) {
                return;
            }
            state = State.ENDED;
            playedSeconds = (int) ((System.currentTimeMillis() - startTime + 500) / 1000);
            stopTasks();
            timer = TimerManager.getInstance().schedule(() -> moveOut(result, winner), SECONDS.toMillis(FINISH_SECONDS));
        }

        map.killAllMonsters();
        for (int team : new int[]{RED, BLUE}) {
            boolean won = team == winner;
            for (Character chr : playersOf(team)) {
                chr.dispelDebuffs();
                if (result == WON) {
                    chr.sendPacket(PacketCreator.showEffect(won ? "quest/carnival/win" : "quest/carnival/lose"));
                    chr.sendPacket(PacketCreator.playSound(won ? "MobCarnival/Win" : "MobCarnival/Lose"));
                }
                chr.sendPacket(PacketCreator.monsterCarnivalResult(result == WON && !won ? LOST : result));
            }
        }
    }

    private void moveOut(int result, int winner) {
        try {
            for (int team : new int[]{RED, BLUE}) {
                boolean won = result == WON && team == winner;
                int total = getTotalCP(team);
                MapleMap to = channel.getMapFactory().getMap(result == ABANDONED ? map.getForcedReturnId()
                        : map.getId() + (won ? 2 : 3) * (cpq1 ? 1 : 100));
                for (Character chr : playersOf(team)) {
                    release(chr);
                    chr.setFestivalPoints(total);
                    chr.setFestivalSeconds(playedSeconds);
                    if (result != ABANDONED) {
                        PartyQuestRecord.carnivalEnded(chr, recordQuest(), result == DRAWN ? "draw" : won ? "vic" : "lose");
                    }
                    revive(chr);
                    chr.changeMap(to, to.getPortal(0));
                }
            }
        } catch (Exception e) {
            log.error("Monster Carnival on map {}: moving the players out", map.getId(), e);
        } finally {
            close();
        }
    }

    private void stopTasks() {
        if (timer != null) {
            timer.cancel(false);
            timer = null;
        }
        if (respawnTask != null) {
            respawnTask.cancel(false);
            respawnTask = null;
        }
    }

    private void close() {
        synchronized (this) {
            if (state == State.OVER) {
                return;
            }
            state = State.OVER;
            stopTasks();
            teams[RED].players.clear();
            teams[BLUE].players.clear();
        }
        map.dispose();
        channel.finishMonsterCarnival(cpq1, room);
    }
}
