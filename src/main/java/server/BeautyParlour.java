package server;

import client.Character;
import client.MedalChallenge;
import client.Client;
import client.SkinColor;
import client.Stat;
import client.inventory.InventoryType;
import client.inventory.manipulator.InventoryManipulator;
import constants.id.NpcId;
import constants.inventory.ItemConstants;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import provider.Data;
import provider.DataProviderFactory;
import provider.DataTool;
import provider.json.JsonData;
import scripting.npc.NPCScriptManager;
import tools.PacketCreator;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.BiConsumer;

/**
 * Hair, faces and skin colours made in Voyage-Editor, and who gives them: server/player.json of the customs folder,
 * which is read again when it changes. It has
 * <pre>
 * { names: { number: name }, skins: { number: name },
 *   salons: { npc: { says, closed, styles: { "0": { ids: { "0": number, ... }, gender, coupon, meso }, ... } } },
 *   coupons: { item: { styles: { "0": { ids, gender } }, use: "bag" or "salon", at: { "0": npc } } },
 *   expressions: { item: 1 } }
 * </pre>
 * where the ids of one offer are the colours of one style. An NPC listed there offers its styles in addition to
 * whatever else it does (scripts/npc/beautyParlour.js); a coupon gives one from the bag, or at the NPCs it names.
 */
public final class BeautyParlour {
    private static final Logger log = LoggerFactory.getLogger(BeautyParlour.class);
    private static final String SCRIPT = "beautyParlour";

    /** One style offered: its colours, for whom (0 male, 1 female, anything else both), and what it costs. */
    public record Offer(int[] ids, int gender, int coupon, int meso) {
        public boolean isFor(Character chr) {
            return gender != 0 && gender != 1 || gender == chr.getGender();
        }

        private boolean has(int id) {
            for (int i : ids) {
                if (i == id) {
                    return true;
                }
            }
            return false;
        }
    }

    private record Salon(String says, boolean closed, List<Offer> offers) {
    }

    private record Coupon(List<Offer> offers, boolean fromBag, Set<Integer> at) {
    }

    private record All(Map<Integer, String> names, Map<Integer, String> skins, Map<Integer, Salon> salons, Map<Integer, Coupon> coupons, Set<Integer> expressions) {
        private static final All NONE = new All(Map.of(), Map.of(), Map.of(), Map.of(), Set.of());
    }

    private static long readAt = Long.MIN_VALUE;
    private static All all = All.NONE;

    private BeautyParlour() {
    }

    private static synchronized All all() {
        Path customs = DataProviderFactory.customsFolder(), file = customs == null ? null : customs.resolve(Path.of("server", "player.json"));
        if (file == null || !Files.exists(file)) {
            all = All.NONE;
            readAt = Long.MIN_VALUE;
            return all;
        }
        try {
            long at = Files.getLastModifiedTime(file).toMillis();
            if (at != readAt) {
                all = read(JsonData.read(file, "player.json"));
                readAt = at;
            }
        } catch (IOException | RuntimeException e) {
            log.warn("The customs folder's hair, faces and salons ({}) can't be read", file, e);
            all = All.NONE;
            readAt = Long.MIN_VALUE;
        }
        return all;
    }

    private static void each(Data parent, BiConsumer<Integer, Data> fn) {
        if (parent == null) {
            return;
        }
        List<Data> rows = new ArrayList<>();
        for (Data d : parent.getChildren()) {
            if (d.getName().matches("\\d{1,8}")) {
                rows.add(d);
            }
        }
        rows.sort(Comparator.comparingInt(d -> Integer.parseInt(d.getName())));
        rows.forEach(d -> fn.accept(Integer.parseInt(d.getName()), d));
    }

    private static List<Offer> offers(Data parent) {
        List<Offer> out = new ArrayList<>();
        each(parent, (n, d) -> {
            List<Integer> ids = new ArrayList<>();
            each(d.getChildByPath("ids"), (i, id) -> ids.add(DataTool.getInt(id, 0)));
            ids.removeIf(id -> !isOwn(id));
            if (!ids.isEmpty() && out.size() < 200) {
                out.add(new Offer(ids.stream().mapToInt(Integer::intValue).toArray(), DataTool.getInt("gender", d, -1), DataTool.getInt("coupon", d, 0), Math.max(0, DataTool.getInt("meso", d, 0))));
            }
        });
        return List.copyOf(out);
    }

    private static All read(Data root) {
        Map<Integer, String> names = new HashMap<>(), skins = new HashMap<>();
        Map<Integer, Salon> salons = new HashMap<>();
        Map<Integer, Coupon> coupons = new HashMap<>();
        Set<Integer> expressions = new HashSet<>();
        each(root.getChildByPath("names"), (id, d) -> names.put(id, DataTool.getString(d, "")));
        each(root.getChildByPath("skins"), (id, d) -> skins.put(id, DataTool.getString(d, "")));
        each(root.getChildByPath("salons"), (id, d) -> salons.put(id, new Salon(DataTool.getString("says", d, ""), DataTool.getInt("closed", d, 0) != 0, offers(d.getChildByPath("styles")))));
        each(root.getChildByPath("coupons"), (id, d) -> {
            Set<Integer> at = new HashSet<>();
            each(d.getChildByPath("at"), (i, npc) -> at.add(DataTool.getInt(npc, 0)));
            coupons.put(id, new Coupon(offers(d.getChildByPath("styles")), !"salon".equals(DataTool.getString("use", d, "bag")), at));
        });
        each(root.getChildByPath("expressions"), (id, d) -> expressions.add(id));
        return new All(names, skins, salons, coupons, expressions);
    }

    // ---------------------------------------------------------------- what the numbers are
    public static boolean isOwnSkin(int id) {
        return id >= 20 && id <= 99;
    }

    private static boolean isOwnFace(int id) {
        return id >= 22050 && id < 30000 && id % 100 >= 50;
    }

    private static boolean isOwnHair(int id) {
        return id >= 35000 && id < 40000;
    }

    /** Whether a number is one that hair, faces and skins from the customs folder have. */
    public static boolean isOwn(int id) {
        return isOwnSkin(id) || isOwnFace(id) || isOwnHair(id);
    }

    /** The name of a hair or face from the customs folder, or null when it has none of that number. */
    public static String nameOf(int id) {
        return all().names().get(id);
    }

    /** The name of a skin from the customs folder, or null. */
    public static String skinName(int id) {
        return all().skins().get(id);
    }

    /** Whether an item is an expression from the customs folder. */
    public static boolean isExpression(int itemId) {
        return all().expressions().contains(itemId);
    }

    /**
     * The same face in the eye colour `itemId` asks for. The lens NPCs work with a face's last two digits and count
     * from the first face of the game's; a face of the customs folder has digits of its own (50 to 99), so a number
     * with those is the one worn. 0 when it isn't such a number, or there is no such colour.
     */
    public static int eyesOf(Character chr, int itemId) {
        int face = chr.getFace();
        if (!isOwnFace(face) || itemId < 20000 || itemId >= 22000 || itemId % 100 != face % 100) {
            return 0;
        }
        int id = face / 1000 * 1000 + itemId % 1000;
        return nameOf(id) != null ? id : 0;
    }

    // ---------------------------------------------------------------- salons
    private static List<Integer> couponsAt(Character chr, int npcId) {
        List<Integer> out = new ArrayList<>();
        all().coupons().forEach((item, c) -> {
            if (c.at().contains(npcId) && chr.haveItem(item) && c.offers().stream().anyMatch(o -> o.isFor(chr))) {
                out.add(item);
            }
        });
        out.sort(null);
        return out;
    }

    /** Whether NPC `npcId` has something of this for the player: styles, or a coupon of theirs it takes. */
    public static boolean isAt(Character chr, int npcId) {
        Salon s = all().salons().get(npcId);
        return s != null && !s.closed() && s.offers().stream().anyMatch(o -> o.isFor(chr)) || !couponsAt(chr, npcId).isEmpty();
    }

    /** Opens it. `usual`: what the NPC does otherwise, offered beside it (null: nothing). */
    public static void open(Client c, int npcId, int oid, Runnable usual) {
        c.getPlayer().setBeautyVisit(new Visit(c.getPlayer(), npcId, 0, usual));
        NPCScriptManager.getInstance().start(c, npcId, oid, SCRIPT, null);
    }

    /** Uses a coupon from the bag; false when it isn't one that is used there. */
    public static boolean useCoupon(Client c, int itemId) {
        Coupon coupon = all().coupons().get(itemId);
        if (coupon == null) {
            return false;
        }
        if (!coupon.fromBag()) {
            c.getPlayer().dropMessage(1, "This coupon is used at a beauty parlour.");
            c.sendPacket(PacketCreator.enableActions());
            return true;
        }
        if (c.getCM() != null || c.getQM() != null) {
            c.sendPacket(PacketCreator.enableActions());
            return true;
        }
        c.getPlayer().setBeautyVisit(new Visit(c.getPlayer(), 0, itemId, null));
        NPCScriptManager.getInstance().start(c, NpcId.MAPLE_ADMINISTRATOR, SCRIPT, null);
        c.sendPacket(PacketCreator.enableActions());
        return true;
    }

    /** A player at a salon, or with a coupon: what the script asks and does. */
    public static final class Visit {
        private final Character chr;
        private final int npcId, coupon;
        private final Runnable usual;

        private Visit(Character chr, int npcId, int coupon, Runnable usual) {
            this.chr = chr;
            this.npcId = npcId;
            this.coupon = coupon;
            this.usual = usual;
        }

        public boolean hasUsual() {
            return usual != null;
        }

        /** What the NPC does otherwise (once this conversation is over). */
        public void theUsual() {
            if (usual != null) {
                usual.run();
            }
        }

        public String says() {
            Salon s = all().salons().get(npcId);
            return s == null ? "" : s.says();
        }

        /** The coupon being used from the bag, 0 for none. */
        public int coupon() {
            return coupon;
        }

        /** The coupons of the player's that this NPC takes. */
        public int[] coupons() {
            return npcId == 0 ? new int[0] : couponsAt(chr, npcId).stream().mapToInt(Integer::intValue).toArray();
        }

        /** What the player can choose from: the salon's own (`from` 0), or what a coupon gives. */
        public Offer[] offers(int from) {
            List<Offer> list;
            if (from == 0) {
                Salon s = all().salons().get(npcId);
                list = s == null || s.closed() ? List.of() : s.offers();
            } else {
                Coupon c = all().coupons().get(from);
                list = c == null || !(from == coupon && c.fromBag() || c.at().contains(npcId)) ? List.of() : c.offers();
            }
            return list.stream().filter(o -> o.isFor(chr)).toArray(Offer[]::new);
        }

        public boolean isWearing(int id) {
            return id < 1000 ? chr.getSkinColor().getId() == id : id < 30000 ? chr.getFace() == id : chr.getHair() == id;
        }

        /**
         * Takes what it costs and gives the style: 0 when it is done, 1 without the coupon, 2 without the mesos, 3
         * when it isn't offered (any more).
         */
        public int give(int from, Offer offer, int id) {
            boolean offered = offer.has(id) && offer.isFor(chr);
            if (offered) {
                offered = false;
                for (Offer o : offers(from)) {
                    offered |= o.has(id) && o.coupon() == offer.coupon() && o.meso() == offer.meso();
                }
            }
            if (!offered) {
                return 3;
            }
            int item = from == 0 ? offer.coupon() : from, meso = from == 0 ? offer.meso() : 0;
            if (item != 0 && !chr.haveItem(item)) {
                return 1;
            }
            if (chr.getMeso() < meso) {
                return 2;
            }
            if (item != 0) {
                InventoryType type = ItemConstants.getInventoryType(item);
                InventoryManipulator.removeById(chr.getClient(), type, item, 1, true, false);
            }
            if (meso > 0) {
                chr.gainMeso(-meso, true, false, true);
            }
            wear(chr, id);
            return 0;
        }
    }

    private static void wear(Character chr, int id) {
        if (id < 1000) {
            chr.setSkinColor(SkinColor.getById(id));
            chr.updateSingleStat(Stat.SKIN, id);
        } else if (id < 30000) {
            chr.setFace(id);
            chr.updateSingleStat(Stat.FACE, id);
        } else {
            MedalChallenge.hairChanged(chr, chr.getHair(), id);
            chr.setHair(id);
            chr.updateSingleStat(Stat.HAIR, id);
        }
        chr.equipChanged();
    }
}
