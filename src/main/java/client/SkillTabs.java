package client;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import provider.Data;
import provider.DataProviderFactory;
import provider.DataTool;
import provider.json.JsonData;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Jobs that were added to a class's Skills window in Voyage-Editor (the customs folder's UI/CustomUI.img, places / SkillWin / jobs:
 * by the class's last job, its tabs in order, each { job, says }). Whoever is of that class and has its job before the added one
 * can learn and use the added one's skills as their own, or the tab would be there with nothing to do on it. The client goes by
 * the same rule (ui/kit/lookrules.js, tabsFor). The file is read again when it changes, so publishing needs no restart.
 */
public final class SkillTabs {
    private static final Logger log = LoggerFactory.getLogger(SkillTabs.class);
    private static final String IMG = "UI/CustomUI.img";
    private static final long LOOK_EVERY = 3000;

    private static volatile Map<Integer, List<Integer>> tabs = Map.of();
    private static volatile long lookedAt = 0;
    private static String state = "";

    private SkillTabs() {
    }

    /** Whether the skills of `skillJob` were added to the class of someone whose job is `job`, as far as they have come. */
    public static boolean added(int skillJob, int job) {
        Map<Integer, List<Integer>> all = tabs();
        if (all.isEmpty() || job % 1000 == 0) {
            return false;
        }
        for (Map.Entry<Integer, List<Integer>> e : all.entrySet()) {
            int last = e.getKey(), line = job / 1000;
            List<Integer> through = line(last);
            // (an Explorer's 1st job isn't of one class yet)
            if (!through.contains(job) || !(job == last || job % 100 >= 10 || line == 1 || line == 2)) {
                continue;
            }
            List<Integer> had = line(job);
            boolean there = true;
            for (int tab : e.getValue()) {
                if (through.contains(tab)) {
                    there = had.contains(tab);
                } else if (tab == skillJob && there) {
                    return true;
                }
            }
            return false;
        }
        return false;
    }

    /** The jobs someone goes through to become `job`, itself the last. */
    static List<Integer> line(int job) {
        List<Integer> out = new ArrayList<>();
        int kind = job / 100;
        out.add(job >= 4000 ? 0 : kind == 22 || job == 2001 ? 2001 : job / 1000 * 1000);
        if (job % 1000 >= 100) {
            out.add(kind * 100);
        }
        if (job % 100 >= 10) {
            out.add(job / 10 * 10);
        }
        for (int j = job / 10 * 10 + 1; j <= job; j++) {
            out.add(j);
        }
        return out;
    }

    private static Map<Integer, List<Integer>> tabs() {
        long now = System.currentTimeMillis();
        if (now - lookedAt > LOOK_EVERY) {
            look(now);
        }
        return tabs;
    }

    private static synchronized void look(long now) {
        if (now - lookedAt <= LOOK_EVERY) {
            return;
        }
        lookedAt = now;
        String is = DataProviderFactory.customState(IMG);
        if (is.equals(state)) {
            return;
        }
        state = is;
        tabs = is.isEmpty() ? Map.of() : read();
    }

    private static Map<Integer, List<Integer>> read() {
        try {
            Data jobs = JsonData.read(DataProviderFactory.customsFolder().resolve(IMG + ".json"), "CustomUI.img").getChildByPath("places/SkillWin/jobs");
            if (jobs == null) {
                return Map.of();
            }
            Map<Integer, List<Integer>> out = new HashMap<>();
            for (Data d : jobs.getChildren()) {
                List<Data> rows = new ArrayList<>(d.getChildren());
                rows.sort(Comparator.comparingInt(r -> Integer.parseInt(r.getName())));
                out.put(Integer.parseInt(d.getName()), rows.stream().map(r -> DataTool.getInt("job", r, -1)).toList());
            }
            log.info("The Skills window has tabs of its own for {} classes", out.size());
            return out;
        } catch (IOException | RuntimeException e) {
            log.warn("The jobs added to the Skills window can't be read: there are none", e);
            return Map.of();
        }
    }
}
