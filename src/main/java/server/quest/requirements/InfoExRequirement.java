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
package server.quest.requirements;

import client.Character;
import provider.Data;
import provider.DataTool;
import server.quest.Quest;
import server.quest.QuestRequirementType;

import java.util.ArrayList;
import java.util.List;

/**
 * @author Tyler (Twdtwd)
 */
public class InfoExRequirement extends AbstractQuestRequirement {
    private final List<String> infoExpected = new ArrayList<>();
    private final List<Integer> conditions = new ArrayList<>();
    private final int questID;


    public InfoExRequirement(Quest quest, Data data) {
        super(QuestRequirementType.INFO_EX);
        questID = quest.getId();
        processData(data);
    }

    @Override
    public void processData(Data data) {
        // Because we have to...
        for (Data infoEx : data.getChildren()) {
            Data value = infoEx.getChildByPath("value");
            infoExpected.add(DataTool.getString(value, ""));
            conditions.add(DataTool.getInt("cond", infoEx, 0));
        }
    }


    @Override
    public boolean check(Character chr, Integer npcid) {
        return true;
    }

    /** cond 0: the same text; 1: at least; 2: at most. */
    public boolean matches(String progress) {
        for (int i = 0; i < infoExpected.size(); i++) {
            String value = infoExpected.get(i);
            boolean ok = switch (conditions.get(i)) {
                case 0 -> progress.equals(value);
                case 1 -> !progress.isEmpty() && number(progress) >= number(value);
                case 2 -> !progress.isEmpty() && number(progress) <= number(value);
                default -> false;
            };
            if (ok) {
                return true;
            }
        }
        return false;
    }

    private static int number(String text) {
        try {
            return Integer.parseInt(text);
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    public List<String> getInfo() {
        return infoExpected;
    }
}
