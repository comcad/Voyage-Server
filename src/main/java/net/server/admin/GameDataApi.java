package net.server.admin;

import com.sun.net.httpserver.HttpExchange;
import provider.DataProviderFactory;
import tools.DatabaseConnection;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

/**
 * What the game has of its own that isn't in the assets, for Voyage-Editor to show: monsters' and reactors' drops, NPCs'
 * shops, and scripts. Routes under /api/gamedata, reading only. The editor and this server share the customs folder, and
 * the editor puts its key there (customs/server/editor-key, which Voyage-Client never hands out); it comes with each
 * request in the X-Voyage-Editor-Key header. Without that file they are all off.
 */
public final class GameDataApi {
    private static final int MOST = 500;
    private static final int SHORTEST_KEY = 32;

    private GameDataApi() {
    }

    private static String key() {
        Path customs = DataProviderFactory.customsFolder();
        Path file = customs == null ? null : customs.resolve("server").resolve("editor-key");
        try {
            return file != null && Files.isRegularFile(file) ? Files.readString(file).trim() : "";
        } catch (IOException e) {
            return "";
        }
    }

    static void handle(HttpExchange ex, String route, String method) throws IOException, SQLException {
        String key = key(), given = ex.getRequestHeaders().getFirst("X-Voyage-Editor-Key");
        if (key.length() < SHORTEST_KEY || given == null
                || !MessageDigest.isEqual(given.getBytes(StandardCharsets.UTF_8), key.getBytes(StandardCharsets.UTF_8))) {
            AdminServer.json(ex, 401, Map.of("error", "Not the editor's key."));
            return;
        }
        if (!method.equals("GET")) {
            AdminServer.json(ex, 405, Map.of("error", "Reading only."));
            return;
        }
        int id = (int) AdminServer.number(AdminServer.query(ex, "id"));
        switch (route.substring("/gamedata".length())) {
            case "/mob-drops" -> AdminServer.json(ex, 200, Map.of("drops", rows(
                    "SELECT itemid AS item, chance, minimum_quantity AS min, maximum_quantity AS max, questid AS quest FROM drop_data WHERE dropperid = ? ORDER BY itemid", id)));
            case "/item-droppers" -> AdminServer.json(ex, 200, Map.of("mobs", rows(
                    "SELECT dropperid AS mob, chance, minimum_quantity AS min, maximum_quantity AS max, questid AS quest FROM drop_data WHERE itemid = ? ORDER BY chance DESC, dropperid", id)));
            case "/reactor-drops" -> AdminServer.json(ex, 200, Map.of("drops", rows(
                    "SELECT itemid AS item, chance, questid AS quest FROM reactordrops WHERE reactorid = ? ORDER BY itemid", id)));
            case "/shop" -> AdminServer.json(ex, 200, Map.of("items", rows(
                    "SELECT i.itemid AS item, i.price, i.pitch FROM shopitems i JOIN shops s ON s.shopid = i.shopid WHERE s.npcid = ? ORDER BY i.position DESC", id)));
            case "/item-shops" -> AdminServer.json(ex, 200, Map.of("npcs", rows(
                    "SELECT DISTINCT s.npcid AS npc, i.price, i.pitch FROM shopitems i JOIN shops s ON s.shopid = i.shopid WHERE i.itemid = ? ORDER BY s.npcid", id)));
            case "/scripts" -> AdminServer.json(ex, 200, scripts(AdminServer.query(ex, "kind"), AdminServer.query(ex, "q")));
            case "/script" -> script(ex, AdminServer.query(ex, "kind"), AdminServer.query(ex, "name"));
            default -> AdminServer.json(ex, 404, Map.of("error", "No such thing."));
        }
    }

    private static List<Map<String, Object>> rows(String sql, int id) throws SQLException {
        List<Map<String, Object>> out = new ArrayList<>();
        try (Connection con = DatabaseConnection.getConnection(); PreparedStatement ps = con.prepareStatement(sql + " LIMIT " + MOST)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                int n = rs.getMetaData().getColumnCount();
                while (rs.next()) {
                    Map<String, Object> row = new LinkedHashMap<>();
                    for (int i = 1; i <= n; i++) {
                        row.put(rs.getMetaData().getColumnLabel(i), rs.getInt(i));
                    }
                    out.add(row);
                }
            }
        }
        return out;
    }

    /** The folder of one kind of script (npc, quest, event, map/onUserEnter...), or null: only ones in the scripts folder. */
    private static Path folder(String kind) {
        if (kind == null || !kind.matches("[A-Za-z]+(/[A-Za-z]+)?")) {
            return null;
        }
        Path dir = Path.of("scripts").resolve(kind);
        return Files.isDirectory(dir) ? dir : null;
    }

    private static Map<String, Object> scripts(String kind, String q) throws IOException {
        Path dir = folder(kind);
        if (dir == null) {
            throw new IllegalArgumentException("No scripts called " + kind + ".");
        }
        String part = q == null ? "" : q.toLowerCase();
        try (Stream<Path> files = Files.list(dir)) {
            List<String> all = files.map(f -> f.getFileName().toString()).filter(f -> f.endsWith(".js")).map(f -> f.substring(0, f.length() - 3))
                    .filter(f -> f.toLowerCase().contains(part)).sorted().toList();
            return Map.of("count", all.size(), "names", all.subList(0, Math.min(MOST, all.size())));
        }
    }

    private static void script(HttpExchange ex, String kind, String name) throws IOException {
        Path dir = folder(kind);
        Path file = dir == null || name == null || !name.matches("[A-Za-z0-9_ \\-]{1,80}") ? null : dir.resolve(name + ".js");
        if (file == null || !Files.isRegularFile(file)) {
            AdminServer.json(ex, 404, Map.of("error", "The game has no such script."));
            return;
        }
        AdminServer.json(ex, 200, Map.of("name", name, "text", Files.readString(file)));
    }
}
