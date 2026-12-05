package net.server.admin;

import client.Character;
import client.Client;
import client.DefaultDates;
import client.Job;
import client.Skill;
import client.SkillFactory;
import client.SkinColor;
import client.inventory.Item;
import client.inventory.InventoryType;
import client.inventory.ItemFactory;
import com.sun.net.httpserver.HttpExchange;
import config.YamlConfig;
import constants.inventory.ItemConstants;
import net.server.Server;
import net.server.world.World;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import provider.DataProvider;
import provider.DataProviderFactory;
import provider.wz.WZFiles;
import server.ItemInformationProvider;
import server.maps.MapFactory;
import tools.DatabaseConnection;
import tools.Pair;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * The bot service's side of the admin port: routes under /api/bots, answered for whoever sends the bot key
 * (BOT_API_KEY, the environment wins over config.yaml) in the X-Voyage-Bot-Key header. Without a key they are all
 * off. Bots are ordinary accounts with the bot flag: they have no password, and log in with a short-lived token the
 * service asks for here, sent in the login packet's password field. Everything else in the game treats them as
 * players. The key and the tokens are never logged.
 */
public final class BotApi {
    private static final Logger log = LoggerFactory.getLogger(BotApi.class);
    private static final long TOKEN_MS = 60_000, LOCK_MS = 60_000;
    private static final int TRIES = 5, TOKEN_LENGTH = 12;
    private static final String TOKEN_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    private static final SecureRandom random = new SecureRandom();
    /** One live token per bot account: its digest and when it runs out. */
    private static final Map<Integer, Token> tokens = new ConcurrentHashMap<>();
    private static final Map<String, long[]> fails = new ConcurrentHashMap<>();
    /** The bot accounts' ids, read from the database once and kept up to date by these routes. */
    private static volatile Set<Integer> botAccounts;

    private record Token(byte[] digest, long until) {}

    private BotApi() {
    }

    static String key() {
        String env = System.getenv("BOT_API_KEY");
        if (env != null && !env.isBlank()) {
            return env.trim();
        }
        String file = YamlConfig.config.server.BOT_API_KEY;
        return file == null ? "" : file.trim();
    }

    /** Whether bots may log in at all: a key is set. */
    static boolean enabled() {
        return !key().isEmpty();
    }

    private static byte[] digest(String s) {
        try {
            return MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    /**
     * Logging in to a bot account: the password given must be the account's live token, which is then used up. With
     * no bot key set, bot accounts can't log in.
     */
    public static boolean useToken(int accountId, String given) {
        if (!enabled() || given == null) {
            return false;
        }
        Token t = tokens.get(accountId);
        if (t == null || t.until() < System.currentTimeMillis()) {
            return false;
        }
        if (!MessageDigest.isEqual(t.digest(), digest(given))) {
            return false;
        }
        return tokens.remove(accountId, t);
    }

    /** Whether an account is a bot's. */
    public static boolean isBot(int accountId) {
        return accounts().contains(accountId);
    }

    private static Set<Integer> accounts() {
        Set<Integer> s = botAccounts;
        if (s != null) {
            return s;
        }
        Set<Integer> loaded = ConcurrentHashMap.newKeySet();
        try (Connection con = DatabaseConnection.getConnection();
             PreparedStatement ps = con.prepareStatement("SELECT id FROM accounts WHERE bot = 1");
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                loaded.add(rs.getInt(1));
            }
        } catch (SQLException e) {
            log.error("Bot API: could not read the bot accounts", e);
            return Set.of();
        }
        botAccounts = loaded;
        return loaded;
    }

    /** How many of the characters in the game are bots. */
    static int online() {
        Set<Integer> bots = accounts();
        int n = 0;
        for (World w : Server.getInstance().getWorlds()) {
            for (Character c : w.getPlayerStorage().getAllCharacters()) {
                if (bots.contains(c.getAccountID())) {
                    n++;
                }
            }
        }
        return n;
    }

    // ---------------------------------------------------------------- answering
    /** A request under /api/bots. */
    static void handle(HttpExchange ex, String route, String method) throws IOException {
        if (!enabled()) {
            AdminServer.json(ex, 404, Map.of("error", "Bots are off: the server has no bot key."));
            return;
        }
        String ip = ex.getRemoteAddress().getAddress().getHostAddress();
        long now = System.currentTimeMillis();
        long[] f = fails.get(ip);
        if (f != null && f[0] >= TRIES && now - f[1] < LOCK_MS) {
            AdminServer.json(ex, 429, Map.of("error", "Too many wrong keys. Wait a minute."));
            return;
        }
        String given = ex.getRequestHeaders().getFirst("X-Voyage-Bot-Key");
        if (!MessageDigest.isEqual(digest(given == null ? "" : given.trim()), digest(key()))) {
            fails.put(ip, new long[] {(f != null && now - f[1] < LOCK_MS ? f[0] : 0) + 1, now});
            log.warn("Bot API: a wrong bot key from {}", ip);
            AdminServer.json(ex, 401, Map.of("error", "Wrong bot key."));
            return;
        }
        fails.remove(ip);
        try {
            switch (method + " " + route) {
                case "GET /bots" -> AdminServer.json(ex, 200, list());
                case "POST /bots/accounts" -> AdminServer.json(ex, 200, newAccount(AdminServer.body(ex)));
                case "DELETE /bots/accounts" -> AdminServer.json(ex, 200, deleteAccount(AdminServer.body(ex)));
                case "POST /bots/token" -> AdminServer.json(ex, 200, token(AdminServer.body(ex)));
                case "POST /bots/setup" -> AdminServer.json(ex, 200, setup(AdminServer.body(ex)));
                default -> AdminServer.json(ex, 404, Map.of("error", "No such thing."));
            }
        } catch (IllegalArgumentException e) {
            AdminServer.json(ex, 400, Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Bot API: {} {}", method, route, e);
            AdminServer.json(ex, 500, Map.of("error", "Something went wrong on the server: " + e.getMessage()));
        }
    }

    // ---------------------------------------------------------------- the routes
    /** Every bot account with its characters, and where those in the game are now. */
    private static Map<String, Object> list() throws SQLException {
        Map<Integer, Character> live = new java.util.HashMap<>();
        for (World w : Server.getInstance().getWorlds()) {
            for (Character c : w.getPlayerStorage().getAllCharacters()) {
                live.put(c.getId(), c);
            }
        }
        Map<Integer, Map<String, Object>> byAccount = new LinkedHashMap<>();
        try (Connection con = DatabaseConnection.getConnection();
             PreparedStatement ps = con.prepareStatement("SELECT a.id, a.name, a.gender, a.loggedin, c.id, c.name, c.level, c.job, c.map, c.world, c.gender "
                     + "FROM accounts a LEFT JOIN characters c ON c.accountid = a.id WHERE a.bot = 1 ORDER BY a.id, c.id");
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                int aid = rs.getInt(1);
                Map<String, Object> acc = byAccount.computeIfAbsent(aid, k -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", k);
                    m.put("characters", new ArrayList<Map<String, Object>>());
                    return m;
                });
                acc.put("name", rs.getString(2));
                acc.put("gender", rs.getInt(3));
                acc.put("loggedIn", rs.getInt(4) > 0);
                int cid = rs.getInt(5);
                if (rs.wasNull()) {
                    continue;
                }
                Character c = live.get(cid);
                Map<String, Object> ch = new LinkedHashMap<>();
                ch.put("id", cid);
                ch.put("name", c != null ? c.getName() : rs.getString(6));
                ch.put("level", c != null ? c.getLevel() : rs.getInt(7));
                ch.put("job", c != null && c.getJob() != null ? c.getJob().getId() : rs.getInt(8));
                ch.put("map", c != null ? c.getMapId() : rs.getInt(9));
                ch.put("world", rs.getInt(10));
                ch.put("gender", rs.getInt(11));
                ch.put("online", c != null);
                ch.put("channel", c != null && c.getClient() != null ? c.getClient().getChannel() : 0);
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> chars = (List<Map<String, Object>>) acc.get("characters");
                chars.add(ch);
            }
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("accounts", new ArrayList<>(byAccount.values()));
        out.put("online", online());
        return out;
    }

    /** A bot account: a name (4-12 letters and digits) and a gender; it has no password and the terms are agreed. */
    private static Map<String, Object> newAccount(Map<String, Object> body) throws SQLException {
        String name = body.get("name") instanceof String s ? s.trim() : "";
        Object g = body.get("gender");
        if (!name.matches("[A-Za-z0-9]{4,12}")) {
            throw new IllegalArgumentException("An account name is 4 to 12 letters and digits.");
        }
        if (!(g instanceof Number n) || (n.doubleValue() != 0 && n.doubleValue() != 1)) {
            throw new IllegalArgumentException("Which gender, 0 or 1?");
        }
        // nothing anyone could type: the login never compares a bot account's password anyway
        byte[] raw = new byte[32];
        random.nextBytes(raw);
        int id;
        try (Connection con = DatabaseConnection.getConnection();
             PreparedStatement ps = con.prepareStatement("INSERT INTO accounts (name, password, birthday, tempban, gender, tos, bot) VALUES (?, ?, ?, ?, ?, 1, 1)",
                     Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, name);
            ps.setString(2, "!" + HexFormat.of().formatHex(raw));
            ps.setDate(3, java.sql.Date.valueOf(DefaultDates.getBirthday()));
            ps.setTimestamp(4, Timestamp.valueOf(DefaultDates.getTempban()));
            ps.setInt(5, ((Number) g).intValue());
            ps.executeUpdate();
            try (ResultSet rs = ps.getGeneratedKeys()) {
                rs.next();
                id = rs.getInt(1);
            }
        } catch (java.sql.SQLIntegrityConstraintViolationException e) {
            throw new IllegalArgumentException("There is already an account called " + name + ".");
        }
        accounts().add(id);
        log.info("Bot API: made the bot account {}", name);
        return Map.of("id", id, "name", name);
    }

    /** A bot account by its id or name, as {id, name, loggedin}; refuses any account that isn't a bot's. */
    private static int[] botAccount(Object which, Connection con) throws SQLException {
        String sql = which instanceof Number ? "SELECT id, bot, loggedin FROM accounts WHERE id = ?" : "SELECT id, bot, loggedin FROM accounts WHERE name = ?";
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            if (which instanceof Number n) {
                ps.setInt(1, n.intValue());
            } else if (which instanceof String s && !s.isBlank()) {
                ps.setString(1, s.trim());
            } else {
                throw new IllegalArgumentException("Which account?");
            }
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next() || rs.getInt(2) != 1) {
                    throw new IllegalArgumentException("There is no bot account " + which + ".");
                }
                return new int[] {rs.getInt(1), rs.getInt(3)};
            }
        }
    }

    /** A token to log a bot account in with, once, within a minute. A new one replaces the last. */
    private static Map<String, Object> token(Map<String, Object> body) throws SQLException {
        int aid;
        try (Connection con = DatabaseConnection.getConnection()) {
            aid = botAccount(body.get("account"), con)[0];
        }
        StringBuilder b = new StringBuilder(TOKEN_LENGTH);
        for (int i = 0; i < TOKEN_LENGTH; i++) {
            b.append(TOKEN_CHARS.charAt(random.nextInt(TOKEN_CHARS.length())));
        }
        String token = b.toString();
        long until = System.currentTimeMillis() + TOKEN_MS;
        tokens.put(aid, new Token(digest(token), until));
        tokens.values().removeIf(t -> t.until() < System.currentTimeMillis());
        return Map.of("account", aid, "token", token, "until", until);
    }

    private static boolean inGame(int characterId) {
        for (World w : Server.getInstance().getWorlds()) {
            if (w.getPlayerStorage().getCharacterById(characterId) != null) {
                return true;
            }
        }
        return false;
    }

    /** Removes a bot account that is not in the game, and its characters. */
    private static Map<String, Object> deleteAccount(Map<String, Object> body) throws SQLException {
        int aid;
        List<int[]> chars = new ArrayList<>();
        try (Connection con = DatabaseConnection.getConnection()) {
            int[] acc = botAccount(body.get("account"), con);
            aid = acc[0];
            if (acc[1] > 0) {
                throw new IllegalArgumentException("That bot is logged in: log it out first.");
            }
            try (PreparedStatement ps = con.prepareStatement("SELECT id, world FROM characters WHERE accountid = ?")) {
                ps.setInt(1, aid);
                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        chars.add(new int[] {rs.getInt(1), rs.getInt(2)});
                    }
                }
            }
        }
        for (int[] c : chars) {
            if (inGame(c[0])) {
                throw new IllegalArgumentException("A character of that bot is in the game: log it out first.");
            }
        }
        // as the game's own deletion does it: through a client of that account, with its characters known to the server
        Client client = Client.createMock();
        client.setAccID(aid);
        Server.getInstance().loadAccountCharacters(client);
        for (int[] c : chars) {
            client.setWorld(c[1]);
            if (!client.deleteCharacter(c[0], aid)) {
                throw new IllegalArgumentException("The character " + c[0] + " could not be removed.");
            }
        }
        try (Connection con = DatabaseConnection.getConnection();
             PreparedStatement ps = con.prepareStatement("DELETE FROM accounts WHERE id = ? AND bot = 1")) {
            ps.setInt(1, aid);
            ps.executeUpdate();
        }
        accounts().remove(aid);
        tokens.remove(aid);
        log.info("Bot API: removed the bot account {} and {} character{}", aid, chars.size(), chars.size() == 1 ? "" : "s");
        return Map.of("ok", true, "characters", chars.size());
    }

    private static int number(Map<String, Object> body, String key, int least, int most) {
        Object v = body.get(key);
        if (!(v instanceof Number n) || n.doubleValue() != n.intValue() || n.intValue() < least || n.intValue() > most) {
            throw new IllegalArgumentException(key + " is a whole number from " + least + " to " + most + ".");
        }
        return n.intValue();
    }

    /** Where an equip is worn, by its kind; cash ones 100 further. 0: not something this route puts on. */
    private static short slotOf(int itemId, boolean cash) {
        int kind = itemId / 10000;
        int slot = switch (kind) {
            case 100 -> -1;         // cap
            case 101 -> -2;         // face accessory
            case 102 -> -3;         // eye accessory
            case 103 -> -4;         // earrings
            case 104, 105 -> -5;    // top, overall
            case 106 -> -6;         // bottom
            case 107 -> -7;         // shoes
            case 108 -> -8;         // gloves
            case 110 -> -9;         // cape
            case 109 -> -10;        // shield
            case 111 -> -12;        // ring
            case 112 -> -17;        // pendant
            case 170 -> -11;        // cash weapon cover
            default -> kind >= 130 && kind < 170 ? -11 : 0;   // weapons
        };
        return (short) (slot == 0 ? 0 : cash ? slot - 100 : slot);
    }

    /**
     * Gives an offline bot character a level, job, stats, skills, gear, items, mesos, a map and a look (any face, hair
     * and skin colour the game has, not only the ones character creation offers), so a bot starts where its role on the
     * bot service's page puts it, looking as chosen there. Every part is optional: what isn't given stays as it is. "equipped"
     * (item ids) replaces everything worn; "items" ({id, count}) replaces the Equip, Use, Set-up and Etc. tabs; "skills"
     * ({id: level}) replaces the skills.
     */
    private static DataProvider characterData;

    /** The game's character art (faces, hairs), to tell whether one exists. */
    private static synchronized DataProvider characterData() {
        if (characterData == null) {
            characterData = DataProviderFactory.getDataProvider(WZFiles.CHARACTER);
        }
        return characterData;
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> setup(Map<String, Object> body) throws SQLException {
        Object which = body.get("character");
        int cid, aid;
        try (Connection con = DatabaseConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(which instanceof Number
                     ? "SELECT c.id, c.accountid, a.bot, a.loggedin FROM characters c JOIN accounts a ON a.id = c.accountid WHERE c.id = ?"
                     : "SELECT c.id, c.accountid, a.bot, a.loggedin FROM characters c JOIN accounts a ON a.id = c.accountid WHERE c.name = ?")) {
            if (which instanceof Number n) {
                ps.setInt(1, n.intValue());
            } else if (which instanceof String s && !s.isBlank()) {
                ps.setString(1, s.trim());
            } else {
                throw new IllegalArgumentException("Which character?");
            }
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next() || rs.getInt(3) != 1) {
                    throw new IllegalArgumentException("There is no bot character " + which + ".");
                }
                cid = rs.getInt(1);
                aid = rs.getInt(2);
                if (rs.getInt(4) > 0 || inGame(cid)) {
                    throw new IllegalArgumentException("That bot is logged in: log it out first.");
                }
            }
        }

        // what the characters row gets
        List<String> sets = new ArrayList<>();
        List<Object> values = new ArrayList<>();
        if (body.containsKey("level")) {
            sets.add("level = ?");
            values.add(number(body, "level", 1, 200));
            sets.add("exp = ?");
            values.add(0);
        }
        if (body.containsKey("job")) {
            int job = number(body, "job", 0, 2218);
            if (Job.getById(job) == null) {
                throw new IllegalArgumentException("There is no job " + job + ".");
            }
            sets.add("job = ?");
            values.add(job);
        }
        for (String[] stat : new String[][] {{"str", "str"}, {"dex", "dex"}, {"int", "`int`"}, {"luk", "luk"}}) {
            if (body.containsKey(stat[0])) {
                sets.add(stat[1] + " = ?");
                values.add(number(body, stat[0], 4, 32767));
            }
        }
        if (body.containsKey("maxHp")) {
            int hp = number(body, "maxHp", 50, 30000);
            sets.add("maxhp = ?");
            values.add(hp);
            sets.add("hp = ?");
            values.add(hp);
        }
        if (body.containsKey("maxMp")) {
            int mp = number(body, "maxMp", 5, 30000);
            sets.add("maxmp = ?");
            values.add(mp);
            sets.add("mp = ?");
            values.add(mp);
        }
        if (body.containsKey("ap")) {
            sets.add("ap = ?");
            values.add(number(body, "ap", 0, 32767));
        }
        if (body.containsKey("sp")) {
            sets.add("sp = ?");
            values.add(number(body, "sp", 0, 32767) + ",0,0,0,0,0,0,0,0,0");
        }
        if (body.containsKey("meso")) {
            sets.add("meso = ?");
            values.add(number(body, "meso", 0, Integer.MAX_VALUE));
        }
        if (body.containsKey("map")) {
            int map = number(body, "map", 0, 999999999);
            if (MapFactory.loadPlaceName(map).isEmpty()) {
                throw new IllegalArgumentException("There is no map " + map + ".");
            }
            sets.add("map = ?");
            values.add(map);
            sets.add("spawnpoint = ?");
            values.add(0);
        }
        // the look: a face and a hair (its colour the last digit) the game has art for, and a skin colour it knows
        if (body.containsKey("face")) {
            int face = number(body, "face", 20000, 29999);
            if (characterData().getData(String.format("Face/%08d.img", face)) == null) {
                throw new IllegalArgumentException("There is no face " + face + ".");
            }
            sets.add("face = ?");
            values.add(face);
        }
        if (body.containsKey("hair")) {
            int hair = number(body, "hair", 30000, 49999);
            if (characterData().getData(String.format("Hair/%08d.img", hair)) == null) {
                throw new IllegalArgumentException("There is no hair " + hair + ".");
            }
            sets.add("hair = ?");
            values.add(hair);
        }
        if (body.containsKey("skin")) {
            int skin = number(body, "skin", 0, 13);
            if (SkinColor.getById(skin) == null) {
                throw new IllegalArgumentException("There is no skin colour " + skin + ".");
            }
            sets.add("skincolor = ?");
            values.add(skin);
        }

        // the skills
        List<int[]> skills = null;
        if (body.get("skills") instanceof Map<?, ?> given) {
            skills = new ArrayList<>();
            for (Map.Entry<?, ?> e : given.entrySet()) {
                int id;
                try {
                    id = Integer.parseInt(String.valueOf(e.getKey()));
                } catch (NumberFormatException x) {
                    throw new IllegalArgumentException("A skill is its id: " + e.getKey());
                }
                Skill skill = SkillFactory.getSkill(id);
                if (skill == null) {
                    throw new IllegalArgumentException("There is no skill " + id + ".");
                }
                if (!(e.getValue() instanceof Number n) || n.intValue() < 0 || n.intValue() > skill.getMaxLevel()) {
                    throw new IllegalArgumentException("Skill " + id + " goes from 0 to " + skill.getMaxLevel() + ".");
                }
                skills.add(new int[] {id, n.intValue(), skill.getMaxLevel()});
            }
        } else if (body.containsKey("skills")) {
            throw new IllegalArgumentException("skills is {skill id: level}.");
        }

        // what is worn, and what is in the bag
        ItemInformationProvider ii = ItemInformationProvider.getInstance();
        List<Pair<Item, InventoryType>> worn = null, bag = null;
        if (body.get("equipped") instanceof List<?> given) {
            worn = new ArrayList<>();
            Set<Short> taken = new HashSet<>();
            for (Object o : given) {
                if (!(o instanceof Number n)) {
                    throw new IllegalArgumentException("equipped is a list of item ids.");
                }
                int id = n.intValue();
                if (ItemConstants.getInventoryType(id) != InventoryType.EQUIP || ii.getName(id) == null) {
                    throw new IllegalArgumentException("There is no equip " + id + ".");
                }
                short slot = slotOf(id, ii.isCash(id));
                if (slot == 0) {
                    throw new IllegalArgumentException("Item " + id + " is not worn in a slot this can fill.");
                }
                if (!taken.add(slot)) {
                    throw new IllegalArgumentException("Two items for one slot (" + id + ").");
                }
                Item item = ii.getEquipById(id);
                item.setPosition(slot);
                worn.add(new Pair<>(item, InventoryType.EQUIPPED));
            }
            if (taken.contains((short) -6) && worn.stream().anyMatch(p -> p.getLeft().getItemId() / 10000 == 105 && p.getLeft().getPosition() == -5)) {
                throw new IllegalArgumentException("An overall is worn instead of a bottom, not with one.");
            }
        } else if (body.containsKey("equipped")) {
            throw new IllegalArgumentException("equipped is a list of item ids.");
        }
        if (body.get("items") instanceof List<?> given) {
            bag = new ArrayList<>();
            Map<InventoryType, Short> next = new java.util.EnumMap<>(InventoryType.class);
            for (Object o : given) {
                if (!(o instanceof Map<?, ?> m) || !(m.get("id") instanceof Number idn)) {
                    throw new IllegalArgumentException("items is a list of {id, count}.");
                }
                int id = idn.intValue();
                int count = m.get("count") instanceof Number c ? c.intValue() : 1;
                InventoryType type = ItemConstants.getInventoryType(id);
                if (type == InventoryType.UNDEFINED || type == InventoryType.CASH || ii.getName(id) == null) {
                    throw new IllegalArgumentException("There is no item " + id + " this can give.");
                }
                if (count < 1 || count > (type == InventoryType.EQUIP ? 1 : 30000)) {
                    throw new IllegalArgumentException("Item " + id + ": a count from 1 to " + (type == InventoryType.EQUIP ? 1 : 30000) + ".");
                }
                short slot = (short) (next.getOrDefault(type, (short) 0) + 1);
                if (slot > 24) {
                    throw new IllegalArgumentException("More than 24 items for one tab.");
                }
                next.put(type, slot);
                Item item = type == InventoryType.EQUIP ? ii.getEquipById(id) : new Item(id, slot, (short) count);
                item.setPosition(slot);
                bag.add(new Pair<>(item, type));
            }
        } else if (body.containsKey("items")) {
            throw new IllegalArgumentException("items is a list of {id, count}.");
        }

        try (Connection con = DatabaseConnection.getConnection()) {
            con.setAutoCommit(false);
            try {
                if (!sets.isEmpty()) {
                    try (PreparedStatement ps = con.prepareStatement("UPDATE characters SET " + String.join(", ", sets) + " WHERE id = ?")) {
                        int i = 1;
                        for (Object v : values) {
                            ps.setObject(i++, v);
                        }
                        ps.setInt(i, cid);
                        ps.executeUpdate();
                    }
                }
                if (skills != null) {
                    try (PreparedStatement ps = con.prepareStatement("DELETE FROM skills WHERE characterid = ?")) {
                        ps.setInt(1, cid);
                        ps.executeUpdate();
                    }
                    try (PreparedStatement ps = con.prepareStatement("INSERT INTO skills (characterid, skillid, skilllevel, masterlevel, expiration) VALUES (?, ?, ?, ?, -1)")) {
                        for (int[] s : skills) {
                            ps.setInt(1, cid);
                            ps.setInt(2, s[0]);
                            ps.setInt(3, s[1]);
                            ps.setInt(4, s[2]);
                            ps.addBatch();
                        }
                        ps.executeBatch();
                    }
                }
                if (worn != null || bag != null) {
                    List<Pair<Item, InventoryType>> items = ItemFactory.INVENTORY.loadItems(cid, false);
                    final boolean newWorn = worn != null, newBag = bag != null;
                    items.removeIf(p -> p.getRight() == InventoryType.EQUIPPED ? newWorn
                            : newBag && p.getRight() != InventoryType.CASH);
                    if (worn != null) {
                        items.addAll(worn);
                    }
                    if (bag != null) {
                        items.addAll(bag);
                    }
                    ItemFactory.INVENTORY.saveItems(items, cid, con);
                }
                con.commit();
            } catch (SQLException | RuntimeException e) {
                con.rollback();
                throw e;
            } finally {
                con.setAutoCommit(true);
            }
        }

        // the login's list of characters shows the new level, job and look
        try {
            Client client = Client.createMock();
            client.setAccID(aid);
            Server.getInstance().loadAccountCharacters(client);
            Character view = Character.loadCharFromDB(cid, client, false);
            Server.getInstance().updateCharacterEntry(view);
        } catch (Exception e) {
            log.debug("Bot API: the character list of account {} was not refreshed", aid, e);
        }
        log.info("Bot API: set up bot character {}", cid);
        return Map.of("ok", true, "character", cid);
    }
}
