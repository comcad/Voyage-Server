package client.inventory;

import client.Character;
import server.ItemInformationProvider;

import java.util.Set;

/**
 * Which pets a pet equip is for. One with a list (info/forPets, made in the editor) is only for those: it can't be put
 * on another, and does nothing where another comes to stand. One without a list is for every pet.
 */
public final class PetEquips {
    public static final short HP_POUCH_SLOT = -124, MP_POUCH_SLOT = -125;

    /** What each pet wears, by its place: clothes, label ring, quote ring, pouch, magnet, boots, binocular, scales, ignore pendant. */
    private static final short[][] SLOTS = {
            {-114, -121, -129, -122, -123, -126, -127, -128, -146},
            {-130, -131, -132, -133, -134, -135, -136, -137, -147},
            {-138, -139, -140, -141, -142, -143, -144, -145, -148},
    };

    private PetEquips() {
    }

    /** The place (0 to 2) of the pet that wears what is in a slot, or -1; the two potion pouches are the first pet's. */
    private static int placeOf(short slot) {
        if (slot == HP_POUCH_SLOT || slot == MP_POUCH_SLOT) {
            return 0;
        }
        for (int i = 0; i < SLOTS.length; i++) {
            for (short s : SLOTS[i]) {
                if (s == slot) {
                    return i;
                }
            }
        }
        return -1;
    }

    /** Whether an equip may be in a slot: not when the pet out in that place is one it isn't for. */
    public static boolean fits(Character chr, int itemId, short slot) {
        final int place = placeOf(slot);
        if (place < 0) {
            return true;
        }
        final Set<Integer> only = ItemInformationProvider.getInstance().getPetsFor(itemId);
        final Pet pet = only == null ? null : chr.getPet(place);
        return pet == null || only.contains(pet.getItemId());
    }

    /** Whether what is worn in a slot, if anything, fits the pet out there. */
    public static boolean worksIn(Character chr, short slot) {
        final Item item = chr.getInventory(InventoryType.EQUIPPED).getItem(slot);
        return item == null || fits(chr, item.getItemId(), slot);
    }

    /** Whether a tool with a list is worn by the pet in this place, and is for it; one without a list isn't looked at. */
    public static boolean toolWorks(Character chr, int place, int itemId) {
        final Set<Integer> only = ItemInformationProvider.getInstance().getPetsFor(itemId);
        if (only == null) {
            return true;
        }
        final Pet pet = place < 0 || place >= SLOTS.length ? null : chr.getPet(place);
        if (pet == null || !only.contains(pet.getItemId())) {
            return false;
        }
        for (short slot : SLOTS[place]) {
            final Item item = chr.getInventory(InventoryType.EQUIPPED).getItem(slot);
            if (item != null && item.getItemId() == itemId) {
                return true;
            }
        }
        return false;
    }

    /** The same for any of the pets that are out. */
    public static boolean toolWorks(Character chr, int itemId) {
        for (int i = 0; i < SLOTS.length; i++) {
            if (toolWorks(chr, i, itemId)) {
                return true;
            }
        }
        return false;
    }

    /** Whether the pet in this place wears a tool, for it, that lets it do something (a tool made in the editor may do several). */
    public static boolean can(Character chr, int place, String ability) {
        if (place < 0 || place >= SLOTS.length || chr.getPet(place) == null) {
            return false;
        }
        for (short slot : SLOTS[place]) {
            if (does(chr, slot, ability)) {
                return true;
            }
        }
        return place == 0 && (does(chr, HP_POUCH_SLOT, ability) || does(chr, MP_POUCH_SLOT, ability));
    }

    private static boolean does(Character chr, short slot, String ability) {
        final Item item = chr.getInventory(InventoryType.EQUIPPED).getItem(slot);
        return item != null && ItemInformationProvider.getInstance().getPetAbilities(item.getItemId()).contains(ability) && fits(chr, item.getItemId(), slot);
    }

    /** The same for any of the pets that are out. */
    public static boolean can(Character chr, String ability) {
        for (int i = 0; i < SLOTS.length; i++) {
            if (can(chr, i, ability)) {
                return true;
            }
        }
        return false;
    }

    /** Whether anything with a list is worn: what it adds then depends on which pets are out. */
    public static boolean anyListed(Character chr) {
        final ItemInformationProvider ii = ItemInformationProvider.getInstance();
        for (Item item : chr.getInventory(InventoryType.EQUIPPED).list()) {
            if (placeOf(item.getPosition()) >= 0 && ii.getPetsFor(item.getItemId()) != null) {
                return true;
            }
        }
        return false;
    }
}
