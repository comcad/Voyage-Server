package client;

import client.inventory.InventoryType;
import client.inventory.Item;
import client.inventory.manipulator.InventoryManipulator;
import net.server.Server;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import server.ItemInformationProvider;
import server.life.LifeFactory;
import server.quest.Quest;
import tools.DatabaseConnection;
import tools.PacketCreator;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.ToLongFunction;

/**
 * The Title Challenges of Dalair, the Monk of Honor (and the two of the Monster Carnival's Spiegelmann). What a player has
 * done so far is kept as the quest's info, "key=value;key=value", which is also what the quest log shows:
 * popS / popG (Celebrity: fame at the start, fame to gain), mon / mg (Veteran Hunter: monsters hunted, goal; the Slayers:
 * bosses reported), LT / DONE / PT / CNT (Diligent Explorer: last day played, done for that day, seconds played, days
 * done), m / money (Donation King: town, mesos).
 * The special titles belong to one player of a world at a time: whoever is passed loses the medal.
 */
public final class MedalChallenge {
    private static final Logger log = LoggerFactory.getLogger(MedalChallenge.class);

    public static final int CELEBRITY = 29002, DILIGENT_EXPLORER = 29003, VETERAN_HUNTER = 29400, MAPLE_IDOL = 29500,
            HORNED_TAIL_SLAYER = 29501, PINK_BEAN_SLAYER = 29502, DONATION_KING = 29503, CARNIVAL_WINS = 29505,
            CARNIVAL_RATE = 29506, OUTSTANDING_CITIZEN = 29508;
    public static final int LEGENDARY_HUNTER_MEDAL = 1142005;

    private static final int FAME_GOAL = 1000, HUNT_GOAL = 100000, HUNT_TOP_LEVEL = 120;
    private static final int HORNED_TAIL = 8810018, PINK_BEAN = 8820001;
    /** Ids a kill is counted under once more, for quests that take several monsters as one. */
    private static final List<Integer> MERGED = List.of(9101000, 9101001, 9101002);
    private static final DateTimeFormatter RECORD_TIME = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    /** The towns with a donation box, and the medal of each. What was given to the n-th is kept under DONATED + n. */
    private static final int DONATED = 29600;
    private static final int[][] TOWNS = {
            {100000200, 1142014}, {101000000, 1142015}, {102000000, 1142016}, {103000000, 1142017}, {105040300, 1142018},
            {120000000, 1142019}, {211000000, 1142020}, {230000000, 1142021}, {220000000, 1142022}, {221000000, 1142023},
            {222000000, 1142024}, {240000000, 1142025}, {250000000, 1142026}, {251000000, 1142027}, {260000000, 1142028},
            {261000000, 1142029}, {104000000, 1142030}, {200000000, 1142031}
    };

    public record Standing(int id, String name, long score) {
    }

    private MedalChallenge() {
    }

    // ---- the record

    private static Map<String, String> values(String info) {
        Map<String, String> values = new LinkedHashMap<>();
        if (info != null) {
            for (String part : info.split(";")) {
                int at = part.indexOf('=');
                if (at > 0) {
                    values.put(part.substring(0, at), part.substring(at + 1));
                }
            }
        }
        return values;
    }

    private static long number(Map<String, String> values, String key) {
        try {
            return Long.parseLong(values.getOrDefault(key, "0"));
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    private static void save(Character chr, int quest, Map<String, String> values) {
        StringBuilder info = new StringBuilder();
        values.forEach((key, value) -> info.append(info.length() > 0 ? ";" : "").append(key).append('=').append(value));
        chr.updateAreaInfo(quest, info.toString());
    }

    private static boolean started(Character chr, int quest) {
        return chr.getQuestStatus(quest) == QuestStatus.Status.STARTED.getId();
    }

    /** What is counted for the other titles and quests, outside the challenges. */
    private static final int MARRIAGE = 8862, DYNAMIC_HAIR = 29020, EXPLORER = 29012, MAPLE_EXPLORER = 29013,
            LAST_EXPLORER = 29015, EXPLORER_RECORD = 27020, LOST_SEAL_STONE = 21753;

    /** A wedding opens the quests of Amoria that are for the married. */
    public static void married(Character chr) {
        if (chr.getQuestStatus(MARRIAGE) != QuestStatus.Status.COMPLETED.getId()) {
            Quest.getInstance(MARRIAGE).forceComplete(chr, 9201001);
        }
    }

    /** A new style, not only a new color, counts for Dynamic Hair. */
    public static void hairChanged(Character chr, int before, int after) {
        if (before / 10 != after / 10 && started(chr, DYNAMIC_HAIR)) {
            int count = chr.getAbstractPlayerInteraction().getQuestProgressInt(DYNAMIC_HAIR);
            chr.setQuestProgress(DYNAMIC_HAIR, 0, String.valueOf(count + 1));
        }
    }

    /** What a completed quest lets begin, where the next one waits for a record and not for the quest itself. */
    public static void completed(Character chr, int quest) {
        if (quest >= 29005 && quest <= 29015 && quest != EXPLORER && quest != MAPLE_EXPLORER) {
            open(chr, EXPLORER, EXPLORER_RECORD, "1");   // the first explorer title: Ossyria and Maple Explorer
        } else if (quest == LOST_SEAL_STONE) {
            open(chr, LOST_SEAL_STONE + 1, 21765, "2");   // Athena Pierce remembers the promise
        }
    }

    private static void open(Character chr, int quest, int record, String value) {
        if (chr.getQuestStatus(quest) == QuestStatus.Status.NOT_STARTED.getId()) {
            chr.setQuestProgress(quest, record, value);
        }
    }

    /** For characters who did these before the records were kept. */
    public static void catchUp(Character chr) {
        if (chr.isMarried()) {
            married(chr);
        }
        for (int quest = 29005; quest <= LAST_EXPLORER; quest++) {
            if (chr.getQuestStatus(quest) == QuestStatus.Status.COMPLETED.getId()) {
                completed(chr, quest);
            }
        }
        if (chr.getQuestStatus(LOST_SEAL_STONE) == QuestStatus.Status.COMPLETED.getId()) {
            completed(chr, LOST_SEAL_STONE);
        }
    }

    private static String month() {
        return LocalDate.now().toString().substring(0, 7).replace("-", "");
    }

    /** When a time limit ends, as a quest's record tells it to the quest log. */
    public static String recordTime(long millis) {
        return LocalDateTime.ofInstant(Instant.ofEpochMilli(millis), ZoneId.systemDefault()).format(RECORD_TIME);
    }

    // ---- what happens in the world

    /** A challenge is taken on. */
    public static void begin(Character chr, int quest) {
        Map<String, String> values = values(chr.getAreaInfo(quest));
        switch (quest) {
            case CELEBRITY -> {
                values.put("popS", String.valueOf(chr.getFame()));
                values.put("popG", String.valueOf(FAME_GOAL));
            }
            case VETERAN_HUNTER -> {
                values.put("mon", "0");
                values.put("mg", String.valueOf(HUNT_GOAL));
            }
            case MAPLE_IDOL -> values.put("month", month());
            case HORNED_TAIL_SLAYER, PINK_BEAN_SLAYER -> {
                values.put("mon", "0");
                values.put("new", "0");
            }
            case DONATION_KING -> {
                values.put("m", "-");
                values.put("money", "0");
            }
            case DILIGENT_EXPLORER -> {
                values.put("LT", recordTime(System.currentTimeMillis()));
                values.put("DONE", "0");
                values.put("PT", "0");
                values.put("CNT", "0");
            }
            default -> {
                return;
            }
        }
        save(chr, quest, values);
    }

    /** A challenge is given up (or its time is over): the Slayers start from nothing the next time. */
    public static void gaveUp(Character chr, int quest) {
        if (quest == HORNED_TAIL_SLAYER || quest == PINK_BEAN_SLAYER) {
            begin(chr, quest);
        }
    }

    /** A monster the player fought is dead. */
    public static void killed(Character chr, int mob) {
        int slayer = mob == HORNED_TAIL ? HORNED_TAIL_SLAYER : mob == PINK_BEAN ? PINK_BEAN_SLAYER : 0;
        if (slayer != 0 && started(chr, slayer)) {
            Map<String, String> values = values(chr.getAreaInfo(slayer));
            long now = System.currentTimeMillis() / 1000;
            if (now - number(values, "at") < 60) {
                return;     // (one and the same: a fight's end is told by the monster and by the fight)
            }
            values.put("at", String.valueOf(now));
            values.put("new", String.valueOf(number(values, "new") + 1));
            save(chr, slayer, values);
        }

        boolean hunting = started(chr, VETERAN_HUNTER);
        if (!hunting && chr.getQuestStatus(VETERAN_HUNTER) != QuestStatus.Status.COMPLETED.getId() || MERGED.contains(mob)) {
            return;
        }
        int level = LifeFactory.getMonsterLevel(mob);
        if (chr.getLevel() >= HUNT_TOP_LEVEL ? level < HUNT_TOP_LEVEL : level <= chr.getLevel()) {
            return;
        }
        Map<String, String> values = values(chr.getAreaInfo(VETERAN_HUNTER));
        if (hunting) {
            values.put("mon", String.valueOf(number(values, "mon") + 1));
        }
        boolean sameMonth = month().equals(values.get("month"));
        values.put("month", month());
        values.put("hunted", String.valueOf(sameMonth ? number(values, "hunted") + 1 : 1));
        save(chr, VETERAN_HUNTER, values);
    }

    /** The Diligent Explorer's clock: seconds played since the last call, or the start of a stay (the hours have to be in one go). */
    public static void played(Character chr, int seconds, boolean loggedIn) {
        if (!started(chr, DILIGENT_EXPLORER)) {
            return;
        }
        Map<String, String> values = values(chr.getAreaInfo(DILIGENT_EXPLORER));
        String now = recordTime(System.currentTimeMillis());
        boolean newDay = !values.getOrDefault("LT", "").startsWith(now.substring(0, 8));
        long before = number(values, "PT"), played = loggedIn || newDay ? 0 : before + seconds;
        boolean done = !newDay && number(values, "DONE") > 0;
        int needed = Quest.getInstance(DILIGENT_EXPLORER).getDailyPlayTime();
        if (done) {
            return;
        }
        if (played >= needed) {
            played = needed;
            done = true;
            values.put("CNT", String.valueOf(number(values, "CNT") + 1));
        }
        values.put("LT", now);
        values.put("DONE", done ? "1" : "0");
        values.put("PT", String.valueOf(played));
        save(chr, DILIGENT_EXPLORER, values);
    }

    public static int getDaysPlayed(Character chr) {
        return (int) number(values(chr.getAreaInfo(DILIGENT_EXPLORER)), "CNT");
    }

    /** In how many party quests the player's rank is this one. */
    public static int countRanks(Character chr, String rank) {
        int count = 0;
        for (int quest : new int[]{1200, 1201, 1202, 1203, 1204, 1205, 1206, 1300, 1301, 1302}) {
            if (rank.equals(values(chr.getAreaInfo(quest)).get("rank"))) {
                count++;
            }
        }
        return count;
    }

    // ---- at Dalair

    /** Whether the challenge cannot be taken on yet though its own conditions hold: Maple Idol Star, once a month. */
    public static boolean isTriedThisMonth(Character chr, int quest) {
        return quest == MAPLE_IDOL && month().equals(values(chr.getAreaInfo(quest)).get("month"));
    }

    /** Tells Dalair what was done. True: the title is earned. */
    public static boolean report(Character chr, int quest) {
        Map<String, String> values = values(chr.getAreaInfo(quest));
        switch (quest) {
            case CELEBRITY:
                return values.containsKey("popS") && chr.getFame() - number(values, "popS") >= FAME_GOAL;
            case VETERAN_HUNTER:
                return number(values, "mon") >= HUNT_GOAL;
            case HORNED_TAIL_SLAYER:
            case PINK_BEAN_SLAYER:
                values.put("mon", String.valueOf(number(values, "mon") + number(values, "new")));
                values.put("new", "0");
                save(chr, quest, values);
                break;
            case OUTSTANDING_CITIZEN:
                return chr.isMarried() && chr.getGuildId() > 0 && chr.getFamilyEntry() != null && chr.getFamilyEntry().getJuniorCount() > 0;
            case DONATION_KING:
                return isFirst(chr, medalOf(chr, quest));
        }
        return isFirst(chr, medalOf(chr, quest));
    }

    /** The medal a challenge is for; the Donation King's is that of the town the player is in. */
    public static int medalOf(Character chr, int quest) {
        int town = townOf(chr.getMapId());
        return quest != DONATION_KING ? Quest.getInstance(quest).getMedalRequirement() : town < 0 ? 0 : TOWNS[town][1];
    }

    /** How long a medal is kept, in milliseconds: until the records are cleared on the 1st, or for good (-1). */
    public static long getPeriod(int medal) {
        if (medal != LEGENDARY_HUNTER_MEDAL && townOfMedal(medal) < 0) {
            return -1;
        }
        return Duration.between(LocalDateTime.now(), LocalDate.now().withDayOfMonth(1).plusMonths(1).atStartOfDay()).toMillis();
    }

    private static int townOf(int map) {
        for (int i = 0; i < TOWNS.length; i++) {
            if (TOWNS[i][0] == map) {
                return i;
            }
        }
        return -1;
    }

    private static int townOfMedal(int medal) {
        for (int i = 0; i < TOWNS.length; i++) {
            if (TOWNS[i][1] == medal) {
                return i;
            }
        }
        return -1;
    }

    public static String getTownName(int map) {
        int town = townOf(map);
        return town < 0 ? null : ItemInformationProvider.getInstance().getName(TOWNS[town][1]).replace(" Donor Medal", "").replace("The ", "");
    }

    public static String getName(int medal) {
        return ItemInformationProvider.getInstance().getName(medal);
    }

    /** Whether the player gave something to the town they are in, this month. */
    public static boolean hasDonated(Character chr) {
        int town = townOf(chr.getMapId());
        return town >= 0 && score(TOWNS[town][1], chr.getAreaInfo(DONATED + town)) > 0;
    }

    /** Mesos for the donation box of the town the player is in. */
    public static boolean donate(Character chr, int mesos) {
        int town = townOf(chr.getMapId());
        if (town < 0 || mesos < 1 || chr.getMeso() < mesos || !started(chr, DONATION_KING)) {
            return false;
        }
        chr.gainMeso(-mesos, true, false, true);

        Map<String, String> given = values(chr.getAreaInfo(DONATED + town));
        long sum = mesos + (month().equals(given.get("month")) ? number(given, "money") : 0);
        given.put("month", month());
        given.put("money", String.valueOf(sum));
        save(chr, DONATED + town, given);

        Map<String, String> values = values(chr.getAreaInfo(DONATION_KING));
        values.put("m", getTownName(chr.getMapId()));
        values.put("money", String.valueOf(sum));
        save(chr, DONATION_KING, values);
        return true;
    }

    // ---- the special titles

    private static boolean isSpecial(int medal) {
        return getSource(medal) != 0;
    }

    /** Where the scores for a special title are kept: a quest's info, or -1 for the fame itself; 0: no special title. */
    private static int getSource(int medal) {
        return switch (medal) {
            case LEGENDARY_HUNTER_MEDAL -> VETERAN_HUNTER;
            case 1142006 -> -1;
            case 1142007 -> HORNED_TAIL_SLAYER;
            case 1142008 -> PINK_BEAN_SLAYER;
            case 1142077, 1142078 -> PartyQuestRecord.MONSTER_CARNIVAL_2;
            default -> townOfMedal(medal) < 0 ? 0 : DONATED + townOfMedal(medal);
        };
    }

    private static long score(int medal, String info) {
        Map<String, String> values = values(info);
        boolean thisMonth = month().equals(values.get("month"));
        return switch (medal) {
            case LEGENDARY_HUNTER_MEDAL -> thisMonth ? number(values, "hunted") : 0;
            case 1142007, 1142008 -> number(values, "mon");
            case 1142077 -> number(values, "vic");
            case 1142078 -> number(values, "VR");
            default -> thisMonth ? number(values, "money") : 0;
        };
    }

    /** The world's scores for a special title, the best first. */
    public static List<Standing> getStandings(int world, int medal) {
        int source = getSource(medal);
        Map<Integer, Standing> all = new LinkedHashMap<>();
        String sql = source < 0 ? "SELECT id, name, fame, NULL AS info FROM characters WHERE world = ? AND fame > 0"
                : "SELECT c.id, c.name, c.fame, a.info FROM area_info a JOIN characters c ON c.id = a.charid WHERE c.world = ? AND a.area = ?";
        try (Connection con = DatabaseConnection.getConnection(); PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, world);
            if (source > 0) {
                ps.setInt(2, source);
            }
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    long score = source < 0 ? rs.getInt("fame") : score(medal, rs.getString("info"));
                    all.put(rs.getInt("id"), new Standing(rs.getInt("id"), rs.getString("name"), score));
                }
            }
        } catch (SQLException e) {
            log.error("Could not read the standings for medal {}", medal, e);
        }

        ToLongFunction<Character> own = chr -> source < 0 ? chr.getFame() : score(medal, chr.getAreaInfo(source));
        for (Character chr : Server.getInstance().getWorld(world).getPlayerStorage().getAllCharacters()) {
            all.put(chr.getId(), new Standing(chr.getId(), chr.getName(), own.applyAsLong(chr)));
        }

        List<Standing> standings = new ArrayList<>(all.values());
        standings.removeIf(s -> s.score() <= 0);
        standings.sort(Comparator.comparingLong(Standing::score).reversed());
        return standings;
    }

    /** Whether nobody in the player's world has done as much. */
    public static boolean isFirst(Character chr, int medal) {
        if (!isSpecial(medal)) {
            return false;
        }
        List<Standing> standings = getStandings(chr.getWorld(), medal);
        return !standings.isEmpty() && standings.get(0).id() == chr.getId()
                && (standings.size() < 2 || standings.get(1).score() < standings.get(0).score());
    }

    /** A special title has a new owner: the medal of the one before is gone. */
    public static void passOn(Character winner, int medal) {
        if (!isSpecial(medal)) {
            return;
        }
        for (Character chr : winner.getWorldServer().getPlayerStorage().getAllCharacters()) {
            if (chr.getId() != winner.getId()) {
                takeAway(chr, medal);
            }
        }
    }

    /** On coming in: the special titles someone took over in the meantime. */
    public static void checkTitles(Character chr) {
        List<Integer> owned = new ArrayList<>();
        for (InventoryType type : new InventoryType[]{InventoryType.EQUIP, InventoryType.EQUIPPED}) {
            for (Item item : chr.getInventory(type).list()) {
                int source = getSource(item.getItemId());
                if (source < 0 || source > 0 && chr.getAreaInfo(source) != null) {
                    owned.add(item.getItemId());
                }
            }
        }
        for (int medal : owned) {
            List<Standing> standings = getStandings(chr.getWorld(), medal);
            long own = standings.stream().filter(s -> s.id() == chr.getId()).mapToLong(Standing::score).findFirst().orElse(0);
            if (!standings.isEmpty() && standings.get(0).score() > own) {
                takeAway(chr, medal);
            }
        }
    }

    private static void takeAway(Character chr, int medal) {
        boolean gone = false;
        for (InventoryType type : new InventoryType[]{InventoryType.EQUIP, InventoryType.EQUIPPED}) {
            for (Item item : new ArrayList<>(chr.getInventory(type).list())) {
                if (item.getItemId() == medal) {
                    InventoryManipulator.removeFromSlot(chr.getClient(), type, item.getPosition(), item.getQuantity(), true);
                    gone = true;
                    if (type == InventoryType.EQUIPPED) {
                        chr.equipChanged();
                    }
                }
            }
        }
        if (gone) {
            String name = ItemInformationProvider.getInstance().getName(medal);
            chr.sendPacket(PacketCreator.serverNotice(5, "Another Mapler has beaten your record. The <" + name + "> is no longer yours."));
        }
    }
}
