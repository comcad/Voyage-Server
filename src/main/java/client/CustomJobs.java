package client;

import constants.game.GameConstants;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import provider.Data;
import provider.DataProviderFactory;
import provider.DataTool;
import provider.wz.WZFiles;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;

/**
 * The classes made in Voyage-Editor: Etc/CustomJobs.img in the customs folder, which the client reads too. Each entry
 * is a job by its number: name (the job's), class (its class's), from (the job it is reached from, 0 the Beginner),
 * level (the least level for it) and quest (the last quest of its questline, which makes you it once it's done).
 * One of the game's own jobs can be there too: its name, and the quest that makes whoever is the job before it that job
 * beside the game's own way. It is read once, as the server starts.
 */
public final class CustomJobs {
    private static final Logger log = LoggerFactory.getLogger(CustomJobs.class);

    /** What the customs folder says of a job. */
    public record Entry(int id, String name, String className, int from, int level, int quest) {
    }

    /** The game's own jobs with something changed (filled by read()). */
    private static final Map<Integer, Entry> GAME = new TreeMap<>();
    private static final Map<Integer, Entry> ENTRIES = read();
    private static final Map<Integer, List<Entry>> BY_QUEST = byQuest();
    /** One object for each number, so jobs can still be compared with ==. */
    private static final Map<Integer, Job> JOBS = new ConcurrentHashMap<>();

    private CustomJobs() {
    }

    private static Map<Integer, Entry> read() {
        Map<Integer, Entry> out = new TreeMap<>();
        try {
            if (DataProviderFactory.customsFolder() == null) {
                return out;
            }
            Data all = DataProviderFactory.getDataProvider(WZFiles.ETC).getData("CustomJobs.img");
            if (all == null) {
                return out;
            }
            for (Data d : all.getChildren()) {
                try {
                    int id = Integer.parseInt(d.getName());
                    if (!Job.isCustom(id) && Job.getById(id) != null) {
                        GAME.put(id, new Entry(id, DataTool.getString("name", d, "Job " + id), "", DataTool.getInt("from", d, 0),
                                DataTool.getInt("level", d, 0), DataTool.getInt("quest", d, 0)));
                        continue;
                    }
                    if (!Job.isCustom(id)) {
                        log.warn("The customs folder's job {} is left out: a made job's number is 4100-9599, its hundreds 1-5", id);
                        continue;
                    }
                    out.put(id, new Entry(id, DataTool.getString("name", d, "Job " + id), DataTool.getString("class", d, ""),
                            DataTool.getInt("from", d, 0), DataTool.getInt("level", d, 0), DataTool.getInt("quest", d, 0)));
                } catch (RuntimeException e) {
                    log.warn("The customs folder's job {} can't be read and is left out", d.getName(), e);
                }
            }
            if (!out.isEmpty()) {
                log.info("{} jobs of made classes loaded", out.size());
            }
        } catch (RuntimeException e) {
            log.error("The customs folder's jobs (Etc/CustomJobs.img) can't be read: there are none", e);
        }
        return out;
    }

    private static Map<Integer, List<Entry>> byQuest() {
        Map<Integer, List<Entry>> out = new HashMap<>();
        for (Map<Integer, Entry> entries : List.of(ENTRIES, GAME)) {
            for (Entry e : entries.values()) {
                if (e.quest() > 0) {
                    out.computeIfAbsent(e.quest(), q -> new ArrayList<>()).add(e);
                }
            }
        }
        return out;
    }

    static Job job(int id) {
        return JOBS.computeIfAbsent(id, Job::custom);
    }

    /** The jobs of the made classes, in number order. */
    public static Collection<Entry> all() {
        return Collections.unmodifiableCollection(ENTRIES.values());
    }

    public static Entry get(int id) {
        return ENTRIES.get(id);
    }

    /** What one of the game's own jobs is called in the customs folder, or null. */
    public static String gameName(int id) {
        Entry e = GAME.get(id);
        return e == null ? null : e.name();
    }

    /** A quest was finished: the last of a job's questline makes whoever is the job before it that job. */
    public static void questCompleted(Character chr, int quest) {
        for (Entry e : BY_QUEST.getOrDefault(quest, List.of())) {
            if (chr.getJob().getId() != e.from()) {
                continue;
            }
            if (chr.getLevel() < e.level()) {
                chr.dropMessage(5, "You need to be level " + e.level() + " to become a " + e.name() + ".");
                continue;
            }
            chr.changeJob(Job.getById(e.id()));
            if (e.from() % 1000 == 0) {
                chr.resetStats();   // as the Explorers' own 1st job: the stats a beginner was given go to the new job's
            }
            return;
        }
    }

    /**
     * What a job's made skills need besides points: those learned by themselves (and any on a beginner's page, which has
     * no points to spend on them) come at their highest level, and 4th job ones can be raised to it.
     */
    public static void grantSkills(Character chr) {
        int job = chr.getJob().getId();
        for (Skill skill : SkillFactory.customSkills()) {
            if (!GameConstants.isInJobTree(skill.getId(), job)) {
                continue;
            }
            int level = chr.getSkillLevel(skill), max = skill.getMaxLevel();
            if (skill.getCustom().auto() || skill.getId() / 10000 % 1000 == 0) {
                if (level != max) {
                    chr.changeSkillLevel(skill, (byte) max, max, -1);
                }
            } else if (skill.isFourthJob() && chr.getMasterLevel(skill) != max) {
                chr.changeSkillLevel(skill, (byte) Math.min(level, max), max, -1);
            } else if (level > max) {
                chr.changeSkillLevel(skill, (byte) max, chr.getMasterLevel(skill), -1);   // it was published with fewer levels
            }
        }
    }
}
