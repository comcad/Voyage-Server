package client;

import client.inventory.Inventory;
import client.inventory.InventoryType;
import client.inventory.Item;
import constants.inventory.ItemConstants;
import provider.Data;
import provider.DataTool;

import server.ItemInformationProvider;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * What a skill made in Voyage-Editor does, from its `own` node: the game knows its own skills by their numbers, so a
 * made one says it outright. type: attack (up close), shot, magic, buff, heal, passive, teleport or jump; noAmmo: a shot
 * that takes no arrow, star or bullet; status: what an attack does to the monsters it strikes (stun, freeze, poison,
 * slow, seal); auto: learned by itself with the job; cure: a heal takes abnormal states away; weapon: the weapon types
 * (item number / 10000 % 100, "30,40") it needs, none for any; uses: what an attack uses up whatever the weapon (star, bullet, arrow: "star,arrow"), ammo: only
 * these items of them, takes: how many each time.
 */
public record CustomSkill(String type, boolean noAmmo, String status, boolean auto, boolean cure, String weapon,
                          String uses, List<Integer> ammo, int takes) {
    /** The skill's `own` node, or null for a skill of the game's. */
    static CustomSkill from(Data skill) {
        Data own = skill.getChildByPath("own");
        if (own == null) {
            return null;
        }
        List<Integer> ammo = new ArrayList<>();
        Data named = own.getChildByPath("ammo");
        if (named != null) {
            for (Data d : named.getChildren()) {
                ammo.add(DataTool.getInt(d, 0));
            }
        }
        return new CustomSkill(DataTool.getString("type", own, "attack"), DataTool.getInt("noAmmo", own, 0) != 0,
                DataTool.getString("status", own, ""), DataTool.getInt("auto", own, 0) != 0,
                DataTool.getInt("cure", own, 0) != 0, DataTool.getString("weapon", own, ""),
                DataTool.getString("uses", own, ""), List.copyOf(ammo), Math.max(1, DataTool.getInt("takes", own, 1)));
    }

    /** Whether it works with a weapon of that type (0: none held). */
    public boolean worksWith(int weaponType) {
        return weapon.isBlank() || Arrays.asList(weapon.split(",")).contains(Integer.toString(weaponType));
    }

    /** Whether using it uses up a star, a bullet or an arrow. */
    public boolean usesAmmo() {
        return !uses.isBlank();
    }

    private boolean takesItem(int id) {
        if (!ammo.isEmpty()) {
            return ammo.contains(id);
        }
        // (a capsule only when it is named)
        List<String> kinds = Arrays.asList(uses.split(","));
        return (kinds.contains("star") && ItemConstants.isThrowingStar(id))
                || (kinds.contains("bullet") && ItemConstants.isBullet(id) && id / 1000 != 2331 && id / 1000 != 2332)
                || (kinds.contains("arrow") && ItemConstants.isArrow(id));
    }

    /** The item it uses up: the first in the Use tab it takes, with enough left and within the character's level; or null. */
    public Item findAmmo(Character chr) {
        Inventory use = chr.getInventory(InventoryType.USE);
        for (short i = 1; i <= use.getSlotLimit(); i++) {
            Item item = use.getItem(i);
            if (item != null && takesItem(item.getItemId()) && item.getQuantity() >= takes
                    && ItemInformationProvider.getInstance().getEquipLevelReq(item.getItemId()) <= chr.getLevel()) {
                return item;
            }
        }
        return null;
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
