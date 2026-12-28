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
package client;

import java.util.HashMap;
import java.util.Map;

/**
 * A job. The game's own are the constants below, one object each, so jobs can be compared with ==. The classes made in
 * Voyage-Editor (4000-9999, see CustomJobs) are jobs as well: their number is T * 1000 + the kind they fight as * 100
 * (1 warrior, 2 magician, 3 bowman, 4 thief, 5 pirate) + 10 for each branch + 0, 1 or 2 for the 2nd, 3rd and 4th job.
 */
public final class Job {
    /** Every job of the game by its number (before the constants, which put themselves in it). */
    private static final Map<Integer, Job> GAME_JOBS = new HashMap<>();
    private static final int FIRST_CUSTOM = 4000, LAST_CUSTOM = 9999;

    public static final Job BEGINNER = new Job("BEGINNER", 0);

    public static final Job WARRIOR = new Job("WARRIOR", 100);
    public static final Job FIGHTER = new Job("FIGHTER", 110);
    public static final Job CRUSADER = new Job("CRUSADER", 111);
    public static final Job HERO = new Job("HERO", 112);
    public static final Job PAGE = new Job("PAGE", 120);
    public static final Job WHITEKNIGHT = new Job("WHITEKNIGHT", 121);
    public static final Job PALADIN = new Job("PALADIN", 122);
    public static final Job SPEARMAN = new Job("SPEARMAN", 130);
    public static final Job DRAGONKNIGHT = new Job("DRAGONKNIGHT", 131);
    public static final Job DARKKNIGHT = new Job("DARKKNIGHT", 132);

    public static final Job MAGICIAN = new Job("MAGICIAN", 200);
    public static final Job FP_WIZARD = new Job("FP_WIZARD", 210);
    public static final Job FP_MAGE = new Job("FP_MAGE", 211);
    public static final Job FP_ARCHMAGE = new Job("FP_ARCHMAGE", 212);
    public static final Job IL_WIZARD = new Job("IL_WIZARD", 220);
    public static final Job IL_MAGE = new Job("IL_MAGE", 221);
    public static final Job IL_ARCHMAGE = new Job("IL_ARCHMAGE", 222);
    public static final Job CLERIC = new Job("CLERIC", 230);
    public static final Job PRIEST = new Job("PRIEST", 231);
    public static final Job BISHOP = new Job("BISHOP", 232);

    public static final Job BOWMAN = new Job("BOWMAN", 300);
    public static final Job HUNTER = new Job("HUNTER", 310);
    public static final Job RANGER = new Job("RANGER", 311);
    public static final Job BOWMASTER = new Job("BOWMASTER", 312);
    public static final Job CROSSBOWMAN = new Job("CROSSBOWMAN", 320);
    public static final Job SNIPER = new Job("SNIPER", 321);
    public static final Job MARKSMAN = new Job("MARKSMAN", 322);

    public static final Job THIEF = new Job("THIEF", 400);
    public static final Job ASSASSIN = new Job("ASSASSIN", 410);
    public static final Job HERMIT = new Job("HERMIT", 411);
    public static final Job NIGHTLORD = new Job("NIGHTLORD", 412);
    public static final Job BANDIT = new Job("BANDIT", 420);
    public static final Job CHIEFBANDIT = new Job("CHIEFBANDIT", 421);
    public static final Job SHADOWER = new Job("SHADOWER", 422);

    public static final Job PIRATE = new Job("PIRATE", 500);
    public static final Job BRAWLER = new Job("BRAWLER", 510);
    public static final Job MARAUDER = new Job("MARAUDER", 511);
    public static final Job BUCCANEER = new Job("BUCCANEER", 512);
    public static final Job GUNSLINGER = new Job("GUNSLINGER", 520);
    public static final Job OUTLAW = new Job("OUTLAW", 521);
    public static final Job CORSAIR = new Job("CORSAIR", 522);

    public static final Job MAPLELEAF_BRIGADIER = new Job("MAPLELEAF_BRIGADIER", 800);
    public static final Job GM = new Job("GM", 900);
    public static final Job SUPERGM = new Job("SUPERGM", 910);

    public static final Job NOBLESSE = new Job("NOBLESSE", 1000);
    public static final Job DAWNWARRIOR1 = new Job("DAWNWARRIOR1", 1100);
    public static final Job DAWNWARRIOR2 = new Job("DAWNWARRIOR2", 1110);
    public static final Job DAWNWARRIOR3 = new Job("DAWNWARRIOR3", 1111);
    public static final Job DAWNWARRIOR4 = new Job("DAWNWARRIOR4", 1112);
    public static final Job BLAZEWIZARD1 = new Job("BLAZEWIZARD1", 1200);
    public static final Job BLAZEWIZARD2 = new Job("BLAZEWIZARD2", 1210);
    public static final Job BLAZEWIZARD3 = new Job("BLAZEWIZARD3", 1211);
    public static final Job BLAZEWIZARD4 = new Job("BLAZEWIZARD4", 1212);
    public static final Job WINDARCHER1 = new Job("WINDARCHER1", 1300);
    public static final Job WINDARCHER2 = new Job("WINDARCHER2", 1310);
    public static final Job WINDARCHER3 = new Job("WINDARCHER3", 1311);
    public static final Job WINDARCHER4 = new Job("WINDARCHER4", 1312);
    public static final Job NIGHTWALKER1 = new Job("NIGHTWALKER1", 1400);
    public static final Job NIGHTWALKER2 = new Job("NIGHTWALKER2", 1410);
    public static final Job NIGHTWALKER3 = new Job("NIGHTWALKER3", 1411);
    public static final Job NIGHTWALKER4 = new Job("NIGHTWALKER4", 1412);
    public static final Job THUNDERBREAKER1 = new Job("THUNDERBREAKER1", 1500);
    public static final Job THUNDERBREAKER2 = new Job("THUNDERBREAKER2", 1510);
    public static final Job THUNDERBREAKER3 = new Job("THUNDERBREAKER3", 1511);
    public static final Job THUNDERBREAKER4 = new Job("THUNDERBREAKER4", 1512);

    public static final Job LEGEND = new Job("LEGEND", 2000);
    public static final Job EVAN = new Job("EVAN", 2001);
    public static final Job ARAN1 = new Job("ARAN1", 2100);
    public static final Job ARAN2 = new Job("ARAN2", 2110);
    public static final Job ARAN3 = new Job("ARAN3", 2111);
    public static final Job ARAN4 = new Job("ARAN4", 2112);

    public static final Job EVAN1 = new Job("EVAN1", 2200);
    public static final Job EVAN2 = new Job("EVAN2", 2210);
    public static final Job EVAN3 = new Job("EVAN3", 2211);
    public static final Job EVAN4 = new Job("EVAN4", 2212);
    public static final Job EVAN5 = new Job("EVAN5", 2213);
    public static final Job EVAN6 = new Job("EVAN6", 2214);
    public static final Job EVAN7 = new Job("EVAN7", 2215);
    public static final Job EVAN8 = new Job("EVAN8", 2216);
    public static final Job EVAN9 = new Job("EVAN9", 2217);
    public static final Job EVAN10 = new Job("EVAN10", 2218);

    private static final int maxId = 22;    // maxId = (EVAN / 100);

    private final String name;
    private final int jobid;

    private Job(String name, int id) {
        this.name = name;
        this.jobid = id;
        if (!isCustom()) {
            GAME_JOBS.put(id, this);
        }
    }

    /** A job of a class made in the editor: only CustomJobs makes them, one for each number. */
    static Job custom(int id) {
        return new Job("CUSTOM_" + id, id);
    }

    public static int getMax() {
        return maxId;
    }

    public int getId() {
        return jobid;
    }

    /** The constant's name (WHITEKNIGHT), as scripts and commands compare it. */
    public String name() {
        return name;
    }

    @Override
    public String toString() {
        return name;
    }

    /** The job of that number, or null when there is none. A made class's always has one, even once it is taken out. */
    public static Job getById(int id) {
        return isCustom(id) ? CustomJobs.job(id) : GAME_JOBS.get(id);
    }

    /** Whether that is the number of a job of a class made in the editor. */
    public static boolean isCustom(int id) {
        int kind = id / 100 % 10;
        return id >= FIRST_CUSTOM && id <= LAST_CUSTOM && kind >= 1 && kind <= 5;
    }

    public boolean isCustom() {
        return isCustom(jobid);
    }

    /**
     * The Explorer job a made one counts as where the game goes by numbers it doesn't know: its kind's 1st job, or past
     * that the kind's first 2nd job. A job of the game's is itself.
     */
    public Job explorer() {
        if (!isCustom()) {
            return this;
        }
        int first = jobid / 100 % 10 * 100;
        return GAME_JOBS.get(jobid % 100 == 0 ? first : first + 10);
    }

    /** The line a job starts from: 0 Beginner, 1 Noblesse, 2 Legend. Made classes start from the Beginner. */
    public int getType() {
        return isCustom() ? 0 : jobid / 1000;
    }

    public static Job getBy5ByteEncoding(int encoded) {
        switch (encoded) {
            case 2:
                return WARRIOR;
            case 4:
                return MAGICIAN;
            case 8:
                return BOWMAN;
            case 16:
                return THIEF;
            case 32:
                return PIRATE;
            case 1024:
                return NOBLESSE;
            case 2048:
                return DAWNWARRIOR1;
            case 4096:
                return BLAZEWIZARD1;
            case 8192:
                return WINDARCHER1;
            case 16384:
                return NIGHTWALKER1;
            case 32768:
                return THUNDERBREAKER1;
            default:
                return BEGINNER;
        }
    }

    public boolean isA(Job basejob) {  // thanks Steve (kaito1410) for pointing out an improvement here
        // a made class is a warrior, magician, bowman, thief or pirate (their HP, stats and ammunition), but none of the
        // game's own 2nd to 4th jobs
        if (isCustom() && !basejob.isCustom()) {
            int base = basejob.getId();
            return base >= 100 && base <= 500 && base % 100 == 0 && base / 100 == getJobNiche();
        }
        int basebranch = basejob.getId() / 10;
        return (getId() / 10 == basebranch && getId() >= basejob.getId()) || (basebranch % 10 == 0 && getId() / 100 == basejob.getId() / 100);
    }

    public int getJobNiche() {
        return (jobid / 100) % 10;
        
        /*
        case 0: BEGINNER;
        case 1: WARRIOR;
        case 2: MAGICIAN;
        case 3: BOWMAN;  
        case 4: THIEF;
        case 5: PIRATE;
        */
    }
}
