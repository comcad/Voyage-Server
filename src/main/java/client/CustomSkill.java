package client;

import provider.Data;
import provider.DataTool;

import java.util.Arrays;

/**
 * What a skill made in Voyage-Editor does, from its `own` node: the game knows its own skills by their numbers, so a
 * made one says it outright. type: attack (up close), shot, magic, buff, heal, passive, teleport or jump; noAmmo: a shot
 * that takes no arrow, star or bullet; status: what an attack does to the monsters it strikes (stun, freeze, poison,
 * slow, seal); auto: learned by itself with the job; cure: a heal takes abnormal states away; weapon: the weapon types
 * (item number / 10000 % 100, "30,40") it needs, none for any.
 */
public record CustomSkill(String type, boolean noAmmo, String status, boolean auto, boolean cure, String weapon) {
    /** The skill's `own` node, or null for a skill of the game's. */
    static CustomSkill from(Data skill) {
        Data own = skill.getChildByPath("own");
        if (own == null) {
            return null;
        }
        return new CustomSkill(DataTool.getString("type", own, "attack"), DataTool.getInt("noAmmo", own, 0) != 0,
                DataTool.getString("status", own, ""), DataTool.getInt("auto", own, 0) != 0,
                DataTool.getInt("cure", own, 0) != 0, DataTool.getString("weapon", own, ""));
    }

    /** Whether it works with a weapon of that type (0: none held). */
    public boolean worksWith(int weaponType) {
        return weapon.isBlank() || Arrays.asList(weapon.split(",")).contains(Integer.toString(weaponType));
    }

    public boolean isBuff() {
        return type.equals("buff");
    }

    public boolean isPassive() {
        return type.equals("passive");
    }

    public boolean isHeal() {
        return type.equals("heal");
    }

    public boolean isShot() {
        return type.equals("shot");
    }
}
