package client;

import provider.Data;
import provider.DataProviderFactory;
import provider.DataTool;
import provider.wz.WZFiles;
import server.quest.Quest;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * A player's record in a party quest, shown in the quest log (Quest/PQuest.img, quests 1200 to 1206): how often it was
 * tried (try) and cleared (cmp), the fastest clear (min, sec) and its day (date), whether its item was ever had (have, or
 * have0 and on when it has several), the share of tries cleared (CR) and the rank. It is kept as the quest's info,
 * "key=value;key=value". The quest itself is in progress from the first try on.
 */
public final class PartyQuestRecord {
    private static final int LORD_PIRATE = 1204, POISON_HAZE = 1206;
    /** These count wins (vic), losses (lose), draws (draw) and matches given up (gvup) in place of clears and times; VR is the share of tries won. */
    public static final int ARIANT = 1300, MONSTER_CARNIVAL = 1301, MONSTER_CARNIVAL_2 = 1302;

    /** The items a record keeps an eye on: item, quest, key. */
    private static final int[][] ITEMS = {
            {1002798, 1200}, {1072369, 1201}, {1022073, 1202}, {1082232, 1203},
            {1002571, LORD_PIRATE, 0}, {1002572, LORD_PIRATE, 1}, {1002573, LORD_PIRATE, 2}, {1002574, LORD_PIRATE, 3},
            {1122010, 1205}, {3010018, ARIANT}, {1122007, MONSTER_CARNIVAL}, {1122058, MONSTER_CARNIVAL_2}, {1032060, POISON_HAZE, 0}, {1032061, POISON_HAZE, 1}
    };

    private static final Data ranks = DataProviderFactory.getDataProvider(WZFiles.QUEST).getData("PQuest.img");

    private final Character chr;
    private final int quest;
    private final Map<String, String> values = new LinkedHashMap<>();

    private PartyQuestRecord(Character chr, int quest) {
        this.chr = chr;
        this.quest = quest;

        if (!isMatch()) {
            for (String key : new String[]{"min", "sec"}) {
                values.put(key, "0");
            }
            values.put("date", "0000-00-00");
        }
        for (int[] item : ITEMS) {
            if (item[1] == quest) {
                values.put(haveKey(item), "0");
            }
        }
        values.put("rank", "F");
        for (String key : isMatch() ? new String[]{"try", "gvup", "vic", "lose", "draw", "VR"} : new String[]{"try", "cmp", "CR", "VR"}) {
            values.put(key, "0");
        }

        String kept = chr.getAreaInfo(quest);
        if (kept != null) {
            for (String part : kept.split(";")) {
                int at = part.indexOf('=');
                if (at > 0) {
                    values.put(part.substring(0, at), part.substring(at + 1));
                }
            }
        }
    }

    /** A party quest is entered. */
    public static void tried(Character chr, int quest) {
        PartyQuestRecord record = new PartyQuestRecord(chr, quest);
        for (int[] item : ITEMS) {      // (one had from before there were records)
            if (item[1] == quest && chr.haveItemWithId(item[0], true)) {
                record.values.put(haveKey(item), "1");
            }
        }
        record.values.put("try", String.valueOf(record.number("try") + 1));
        record.save();
    }

    /** A party quest is cleared, this long after it was entered. */
    public static void cleared(Character chr, int quest, long millis) {
        PartyQuestRecord record = new PartyQuestRecord(chr, quest);
        int seconds = (int) (millis / 1000), clears = record.number("cmp");
        if (clears == 0 || seconds < record.number("min") * 60 + record.number("sec")) {
            record.values.put("min", String.valueOf(seconds / 60));
            record.values.put("sec", String.valueOf(seconds % 60));
            record.values.put("date", LocalDate.now().toString());
        }
        record.values.put("cmp", String.valueOf(clears + 1));
        record.save();
    }

    /** A match (Ariant Coliseum, Monster Carnival) is over: vic, lose or draw. */
    public static void matchEnded(Character chr, int quest, String result) {
        PartyQuestRecord record = new PartyQuestRecord(chr, quest);
        record.values.put(result, String.valueOf(record.number(result) + 1));
        record.save();
    }

    /** A match is left before its end. */
    public static void forfeited(Character chr, int quest) {
        matchEnded(chr, quest, "gvup");
    }

    /** An item comes into the inventory. */
    public static void itemGained(Character chr, int itemId) {
        for (int[] item : ITEMS) {
            if (item[0] == itemId) {
                PartyQuestRecord record = new PartyQuestRecord(chr, item[1]);
                if (record.number(haveKey(item)) == 0) {
                    record.values.put(haveKey(item), "1");
                    record.save();
                }
                return;
            }
        }
    }

    public static int getClears(Character chr, int quest) {
        return new PartyQuestRecord(chr, quest).number("cmp");
    }

    /** How many of a reward for every so many clears are still to be handed over. */
    public static int getRewardsDue(Character chr, int quest, int clearsEach) {
        PartyQuestRecord record = new PartyQuestRecord(chr, quest);
        return record.number("cmp") / clearsEach - record.number("paid");
    }

    public static void rewardPaid(Character chr, int quest) {
        PartyQuestRecord record = new PartyQuestRecord(chr, quest);
        record.values.put("paid", String.valueOf(record.number("paid") + 1));
        record.save();
    }

    private static String haveKey(int[] item) {
        return item.length > 2 ? "have" + item[2] : "have";
    }

    private boolean isMatch() {
        return quest == ARIANT || quest == MONSTER_CARNIVAL || quest == MONSTER_CARNIVAL_2;
    }

    private int number(String key) {
        try {
            return Integer.parseInt(values.getOrDefault(key, "0"));
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    private void save() {
        int tries = number("try");
        values.put(isMatch() ? "VR" : "CR", String.valueOf(tries == 0 ? 0 : number(isMatch() ? "vic" : "cmp") * 100 / tries));
        values.put("rank", rank());

        StringBuilder info = new StringBuilder();
        values.forEach((key, value) -> info.append(info.length() > 0 ? ";" : "").append(key).append('=').append(value));

        if (chr.getQuestStatus(quest) == QuestStatus.Status.NOT_STARTED.getId()) {
            Quest q = Quest.getInstance(quest);
            q.forceStart(chr, q.getNpcRequirement(false));
        }
        chr.updateAreaInfo(quest, info.toString());
    }

    /** The first rank, from the best down, whose conditions all hold; the last one asks for nothing. */
    private String rank() {
        List<Data> all = ranks.getChildByPath(quest + "/rank").getChildren();
        for (Data rank : all.subList(0, all.size() - 1)) {
            if (holds(rank)) {
                return rank.getName();
            }
        }
        return all.get(all.size() - 1).getName();
    }

    private boolean holds(Data rank) {
        for (Data kind : rank.getChildren()) {
            for (Data condition : kind.getChildren()) {
                int wanted = DataTool.getInt(condition, 0), has = number(condition.getName());
                boolean ok = switch (kind.getName()) {
                    case "less" -> has <= wanted;
                    case "more" -> has >= wanted;
                    default -> has == wanted;
                };
                if (!ok) {
                    return false;
                }
            }
        }
        return true;
    }
}
