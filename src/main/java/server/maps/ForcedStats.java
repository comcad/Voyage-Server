package server.maps;

import client.Character;
import client.Job;
import net.packet.Packet;
import provider.Data;
import provider.DataTool;
import tools.PacketCreator;

import java.util.ArrayList;
import java.util.List;

/**
 * The stats a map holds players to while they are on it, from its "user" node: a list of entries, each with conditions
 * (cond) and stats. The first one that fits someone counts. (In front of Balrog everyone from level 70 on fights with
 * the stats of a set level.)
 */
public class ForcedStats {
    /** The order they are sent in, bit 0 up. */
    private static final String[] STATS = {"str", "dex", "int", "luk", "pad", "pdd", "mad", "mdd", "acc", "eva", "speed", "jump", "speedmax"};

    private record Entry(Data cond, int[] stats) {}

    private final List<Entry> entries = new ArrayList<>();

    public ForcedStats(Data user) {
        for (Data entry : user) {
            Data cond = entry.getChildByPath("cond");
            Data stat = entry.getChildByPath("stat");
            if (cond == null || stat == null) {
                continue;
            }

            int[] stats = new int[STATS.length];
            for (int i = 0; i < STATS.length; i++) {
                stats[i] = DataTool.getInt(STATS[i], stat, 0);
            }
            entries.add(new Entry(cond, stats));
        }
    }

    /** What to tell someone who enters, or null if the map leaves their stats alone. */
    public Packet getPacket(Character chr) {
        for (Entry entry : entries) {
            if (fits(entry.cond(), chr)) {
                return PacketCreator.setForcedStats(entry.stats());
            }
        }
        return null;
    }

    private static boolean fits(Data cond, Character chr) {
        int job = chr.getJob().getId();
        int category = (Job.isCustom(job) ? job % 1000 : job) / 100;
        int wantedJob = DataTool.getInt("job", cond, 0);
        int wantedCategory = DataTool.getInt("jobCategory", cond, 0);
        int gender = DataTool.getInt("gender", cond, -1);
        if (cond.getChildByPath("battleFieldTeam") != null) {
            return false;    // a team of the sheep ranch game, which nobody can be in here
        }
        return (wantedJob == 0 || wantedJob == job)
                && (wantedCategory == 0 || wantedCategory == category)
                && (gender == -1 || gender == chr.getGender())
                && fitsLevel(DataTool.getInt("level", cond, 0), DataTool.getInt("compare", cond, 0), chr.getLevel());
    }

    /** compare: 1 from that level on, -1 up to it, 0 that level only. */
    private static boolean fitsLevel(int wanted, int compare, int level) {
        return wanted == 0 || (compare == 0 ? level == wanted : compare > 0 ? level >= wanted : level <= wanted);
    }
}
