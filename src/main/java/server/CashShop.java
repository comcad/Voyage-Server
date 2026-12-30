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
package server;

import client.inventory.manipulator.KarmaManipulator;
import client.inventory.Equip;
import client.inventory.InventoryType;
import client.inventory.Item;
import client.inventory.ItemFactory;
import client.inventory.Pet;
import config.YamlConfig;
import constants.id.ItemId;
import constants.inventory.ItemConstants;
import net.jcip.annotations.GuardedBy;
import net.server.Server;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import provider.Data;
import provider.DataProvider;
import provider.DataProviderFactory;
import provider.DataTool;
import provider.json.JsonData;
import provider.wz.WZFiles;
import tools.DatabaseConnection;
import tools.Pair;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;

import static java.util.concurrent.TimeUnit.DAYS;
import static java.util.concurrent.TimeUnit.HOURS;

/*
 * @author Flav
 * @author Ponk
 */
public class CashShop {
    private static final Logger log = LoggerFactory.getLogger(CashShop.class);
    public static final int NX_CREDIT = 1;
    public static final int MAPLE_POINT = 2;
    public static final int NX_PREPAID = 4;

    private final int accountId;
    private final int characterId;
    private int nxCredit;
    private int maplePoint;
    private int nxPrepaid;
    private boolean opened;
    private Catalogue catalogue;   // the shop as it was when this visit began (null before the first)
    private ItemFactory factory;
    private final List<Item> inventory = new ArrayList<>();
    private final List<Integer> wishList = new ArrayList<>();
    private int notes = 0;
    private final Lock lock = new ReentrantLock();

    public CashShop(int accountId, int characterId, int jobType) throws SQLException {
        this.accountId = accountId;
        this.characterId = characterId;

        if (!YamlConfig.config.server.USE_JOINT_CASHSHOP_INVENTORY) {
            switch (jobType) {
                case 0:
                    factory = ItemFactory.CASH_EXPLORER;
                    break;
                case 1:
                    factory = ItemFactory.CASH_CYGNUS;
                    break;
                case 2:
                    factory = ItemFactory.CASH_ARAN;
                    break;
            }
        } else {
            factory = ItemFactory.CASH_OVERALL;
        }

        try (Connection con = DatabaseConnection.getConnection()) {
            try (PreparedStatement ps = con.prepareStatement("SELECT `nxCredit`, `maplePoint`, `nxPrepaid` FROM `accounts` WHERE `id` = ?")) {
                ps.setInt(1, accountId);

                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        this.nxCredit = rs.getInt("nxCredit");
                        this.maplePoint = rs.getInt("maplePoint");
                        this.nxPrepaid = rs.getInt("nxPrepaid");
                    }
                }
            }

            for (Pair<Item, InventoryType> item : factory.loadItems(accountId, false)) {
                inventory.add(item.getLeft());
            }

            try (PreparedStatement ps = con.prepareStatement("SELECT `sn` FROM `wishlists` WHERE `charid` = ?")) {
                ps.setInt(1, characterId);

                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        wishList.add(rs.getInt("sn"));
                    }
                }
            }
        }
    }

    public static class CashItem {

        private final int sn;
        private final int itemId;
        private final int price;
        private final long period;
        private final short count;
        private final boolean onSale;
        private final List<Integer> contents;   // a package's items, by SN; null for anything else

        /** period: in days; 0 is taken for 90, below 0 the item never runs out. */
        private CashItem(int sn, int itemId, int price, long period, short count, boolean onSale, List<Integer> contents) {
            this.sn = sn;
            this.itemId = itemId;
            this.price = price;
            this.period = (period == 0 ? 90 : period);
            this.count = count;
            this.onSale = onSale;
            this.contents = contents;
        }

        private CashItem withOnSale(boolean onSale) {
            return new CashItem(sn, itemId, price, period, count, onSale, contents);
        }

        public int getSN() {
            return sn;
        }

        public int getItemId() {
            return itemId;
        }

        public int getPrice() {
            return price;
        }

        public short getCount() {
            return count;
        }

        public boolean isOnSale() {
            return onSale;
        }

        public boolean isPackage() {
            return contents != null;
        }

        public Item toItem() {
            Item item;

            int petid = -1;
            if (ItemConstants.isPet(itemId)) {
                petid = Pet.createPet(itemId);
            }

            if (ItemConstants.getInventoryType(itemId).equals(InventoryType.EQUIP)) {
                item = ItemInformationProvider.getInstance().getEquipById(itemId);
            } else {
                item = new Item(itemId, (byte) 0, count, petid);
            }

            if (ItemConstants.EXPIRING_ITEMS && period > 0) {
                if (period == 1) {
                    switch (itemId) {
                        case ItemId.DROP_COUPON_2X_4H,
                             ItemId.EXP_COUPON_2X_4H: // 4 Hour 2X coupons, the period is 1, but we don't want them to last a day.
                            item.setExpiration(Server.getInstance().getCurrentTime() + HOURS.toMillis(4));
                            /*
                            } else if(itemId == 5211047 || itemId == 5360014) { // 3 Hour 2X coupons, unused as of now
                                    item.setExpiration(Server.getInstance().getCurrentTime() + HOURS.toMillis(3));
                            */
                            break;
                        case ItemId.EXP_COUPON_3X_2H:
                            item.setExpiration(Server.getInstance().getCurrentTime() + HOURS.toMillis(2));
                            break;
                        default:
                            item.setExpiration(Server.getInstance().getCurrentTime() + DAYS.toMillis(1));
                            break;
                    }
                } else {
                    item.setExpiration(Server.getInstance().getCurrentTime() + DAYS.toMillis(period));
                }
            }

            if (petid > -1 && period < 0) {
                item.setExpiration(Long.MAX_VALUE);   // a pet without an end would be a doll from the start: as the pets that live for ever
            }

            // a Cash Shop item may be traded once, in a cash trade (pets aside, and anything shared across the account)
            if (petid == -1 && !ItemInformationProvider.getInstance().isAccountRestricted(itemId)) {
                KarmaManipulator.setKarmaFlag(item);
            }

            item.setSN(sn);
            return item;
        }
    }

    public static class SpecialCashItem {
        private final int sn;
        private final int modifier;
        private final byte info; //?

        public SpecialCashItem(int sn, int modifier, byte info) {
            this.sn = sn;
            this.modifier = modifier;
            this.info = info;
        }

        public int getSN() {
            return sn;
        }

        public int getModifier() {
            return modifier;
        }

        public byte getInfo() {
            return info;
        }
    }

    /** The whole shop at one time: every entry by SN, and what a visitor's client is told to change of its own list. */
    public static final class Catalogue {
        private final Map<Integer, CashItem> items;
        private final List<SpecialCashItem> specials;

        private Catalogue(Map<Integer, CashItem> items, List<SpecialCashItem> specials) {
            this.items = items;
            this.specials = specials;
        }

        public CashItem getItem(int sn) {
            return items.get(sn);
        }

        public List<SpecialCashItem> getSpecialCashItems() {
            return specials;
        }

        /** What is in a package, made anew. */
        public List<Item> getPackage(CashItem cashPackage) {
            List<Item> out = new ArrayList<>();
            for (int sn : cashPackage.contents) {
                CashItem item = getItem(sn);
                if (item != null) {
                    out.add(item.toItem());
                }
            }
            return out;
        }

        /**
         * Whether the server can hand this out: it knows the item, or every item of a package. An item of the customs
         * folder that came in since the start, or has been taken out, may not be known.
         */
        public boolean isReady(CashItem item) {
            if (!item.isPackage()) {
                return ItemInformationProvider.getInstance().isKnownItem(item.itemId);
            }
            if (item.contents.isEmpty()) {
                return false;
            }
            for (int sn : item.contents) {
                CashItem inside = getItem(sn);
                if (inside == null || inside.isPackage() || !isReady(inside)) {
                    return false;
                }
            }
            return true;
        }
    }

    /**
     * What the Cash Shop sells: Etc/Commodity.img and Etc/CashPackage.img, the database's specialcashitems, and over
     * them the customs folder's Etc/CustomCashShop.img, which Voyage-Editor writes: { items: { SN: what differs of that
     * entry, or all of a new one } }. That file is read again whenever it has changed, as a player enters the shop.
     */
    public static class CashItemFactory {
        private static final Logger log = LoggerFactory.getLogger(CashItemFactory.class);
        private static final String CUSTOM_FILE = "CustomCashShop.img";
        private static Map<Integer, CashItem> gameItems = Map.of();   // without the customs folder's file
        private static List<SpecialCashItem> gameSpecials = List.of();
        private static String readFrom = "";   // which state of that file `current` was made with
        private static volatile Catalogue current = new Catalogue(Map.of(), List.of());

        public static synchronized void loadAllCashItems() {
            DataProvider etc = DataProviderFactory.getDataProvider(WZFiles.ETC);

            Map<Integer, List<Integer>> packages = new HashMap<>();
            for (Data cashPackage : etc.getData("CashPackage.img").getChildren()) {
                packages.put(Integer.parseInt(cashPackage.getName()), contentsOf(cashPackage.getChildByPath("SN")));
            }

            Map<Integer, CashItem> loadedItems = new HashMap<>();
            for (Data item : etc.getData("Commodity.img").getChildren()) {
                int sn = DataTool.getIntConvert("SN", item);
                int itemId = DataTool.getIntConvert("ItemId", item);
                int price = DataTool.getIntConvert("Price", item, 0);
                long period = DataTool.getIntConvert("Period", item, 1);
                short count = (short) DataTool.getIntConvert("Count", item, 1);
                boolean onSale = DataTool.getIntConvert("OnSale", item, 0) == 1;
                loadedItems.put(sn, new CashItem(sn, itemId, price, period, count, onSale, packages.get(itemId)));
            }

            List<SpecialCashItem> loadedSpecialItems = new ArrayList<>();
            try (Connection con = DatabaseConnection.getConnection();
                 PreparedStatement ps = con.prepareStatement("SELECT * FROM specialcashitems");
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    loadedSpecialItems.add(new SpecialCashItem(rs.getInt("sn"), rs.getInt("modifier"), rs.getByte("info")));
                }
            } catch (SQLException ex) {
                ex.printStackTrace();
            }
            // an item the table puts on (or takes off) sale is bought as the Cash Shop shows it
            for (SpecialCashItem special : loadedSpecialItems) {
                CashItem item = loadedItems.get(special.getSN());
                if (item != null && (special.getModifier() & 0x400) != 0) {
                    loadedItems.put(item.sn, item.withOnSale(special.getInfo() != 0));
                }
            }
            gameItems = loadedItems;
            gameSpecials = loadedSpecialItems;
            current = new Catalogue(gameItems, gameSpecials);
            readFrom = "";
            getCatalogue();
        }

        private static List<Integer> contentsOf(Data list) {
            List<Integer> out = new ArrayList<>();
            for (Data item : list.getChildren()) {
                out.add(Integer.parseInt(item.getData().toString()));
            }
            return out;
        }

        private static Path customFile() {
            Path customs = DataProviderFactory.customsFolder();
            return customs != null ? customs.resolve("Etc").resolve(CUSTOM_FILE + ".json") : null;
        }

        /** The shop as it is now. A file that can't be read leaves the shop as it was. */
        public static synchronized Catalogue getCatalogue() {
            Path file = customFile();
            String state = "";
            try {
                if (file != null && Files.exists(file)) {
                    state = Files.getLastModifiedTime(file) + ":" + Files.size(file);
                }
                if (!state.equals(readFrom)) {
                    current = state.isEmpty() ? new Catalogue(gameItems, gameSpecials) : withCustoms(JsonData.read(file, CUSTOM_FILE));
                    readFrom = state;
                    log.info("Cash Shop: {}", state.isEmpty() ? "nothing of the customs folder's any more" : "read again, with the customs folder's changes");
                }
            } catch (IOException | RuntimeException e) {
                log.warn("The customs folder's Cash Shop ({}) can't be read: the shop stays as it was", file, e);
                readFrom = state;
            }
            return current;
        }

        private static Catalogue withCustoms(Data custom) {
            Map<Integer, CashItem> items = new HashMap<>(gameItems);
            List<SpecialCashItem> specials = new ArrayList<>(gameSpecials);
            Data changes = custom.getChildByPath("items");
            if (changes != null) {
                for (Data d : changes.getChildren()) {
                    int sn = Integer.parseInt(d.getName());
                    CashItem was = gameItems.get(sn);
                    int itemId = DataTool.getInt("ItemId", d, was != null ? was.itemId : 0);
                    if (itemId <= 0) {
                        continue;
                    }
                    Data contents = d.getChildByPath("Package");
                    boolean isPackage = ItemId.isCashPackage(itemId);
                    List<Integer> inside = !isPackage ? null : contents != null ? contentsOf(contents) : was != null && was.contents != null ? was.contents : List.of();
                    items.put(sn, new CashItem(sn, itemId,
                            Math.max(0, DataTool.getInt("Price", d, was != null ? was.price : 0)),
                            DataTool.getInt("Period", d, was != null ? (int) was.period : 90),
                            (short) Math.max(1, DataTool.getInt("Count", d, was != null ? was.count : 1)),
                            DataTool.getInt("OnSale", d, was != null && was.onSale ? 1 : 0) == 1, inside));
                    if (d.getChildByPath("OnSale") != null) {
                        specials.removeIf(s -> s.getSN() == sn && s.getModifier() == 0x400);   // (the client reads the file too)
                    }
                }
            }
            return new Catalogue(items, specials);
        }

        public static Optional<CashItem> getRandomCashItem() {
            Catalogue shop = getCatalogue();
            List<CashItem> itemPool = new ArrayList<>(shop.items.values().stream()
                    .filter(CashItem::isOnSale)
                    .filter(cashItem -> !ItemId.isCashPackage(cashItem.itemId))
                    .toList());
            Collections.shuffle(itemPool);
            return itemPool.stream().filter(shop::isReady).findFirst();
        }
    }

    public record CashShopSurpriseResult(Item usedCashShopSurprise, Item reward) {
    }

    public int getCash(int type) {
        return switch (type) {
            case NX_CREDIT -> nxCredit;
            case MAPLE_POINT -> maplePoint;
            case NX_PREPAID -> nxPrepaid;
            default -> 0;
        };

    }

    public void gainCash(int type, int cash) {
        switch (type) {
            case NX_CREDIT -> nxCredit += cash;
            case MAPLE_POINT -> maplePoint += cash;
            case NX_PREPAID -> nxPrepaid += cash;
        }
    }

    public void gainCash(int type, CashItem buyItem, int world) {
        gainCash(type, -buyItem.getPrice());
        if (!YamlConfig.config.server.USE_ENFORCE_ITEM_SUGGESTION) {
            Server.getInstance().getWorld(world).addCashItemBought(buyItem.getSN());
        }
    }

    public boolean isOpened() {
        return opened;
    }

    public void open(boolean b) {
        opened = b;
    }

    /** The shop as this visitor sees it: what it was as the visit began, so that what is shown is what is charged. */
    public Catalogue getCatalogue() {
        return catalogue != null ? catalogue : CashItemFactory.getCatalogue();
    }

    public void beginVisit() {
        catalogue = CashItemFactory.getCatalogue();
    }

    public List<Item> getInventory() {
        lock.lock();
        try {
            return Collections.unmodifiableList(inventory);
        } finally {
            lock.unlock();
        }
    }

    public Item findByCashId(int cashId) {
        boolean isRing;
        Equip equip = null;
        for (Item item : getInventory()) {
            if (item.getInventoryType().equals(InventoryType.EQUIP)) {
                equip = (Equip) item;
                isRing = equip.getRingId() > -1;
            } else {
                isRing = false;
            }

            if ((item.getPetId() > -1 ? item.getPetId() : isRing ? equip.getRingId() : item.getCashId()) == cashId) {
                return item;
            }
        }

        return null;
    }

    public void addToInventory(Item item) {
        lock.lock();
        try {
            inventory.add(item);
        } finally {
            lock.unlock();
        }
    }

    public void removeFromInventory(Item item) {
        lock.lock();
        try {
            inventory.remove(item);
        } finally {
            lock.unlock();
        }
    }

    public List<Integer> getWishList() {
        return wishList;
    }

    public void clearWishList() {
        wishList.clear();
    }

    public void addToWishList(int sn) {
        wishList.add(sn);
    }

    public void gift(int recipient, String from, String message, int sn) {
        gift(recipient, from, message, sn, -1);
    }

    public void gift(int recipient, String from, String message, int sn, int ringid) {
        try (Connection con = DatabaseConnection.getConnection();
             PreparedStatement ps = con.prepareStatement("INSERT INTO `gifts` VALUES (DEFAULT, ?, ?, ?, ?, ?)")) {
            ps.setInt(1, recipient);
            ps.setString(2, from);
            ps.setString(3, message);
            ps.setInt(4, sn);
            ps.setInt(5, ringid);
            ps.executeUpdate();
        } catch (SQLException sqle) {
            sqle.printStackTrace();
        }
    }

    public List<Pair<Item, String>> loadGifts() {
        List<Pair<Item, String>> gifts = new ArrayList<>();
        List<Integer> given = new ArrayList<>();
        Catalogue shop = getCatalogue();

        try (Connection con = DatabaseConnection.getConnection()) {

            try (PreparedStatement ps = con.prepareStatement("SELECT * FROM `gifts` WHERE `to` = ?")) {
                ps.setInt(1, characterId);

                try (ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        CashItem cItem = shop.getItem(rs.getInt("sn"));
                        if (cItem == null || !shop.isReady(cItem)) {   // no longer in the shop, or not known yet: it waits
                            log.warn("A gift to chr {} waits: SN {} can't be handed out", characterId, rs.getInt("sn"));
                            continue;
                        }
                        given.add(rs.getInt("id"));
                        notes++;
                        Item item = cItem.toItem();
                        Equip equip = null;
                        item.setGiftFrom(rs.getString("from"));
                        if (item.getInventoryType().equals(InventoryType.EQUIP)) {
                            equip = (Equip) item;
                            equip.setRingId(rs.getInt("ringid"));
                            gifts.add(new Pair<>(equip, rs.getString("message")));
                        } else {
                            gifts.add(new Pair<>(item, rs.getString("message")));
                        }

                        if (cItem.isPackage()) { //Packages never contains a ring
                            for (Item packageItem : shop.getPackage(cItem)) {
                                packageItem.setGiftFrom(rs.getString("from"));
                                addToInventory(packageItem);
                            }
                        } else {
                            addToInventory(equip == null ? item : equip);
                        }
                    }
                }
            }

            try (PreparedStatement ps = con.prepareStatement("DELETE FROM `gifts` WHERE `id` = ?")) {
                for (int id : given) {
                    ps.setInt(1, id);
                    ps.executeUpdate();
                }
            }
        } catch (SQLException sqle) {
            sqle.printStackTrace();
        }

        return gifts;
    }

    public int getAvailableNotes() {
        return notes;
    }

    public void decreaseNotes() {
        notes--;
    }

    public void save(Connection con) throws SQLException {
        try (PreparedStatement ps = con.prepareStatement("UPDATE `accounts` SET `nxCredit` = ?, `maplePoint` = ?, `nxPrepaid` = ? WHERE `id` = ?")) {
            ps.setInt(1, nxCredit);
            ps.setInt(2, maplePoint);
            ps.setInt(3, nxPrepaid);
            ps.setInt(4, accountId);
            ps.executeUpdate();
        }

        List<Pair<Item, InventoryType>> itemsWithType = new ArrayList<>();

        List<Item> inv = getInventory();
        for (Item item : inv) {
            itemsWithType.add(new Pair<>(item, item.getInventoryType()));
        }

        factory.saveItems(itemsWithType, accountId, con);

        try (PreparedStatement ps = con.prepareStatement("DELETE FROM `wishlists` WHERE `charid` = ?")) {
            ps.setInt(1, characterId);
            ps.executeUpdate();
        }

        try (PreparedStatement ps = con.prepareStatement("INSERT INTO `wishlists` VALUES (DEFAULT, ?, ?)")) {
            ps.setInt(1, characterId);

            for (int sn : wishList) {
                // TODO: batch insert
                ps.setInt(2, sn);
                ps.executeUpdate();
            }
        }
    }

    public Optional<CashShopSurpriseResult> openCashShopSurprise(long cashId) {
        lock.lock();
        try {
            Optional<Item> maybeCashShopSurprise = getItemByCashId(cashId);
            if (maybeCashShopSurprise.isEmpty() ||
                    maybeCashShopSurprise.get().getItemId() != ItemId.CASH_SHOP_SURPRISE) {
                return Optional.empty();
            }

            Item cashShopSurprise = maybeCashShopSurprise.get();
            if (cashShopSurprise.getQuantity() <= 0) {
                return Optional.empty();
            }

            if (getItemsSize() >= 100) {
                return Optional.empty();
            }

            Optional<CashItem> cashItemReward = CashItemFactory.getRandomCashItem();
            if (cashItemReward.isEmpty()) {
                return Optional.empty();
            }

            short newQuantity = (short) (cashShopSurprise.getQuantity() - 1);
            cashShopSurprise.setQuantity(newQuantity);
            if (newQuantity <= 0) {
                removeFromInventory(cashShopSurprise);
            }

            Item itemReward = cashItemReward.get().toItem();
            addToInventory(itemReward);

            return Optional.of(new CashShopSurpriseResult(cashShopSurprise, itemReward));
        } finally {
            lock.unlock();
        }
    }

    @GuardedBy("lock")
    private Optional<Item> getItemByCashId(long cashId) {
        return inventory.stream()
                .filter(item -> item.getCashId() == cashId)
                .findAny();
    }

    public int getItemsSize() {
        lock.lock();
        try {
            return inventory.size();
        } finally {
            lock.unlock();
        }
    }

    public static Item generateCouponItem(int itemId, short quantity) {
        CashItem it = new CashItem(77777777, itemId, 7777, ItemConstants.isPet(itemId) ? 30 : 0, quantity, true, null);
        return it.toItem();
    }
}
