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
package client.inventory;

import provider.Data;
import provider.DataProvider;
import provider.DataProviderFactory;
import provider.DataTool;
import provider.wz.WZFiles;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.TimeUnit;

/**
 * What the server needs of a pet's own file (Item/Pet/<number>.img): its commands, its hunger and whether it lives for
 * ever. One of the customs folder is read again when its file has changed, so a pet published (or taken out) there
 * needs no restart.
 *
 * @author Danny (Leifde)
 */
public class PetDataFactory {
    private static final DataProvider dataRoot = DataProviderFactory.getDataProvider(WZFiles.ITEM);
    private static final Map<Integer, PetData> pets = new ConcurrentHashMap<>();

    /** state: which state of the customs folder's file this was read from; there: whether there is such a pet. */
    private record PetData(String state, boolean there, int hunger, boolean permanent, boolean noRevive, int life, Map<Integer, PetCommand> commands, Evolution evolution) {
    }

    private static PetData getPet(int petId) {
        String state = DataProviderFactory.customState("Item/Pet/" + petId + ".img");
        PetData known = pets.get(petId);
        if (known == null || !known.state.equals(state)) {
            known = read(petId, state);
            pets.put(petId, known);
        }
        return known;
    }

    private static PetData read(int petId, String state) {
        Data data = dataRoot.getData("Pet/" + petId + ".img");
        if (data == null) {
            return new PetData(state, false, 0, false, false, 0, Map.of(), null);
        }
        Map<Integer, PetCommand> commands = new HashMap<>();
        Data interact = data.getChildByPath("interact");
        if (interact != null) {
            for (Data command : interact.getChildren()) {
                try {
                    int skillId = Integer.parseInt(command.getName());
                    commands.put(skillId, new PetCommand(petId, skillId, DataTool.getInt("prob", command, 0), DataTool.getInt("inc", command, 0)));
                } catch (NumberFormatException e) {
                    // not a command
                }
            }
        }
        return new PetData(state, true, DataTool.getInt("info/hungry", data, 1), DataTool.getInt("info/permanent", data, 0) == 1, DataTool.getInt("info/noRevive", data, 0) == 1,
                DataTool.getInt("info/life", data, 90), commands, readEvolution(data));
    }

    /**
     * What a pet turns into (info/evol...): from which level, with which item (0: it hatches by itself when it is called
     * out), and into which pets, each with its share of the chances.
     */
    public record Evolution(int level, int item, int[] into, int[] chances) {
    }

    private static Evolution readEvolution(Data data) {
        if (DataTool.getInt("info/evol", data, 0) != 1) {
            return null;
        }
        List<int[]> into = new ArrayList<>();
        for (int i = 1; i <= DataTool.getInt("info/evolNo", data, 0); i++) {
            int id = DataTool.getInt("info/evol" + i, data, 0), chance = DataTool.getInt("info/evolProb" + i, data, 0);
            if (id > 0 && chance > 0) {
                into.add(new int[]{id, chance});
            }
        }
        return into.isEmpty() ? null : new Evolution(DataTool.getInt("info/evolReqPetLvl", data, 0), DataTool.getInt("info/evolReqItemID", data, 0),
                into.stream().mapToInt(e -> e[0]).toArray(), into.stream().mapToInt(e -> e[1]).toArray());
    }

    /** What the pet turns into, or null when it doesn't. */
    public static Evolution getEvolution(int petId) {
        return getPet(petId).evolution;
    }

    /** One of the pets it turns into, by their chances; -1 when it turns into none that is there. */
    public static int pickEvolution(int petId) {
        Evolution evolution = getEvolution(petId);
        if (evolution == null) {
            return -1;
        }
        int all = 0;
        for (int i = 0; i < evolution.into.length; i++) {
            all += isThere(evolution.into[i]) ? evolution.chances[i] : 0;
        }
        int at = all > 0 ? ThreadLocalRandom.current().nextInt(all) : 0;
        for (int i = 0; i < evolution.into.length; i++) {
            if (isThere(evolution.into[i]) && (at -= evolution.chances[i]) < 0) {
                return evolution.into[i];
            }
        }
        return -1;
    }

    /** Whether the Water of Life brings it back once it is a doll (info/noRevive: it doesn't, as with the Snail). */
    public static boolean canRevive(int petId) {
        PetData pet = getPet(petId);
        return pet.there && !pet.noRevive;
    }

    /** Whether the assets or the customs folder have such a pet now. */
    public static boolean isThere(int petId) {
        return getPet(petId).there;
    }

    public static PetCommand getPetCommand(int petId, int skillId) {
        PetCommand command = getPet(petId).commands.get(skillId);
        return command != null ? command : new PetCommand(petId, skillId, 0, 0);
    }

    /** How much of its fullness it loses at a time; none for a pet that has been taken out of the customs folder. */
    public static int getHunger(int petId) {
        return getPet(petId).hunger;
    }

    /** When one handed out now turns back into a doll: after the days its own data gives it (info/life). */
    public static long expirationFromNow(int petId) {
        PetData pet = getPet(petId);
        return System.currentTimeMillis() + TimeUnit.DAYS.toMillis(pet.life > 0 ? pet.life : 90);   // (one for ever: see Item.setExpiration)
    }

    /** Whether it never turns back into a doll (info/permanent). */
    public static boolean isPermanent(int petId) {
        return getPet(petId).permanent;
    }
}
