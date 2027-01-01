package server.quest.requirements;

import client.Character;
import client.MedalChallenge;
import provider.Data;
import provider.DataTool;
import server.quest.Quest;
import server.quest.QuestRequirementType;

/** Rank S in so many party quests. */
public class PartyQuestRankRequirement extends AbstractQuestRequirement {
    private int count;

    public PartyQuestRankRequirement(Quest quest, Data data) {
        super(QuestRequirementType.PARTY_QUEST_S);
        processData(data);
    }

    @Override
    public void processData(Data data) {
        count = DataTool.getInt(data);
    }

    @Override
    public boolean check(Character chr, Integer npcid) {
        return MedalChallenge.countRanks(chr, "S") >= count;
    }
}
