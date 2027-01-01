/*
    This file is part of the HeavenMS MapleStory Server
    Copyleft (L) 2016 - 2019 RonanLana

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
package client.processor.action;

import client.Character;
import client.Client;
import client.inventory.InventoryType;
import client.inventory.Pet;
import client.inventory.PetDataFactory;
import client.inventory.manipulator.InventoryManipulator;
import constants.id.ItemId;
import constants.skills.Beginner;
import constants.skills.Legend;
import constants.skills.Noblesse;
import server.ItemInformationProvider;
import tools.PacketCreator;

import java.awt.*;

/**
 * @author RonanLana - just added locking on OdinMS' SpawnPetHandler method body
 */
public class SpawnPetProcessor {
    public static void processSpawnPet(Client c, byte slot, boolean lead) {
        if (c.tryacquireClient()) {
            try {
                Character chr = c.getPlayer();
                Pet pet = chr.getInventory(InventoryType.CASH).getItem(slot).getPet();
                if (pet == null) {
                    return;
                }

                int petid = pet.getItemId();
                PetDataFactory.Evolution evolution = PetDataFactory.getEvolution(petid);
                if (evolution != null && evolution.item() == 0) {   // an egg: called out, it hatches
                    for (int into : evolution.into()) {
                        if (chr.haveItem(into)) {
                            String egg = petid == ItemId.DRAGON_PET ? "Dragon egg" : petid == ItemId.ROBO_PET ? "Robo egg" : ItemInformationProvider.getInstance().getName(petid);
                            chr.dropMessage(5, "You can't hatch your " + egg + " if you already have a " + ItemInformationProvider.getInstance().getName(into) + ".");
                            c.sendPacket(PacketCreator.enableActions());
                            return;
                        }
                    }
                    int evolveid = PetDataFactory.pickEvolution(petid);
                    int petId = evolveid == -1 ? -1 : Pet.createPet(evolveid);
                    if (petId == -1) {
                        c.sendPacket(PacketCreator.enableActions());
                        return;
                    }
                    long expiration = chr.getInventory(InventoryType.CASH).getItem(slot).getExpiration();
                    InventoryManipulator.removeById(c, InventoryType.CASH, petid, (short) 1, false, false);
                    InventoryManipulator.addById(c, evolveid, (short) 1, null, petId, expiration);

                    c.sendPacket(PacketCreator.enableActions());
                    return;
                }
                if (chr.getPetIndex(pet) != -1) {
                    chr.unequipPet(pet, true);
                } else {
                    if (!canFollowTheLead(chr) && chr.getPet(0) != null) {
                        chr.unequipPet(chr.getPet(0), false);
                    }
                    if (lead) {
                        chr.shiftPetsRight();
                    }
                    Point pos = chr.getPosition();
                    pos.y -= 12;
                    pet.setPos(pos);
                    pet.setFh(chr.getMap().getFootholds().findBelow(pet.getPos()).getId());
                    pet.setStance(0);
                    pet.setSummoned(true);
                    pet.saveToDb();
                    chr.addPet(pet);
                    chr.petsChanged();
                    chr.getMap().broadcastMessage(c.getPlayer(), PacketCreator.showPet(c.getPlayer(), pet, false, false), true);
                    c.sendPacket(PacketCreator.petStatUpdate(c.getPlayer()));
                    c.sendPacket(PacketCreator.enableActions());

                    chr.commitExcludedItems();
                    chr.getClient().getWorldServer().registerPetHunger(chr, chr.getPetIndex(pet));
                }
            } finally {
                c.releaseClient();
            }
        }
    }

    /**
     * Follow the Lead, several pets at once: each class has its own. Knights and Arans who were taught the explorers'
     * one keep it.
     */
    private static boolean canFollowTheLead(Character chr) {
        for (int skillId : new int[]{Beginner.FOLLOW_THE_LEADER, Noblesse.FOLLOW_THE_LEADER, Legend.FOLLOW_THE_LEADER}) {
            if (chr.getSkillLevel(skillId) > 0) {
                return true;
            }
        }
        return false;
    }
}
