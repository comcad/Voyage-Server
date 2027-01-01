package server.quest.requirements;

import client.Character;
import provider.Data;
import provider.DataTool;
import server.quest.Quest;
import server.quest.QuestRequirementType;

import java.util.HashMap;
import java.util.Map;

/** Certain cards in the Monster Book. */
public class MonsterCardRequirement extends AbstractQuestRequirement {
    private Map<Integer, Integer> cards;

    public MonsterCardRequirement(Quest quest, Data data) {
        super(QuestRequirementType.MONSTER_CARD);
        processData(data);
    }

    @Override
    public void processData(Data data) {
        cards = new HashMap<>();
        for (Data card : data.getChildren()) {
            cards.put(DataTool.getInt("id", card), DataTool.getInt("min", card, 1));
        }
    }

    @Override
    public boolean check(Character chr, Integer npcid) {
        Map<Integer, Integer> book = chr.getMonsterBook().getCards();
        return cards.entrySet().stream().allMatch(card -> book.getOrDefault(card.getKey(), 0) >= card.getValue());
    }
}
