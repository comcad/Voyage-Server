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
package scripting.npc;

import client.Character;
import client.MedalChallenge;
import client.*;
import client.inventory.Item;
import client.inventory.ItemFactory;
import client.inventory.Pet;
import config.YamlConfig;
import constants.game.GameConstants;
import constants.id.MapId;
import constants.id.NpcId;
import constants.inventory.ItemConstants;
import constants.string.LanguageConstants;
import net.server.Server;
import net.server.channel.Channel;
import net.server.coordinator.matchchecker.MatchCheckerListenerFactory.MatchCheckerType;
import net.server.guild.Alliance;
import net.server.guild.Guild;
import net.server.guild.GuildPackets;
import net.server.world.Party;
import net.server.world.PartyCharacter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import provider.Data;
import provider.DataProviderFactory;
import provider.wz.WZFiles;
import scripting.AbstractPlayerInteraction;
import server.*;
import server.SkillbookInformationProvider.SkillBookEntry;
import server.events.gm.Event;
import server.expeditions.Expedition;
import server.expeditions.ExpeditionType;
import server.gachapon.Gachapon;
import server.gachapon.Gachapon.GachaponItem;
import server.life.LifeFactory;
import server.life.PlayerNPC;
import server.maps.MapManager;
import server.maps.MapObject;
import server.maps.MapObjectType;
import server.maps.MapleMap;
import server.TimerManager;
import server.partyquest.AriantColiseum;
import server.partyquest.MonsterCarnival;
import server.partyquest.Pyramid;
import server.partyquest.Pyramid.PyramidMode;
import tools.PacketCreator;
import tools.packets.WeddingPackets;

import java.awt.*;
import java.sql.SQLException;
import java.util.List;
import java.util.*;
import java.util.stream.Collectors;

import static java.util.concurrent.TimeUnit.SECONDS;

/**
 * @author Matze
 */
public class NPCConversationManager extends AbstractPlayerInteraction {
    private static final Logger log = LoggerFactory.getLogger(NPCConversationManager.class);

    private final int npc;
    private int npcOid;
    private String scriptName;
    private String getText;
    private boolean itemScript;
    private List<PartyCharacter> otherParty;

    private final Map<Integer, String> npcDefaultTalks = new HashMap<>();

    private String getDefaultTalk(int npcid) {
        String talk = npcDefaultTalks.get(npcid);
        if (talk == null) {
            talk = LifeFactory.getNPCDefaultTalk(npcid);
            npcDefaultTalks.put(npcid, talk);
        }

        return talk;
    }

    public NPCConversationManager(Client c, int npc, String scriptName) {
        this(c, npc, -1, scriptName, false);
    }

    public NPCConversationManager(Client c, int npc, List<PartyCharacter> otherParty, boolean test) {
        super(c);
        this.c = c;
        this.npc = npc;
        this.otherParty = otherParty;
    }

    public NPCConversationManager(Client c, int npc, int oid, String scriptName, boolean itemScript) {
        super(c);
        this.npc = npc;
        this.npcOid = oid;
        this.scriptName = scriptName;
        this.itemScript = itemScript;
    }

    public int getNpc() {
        return npc;
    }

    public int getNpcObjectId() {
        return npcOid;
    }

    public String getScriptName() {
        return scriptName;
    }

    public boolean isItemScript() {
        return itemScript;
    }

    public void resetItemScript() {
        this.itemScript = false;
    }

    public void dispose() {
        NPCScriptManager.getInstance().dispose(this);
        getClient().sendPacket(PacketCreator.enableActions());
    }

    public void sendNext(String text) {
        getClient().sendPacket(PacketCreator.getNPCTalk(npc, (byte) 0, text, "00 01", (byte) 0));
    }

    public void sendPrev(String text) {
        getClient().sendPacket(PacketCreator.getNPCTalk(npc, (byte) 0, text, "01 00", (byte) 0));
    }

    public void sendNextPrev(String text) {
        getClient().sendPacket(PacketCreator.getNPCTalk(npc, (byte) 0, text, "01 01", (byte) 0));
    }

    public void sendOk(String text) {
        getClient().sendPacket(PacketCreator.getNPCTalk(npc, (byte) 0, text, "00 00", (byte) 0));
    }

    public void sendDefault() {
        sendOk(getDefaultTalk(npc));
    }

    public void sendYesNo(String text) {
        getClient().sendPacket(PacketCreator.getNPCTalk(npc, (byte) 1, text, "", (byte) 0));
    }

    public void sendAcceptDecline(String text) {
        getClient().sendPacket(PacketCreator.getNPCTalk(npc, (byte) 0x0C, text, "", (byte) 0));
    }

    public void sendSimple(String text) {
        getClient().sendPacket(PacketCreator.getNPCTalk(npc, (byte) 4, text, "", (byte) 0));
    }

    public void sendNext(String text, byte speaker) {
        getClient().sendPacket(PacketCreator.getNPCTalk(npc, (byte) 0, text, "00 01", speaker));
    }

    public void sendPrev(String text, byte speaker) {
        getClient().sendPacket(PacketCreator.getNPCTalk(npc, (byte) 0, text, "01 00", speaker));
    }

    public void sendNextPrev(String text, byte speaker) {
        getClient().sendPacket(PacketCreator.getNPCTalk(npc, (byte) 0, text, "01 01", speaker));
    }

    public void sendOk(String text, byte speaker) {
        getClient().sendPacket(PacketCreator.getNPCTalk(npc, (byte) 0, text, "00 00", speaker));
    }

    public void sendYesNo(String text, byte speaker) {
        getClient().sendPacket(PacketCreator.getNPCTalk(npc, (byte) 1, text, "", speaker));
    }

    public void sendAcceptDecline(String text, byte speaker) {
        getClient().sendPacket(PacketCreator.getNPCTalk(npc, (byte) 0x0C, text, "", speaker));
    }

    public void sendSimple(String text, byte speaker) {
        getClient().sendPacket(PacketCreator.getNPCTalk(npc, (byte) 4, text, "", speaker));
    }

    public void sendStyle(String text, int[] styles) {
        if (styles.length > 0) {
            getClient().sendPacket(PacketCreator.getNPCTalkStyle(npc, text, styles));
        } else {    // thanks Conrad for noticing empty styles crashing players
            sendOk("Sorry, there are no options of cosmetics available for you here at the moment.");
            dispose();
        }
    }

    public void sendGetNumber(String text, int def, int min, int max) {
        getClient().sendPacket(PacketCreator.getNPCTalkNum(npc, text, def, min, max));
    }

    public void sendGetText(String text) {
        getClient().sendPacket(PacketCreator.getNPCTalkText(npc, text, ""));
    }

    /*
     * 0 = ariant colliseum
     * 1 = Dojo
     * 2 = Carnival 1
     * 3 = Carnival 2
     * 4 = Ghost Ship PQ?
     * 5 = Pyramid PQ
     * 6 = Kerning Subway
     */
    public void sendDimensionalMirror(String text) {
        getClient().sendPacket(PacketCreator.getDimensionalMirror(text));
    }

    public void setGetText(String text) {
        this.getText = text;
    }

    public String getText() {
        return this.getText;
    }

    @Override
    public boolean forceStartQuest(int id) {
        return forceStartQuest(id, npc);
    }

    @Override
    public boolean forceCompleteQuest(int id) {
        return forceCompleteQuest(id, npc);
    }

    @Override
    public boolean startQuest(short id) {
        return startQuest((int) id);
    }

    @Override
    public boolean completeQuest(short id) {
        return completeQuest((int) id);
    }

    @Override
    public boolean startQuest(int id) {
        return startQuest(id, npc);
    }

    @Override
    public boolean completeQuest(int id) {
        return completeQuest(id, npc);
    }

    public int getMeso() {
        return getPlayer().getMeso();
    }

    public void gainMeso(int gain) {
        getPlayer().gainMeso(gain);
    }

    public void gainMeso(Double gain) {
        getPlayer().gainMeso(gain.intValue());
    }

    public void gainExp(int gain) {
        getPlayer().gainExp(gain, true, true);
    }

    @Override
    public void showEffect(String effect) {
        getPlayer().getMap().broadcastMessage(PacketCreator.environmentChange(effect, 3));
    }

    public void setHair(int hair) {
        MedalChallenge.hairChanged(getPlayer(), getPlayer().getHair(), hair);
        getPlayer().setHair(hair);
        getPlayer().updateSingleStat(Stat.HAIR, hair);
        getPlayer().equipChanged();
    }

    public void setFace(int face) {
        getPlayer().setFace(face);
        getPlayer().updateSingleStat(Stat.FACE, face);
        getPlayer().equipChanged();
    }

    public void setSkin(int color) {
        getPlayer().setSkinColor(SkinColor.getById(color));
        getPlayer().updateSingleStat(Stat.SKIN, color);
        getPlayer().equipChanged();
    }

    public int itemQuantity(int itemid) {
        return getPlayer().getInventory(ItemConstants.getInventoryType(itemid)).countById(itemid);
    }

    public void displayGuildRanks() {
        Guild.displayGuildRanks(getClient(), npc);
    }

    public boolean canSpawnPlayerNpc(int mapid) {
        Character chr = getPlayer();
        return !YamlConfig.config.server.PLAYERNPC_AUTODEPLOY && chr.getLevel() >= chr.getMaxClassLevel() && !chr.isGM() && PlayerNPC.canSpawnPlayerNpc(chr.getName(), mapid);
    }

    public PlayerNPC getPlayerNPCByScriptid(int scriptId) {
        for (MapObject pnpcObj : getPlayer().getMap().getMapObjectsInRange(new Point(0, 0), Double.POSITIVE_INFINITY, Arrays.asList(MapObjectType.PLAYER_NPC))) {
            PlayerNPC pn = (PlayerNPC) pnpcObj;

            if (pn.getScriptId() == scriptId) {
                return pn;
            }
        }

        return null;
    }

    @Override
    public Party getParty() {
        return getPlayer().getParty();
    }

    @Override
    public void resetMap(int mapid) {
        getClient().getChannelServer().getMapFactory().getMap(mapid).resetReactors();
    }

    public void gainTameness(int tameness) {
        for (Pet pet : getPlayer().getPets()) {
            if (pet != null) {
                pet.gainTamenessFullness(getPlayer(), tameness, 0, 0);
            }
        }
    }

    public String getName() {
        return getPlayer().getName();
    }

    public int getGender() {
        return getPlayer().getGender();
    }

    public void changeJobById(int a) {
        getPlayer().changeJob(Job.getById(a));
    }

    public void changeJob(Job job) {
        getPlayer().changeJob(job);
    }

    public String getJobName(int id) {
        return GameConstants.getJobName(id);
    }

    public StatEffect getItemEffect(int itemId) {
        return ItemInformationProvider.getInstance().getItemEffect(itemId);
    }

    public void resetStats() {
        getPlayer().resetStats();
    }

    /** Opens the shop the customs folder gives this NPC (with none, it says it isn't doing business). */
    public void openAdminShop() {
        AdminShop.open(c, getNpc());
    }

    /** Opens the shop the customs folder gives NPC `npcId`. */
    public void openAdminShop(int npcId) {
        AdminShop.open(c, npcId);
    }

    public void openShopNPC(int id) {
        Shop shop = ShopFactory.getInstance().getShop(id);

        if (shop != null) {
            shop.sendShop(c);
        } else {    // check for missing shopids thanks to resinate
            log.warn("Shop ID: {} is missing from database.", id);
            ShopFactory.getInstance().getShop(11000).sendShop(c);
        }
    }

    public void maxMastery() {
        for (Data skill_ : DataProviderFactory.getDataProvider(WZFiles.STRING).getData("Skill.img").getChildren()) {
            try {
                Skill skill = SkillFactory.getSkill(Integer.parseInt(skill_.getName()));
                getPlayer().changeSkillLevel(skill, (byte) 0, skill.getMaxLevel(), -1);
            } catch (NumberFormatException nfe) {
                nfe.printStackTrace();
                break;
            } catch (NullPointerException npe) {
                npe.printStackTrace();
                continue;
            }
        }
    }

    public void doGachapon() {
        GachaponItem item = Gachapon.getInstance().process(npc);
        Item itemGained = gainItem(item.getId(), (short) (item.getId() / 10000 == 200 ? 100 : 1), true, true); // For normal potions, make it give 100.

        sendNext("You have obtained a #b#t" + item.getId() + "##k.");

        int[] maps = {MapId.HENESYS, MapId.ELLINIA, MapId.PERION, MapId.KERNING_CITY, MapId.SLEEPYWOOD, MapId.MUSHROOM_SHRINE,
                MapId.SHOWA_SPA_M, MapId.SHOWA_SPA_F, MapId.NEW_LEAF_CITY, MapId.NAUTILUS_HARBOR};
        final int mapId = maps[(getNpc() != NpcId.GACHAPON_NAUTILUS && getNpc() != NpcId.GACHAPON_NLC) ?
                (getNpc() - NpcId.GACHAPON_HENESYS) : getNpc() == NpcId.GACHAPON_NLC ? 8 : 9];
        String map = c.getChannelServer().getMapFactory().getMap(mapId).getMapName();

        Gachapon.log(getPlayer(), item.getId(), map);

        if (item.getTier() > 0) { //Uncommon and Rare
            Server.getInstance().broadcastMessage(c.getWorld(), PacketCreator.gachaponMessage(itemGained, map, getPlayer()));
        }
    }

    public void upgradeAlliance() {
        Alliance alliance = Server.getInstance().getAlliance(c.getPlayer().getGuild().getAllianceId());
        alliance.increaseCapacity(1);

        Server.getInstance().allianceMessage(alliance.getId(), GuildPackets.getGuildAlliances(alliance, c.getWorld()), -1, -1);
        Server.getInstance().allianceMessage(alliance.getId(), GuildPackets.allianceNotice(alliance.getId(), alliance.getNotice()), -1, -1);

        c.sendPacket(GuildPackets.updateAllianceInfo(alliance, c.getWorld()));  // thanks Vcoc for finding an alliance update to leader issue
    }

    public void disbandAlliance(Client c, int allianceId) {
        Alliance.disbandAlliance(allianceId);
    }

    public boolean canBeUsedAllianceName(String name) {
        return Alliance.canBeUsedAllianceName(name);
    }

    public Alliance createAlliance(String name) {
        return Alliance.createAlliance(getParty(), name);
    }

    public int getAllianceCapacity() {
        return Server.getInstance().getAlliance(getPlayer().getGuild().getAllianceId()).getCapacity();
    }

    public boolean hasMerchant() {
        return getPlayer().hasMerchant();
    }

    public boolean hasMerchantItems() {
        try {
            if (!ItemFactory.MERCHANT.loadItems(getPlayer().getId(), false).isEmpty()) {
                return true;
            }
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
        return getPlayer().getMerchantMeso() != 0;
    }

    public void showFredrick() {
        c.sendPacket(PacketCreator.getFredrick(getPlayer()));
    }

    public int partyMembersInMap() {
        int inMap = 0;
        for (Character char2 : getPlayer().getMap().getCharacters()) {
            if (char2.getParty() == getPlayer().getParty()) {
                inMap++;
            }
        }
        return inMap;
    }

    public Event getEvent() {
        return c.getChannelServer().getEvent();
    }

    public void divideTeams() {
        if (getEvent() != null) {
            getPlayer().setTeam(getEvent().getLimit() % 2); //muhaha :D
        }
    }

    public Character getMapleCharacter(String player) {
        Character target = Server.getInstance().getWorld(c.getWorld()).getChannel(c.getChannel()).getPlayerStorage().getCharacterByName(player);
        return target;
    }

    public void logLeaf(String prize) {
        MapleLeafLogger.log(getPlayer(), true, prize);
    }

    /** Into Nett's Pyramid, alone or with the whole party: null, or what is in the way. */
    public String startPyramid(int mode, boolean solo) {
        PyramidMode pyramidMode = PyramidMode.values()[mode];
        Party party = getParty();
        if (solo) {
            PartyCharacter self = new PartyCharacter(getPlayer());
            party = new Party(-1, self);
            party.addMember(self);
        }
        List<Character> team = solo ? List.of(getPlayer()) : getPlayer().getPartyMembersOnSameMap();
        if (!solo && (party == null || !isLeader())) {
            return "leader";
        }
        if (!solo && (team.size() < 2 || team.size() > 4 || team.size() < party.getMembers().size())) {
            return "party";
        }
        for (Character chr : team) {
            if (chr.getLevel() < pyramidMode.minLevel || chr.getLevel() > pyramidMode.maxLevel) {
                return "level";
            }
        }
        return Pyramid.start(getPlayer(), party, pyramidMode, solo) ? null : "full";
    }

    public boolean enterPharaohsTomb(int mode) {
        return Pyramid.enterTomb(getPlayer(), mode);
    }

    public boolean itemExists(int itemid) {
        return ItemInformationProvider.getInstance().getName(itemid) != null;
    }

    public int getCosmeticItem(int itemid) {
        if (itemExists(itemid)) {
            return itemid;
        }
        int own = BeautyParlour.eyesOf(getPlayer(), itemid);
        if (own != 0) {
            return own;
        }

        int baseid;
        if (itemid < 30000) {
            baseid = (itemid / 1000) * 1000 + (itemid % 100);
        } else {
            baseid = (itemid / 10) * 10;
        }

        return itemid != baseid && itemExists(baseid) ? baseid : -1;
    }

    private int getEquippedCosmeticid(int itemid) {
        if (itemid < 30000) {
            return getPlayer().getFace();
        } else {
            return getPlayer().getHair();
        }
    }

    public boolean isCosmeticEquipped(int itemid) {
        return getEquippedCosmeticid(itemid) == itemid;
    }

    public boolean isUsingOldPqNpcStyle() {
        return YamlConfig.config.server.USE_OLD_GMS_STYLED_PQ_NPCS && this.getPlayer().getParty() != null;
    }

    public Object[] getAvailableMasteryBooks() {
        return ItemInformationProvider.getInstance().usableMasteryBooks(this.getPlayer()).toArray();
    }

    public Object[] getAvailableSkillBooks() {
        List<Integer> ret = ItemInformationProvider.getInstance().usableSkillBooks(this.getPlayer());
        ret.addAll(SkillbookInformationProvider.getTeachableSkills(this.getPlayer()));

        return ret.toArray();
    }

    public Object[] getNamesWhoDropsItem(Integer itemId) {
        return ItemInformationProvider.getInstance().getWhoDrops(itemId).toArray();
    }

    public String getSkillBookInfo(int itemid) {
        SkillBookEntry sbe = SkillbookInformationProvider.getSkillbookAvailability(itemid);
        switch (sbe) {
            case UNAVAILABLE:
                return "";

            case REACTOR:
                return "    Obtainable through #rexploring#k (loot boxes).";

            case SCRIPT:
                return "    Obtainable through #rexploring#k (field interaction).";

            case QUEST_BOOK:
                return "    Obtainable through #rquestline#k (collecting book).";

            case QUEST_REWARD:
                return "    Obtainable through #rquestline#k (quest reward).";

            default:
                return "    Obtainable through #rquestline#k.";
        }
    }

    // (CPQ + WED wishlist) by -- Drago (Dragohe4rt)
    private static final int CPQ_LOBBY_SECONDS = 180, CPQ_COUNTDOWN_SECONDS = 10, CPQ_LEVEL_DIFFERENCE = 10;
    /** What a party reads while it waits in a field, and after how many seconds. */
    private static final Map<Integer, String> CPQ_LOBBY_NOTES = Map.of(
            3, "You will receive invitations from other parties for the next 3 minutes.",
            15, "The team that earns more Carnival Points (CP) in 10 minutes by defeating monsters will win the match.",
            30, "You may select \"Summon Monsters\", \"Skill\", or \"Protector\" as your tactic during the Monster Carnival. Use Tab and F1~F12 for quicker access!",
            45, "When in the Monster Carnival, you will not lose EXP upon death.");

    private MapleMap getCPQLobby(boolean cpq1, int field) {
        return c.getChannelServer().getMapFactory().getMap(cpq1 ? 980000100 + field * 100 : 980031000 + field * 1000);
    }

    private static int getCPQMinSize(boolean cpq1, int field) {
        if (YamlConfig.config.server.USE_ENABLE_SOLO_EXPEDITIONS) {
            return 1;
        }
        return field < (cpq1 ? 4 : 2) ? 2 : 3;
    }

    private static int getCPQMaxSize(boolean cpq1, int field) {
        return cpq1 || field < 2 ? 4 : 6;
    }

    /** The fields to pick from: the free ones, and those where a party waits for another. */
    public void sendCPQFields(boolean cpq1) {
        StringBuilder fields = new StringBuilder();
        for (int i = 0; i < (cpq1 ? 6 : 3); i++) {
            Character leader = getCPQWaitingLeader(cpq1, i);
            String about;
            if (leader != null) {
                about = leader.getName() + "/" + leader.getParty().getMembers().size() + "users/Avg. Level " + getAverageLevel(leader.getParty());
            } else if (!isCPQFieldTaken(cpq1, i)) {
                about = getCPQMinSize(cpq1, i) + "~" + getCPQMaxSize(cpq1, i) + " ppl";
            } else {
                continue;
            }
            fields.append("#L").append(i).append("# Carnival Field ").append(i + 1).append("(").append(about).append(")#l\r\n");
        }
        String title = LanguageConstants.getMessage(getPlayer(), LanguageConstants.CPQPickRoom);
        if (fields.isEmpty()) {
            title = "Every Carnival Field is currently full. Try again later.\r\n";
        }
        if (cpq1) {
            fields.append("#L6# How to play#l");
        } else if (fields.isEmpty()) {
            sendOk(title);
            return;
        }
        sendSimple(title + "#b" + fields);
    }

    private static int getAverageLevel(Party party) {
        return party.getMembers().stream().mapToInt(PartyCharacter::getLevel).sum() / party.getMembers().size();
    }

    private boolean isCPQFieldTaken(boolean cpq1, int field) {
        MapleMap lobby = getCPQLobby(cpq1, field);
        MapleMap revival = c.getChannelServer().getMapFactory().getMap(lobby.getId() + (cpq1 ? 2 : 200));
        return !c.getChannelServer().canInitMonsterCarnival(cpq1, field) || !lobby.getAllPlayers().isEmpty() || !revival.getAllPlayers().isEmpty();
    }

    /** The leader of the party that waits in this field for another one, or null. */
    private Character getCPQWaitingLeader(boolean cpq1, int field) {
        if (!c.getChannelServer().canInitMonsterCarnival(cpq1, field)) {
            return null;
        }
        for (Character chr : getCPQLobby(cpq1, field).getAllPlayers()) {
            if (chr.getParty() != null && chr.getParty().getLeaderId() == chr.getId()) {
                return chr;
            }
        }
        return null;
    }

    public boolean isCPQFieldWaiting(boolean cpq1, int field) {
        return getCPQWaitingLeader(cpq1, field) != null;
    }

    public String getCPQWaitingParty(boolean cpq1, int field) {
        Character leader = getCPQWaitingLeader(cpq1, field);
        return leader == null ? "" : describeCPQParty(leader.getParty().getMembers());
    }

    public String describeCPQParty(Collection<PartyCharacter> members) {
        return members.stream()
                .map(member -> member.getName() + " / Level " + member.getLevel() + " / " + GameConstants.getJobName(member.getJobId()))
                .collect(Collectors.joining("\r\n", "#b", "#k"));
    }

    /** Whether this player's party can take part at all, wherever: null, or why not. */
    public String whyNotCPQ(boolean cpq1) {
        int min = cpq1 ? 30 : 51, max = cpq1 ? 50 : 70;
        for (PartyCharacter member : getPlayer().getParty().getMembers()) {
            if (member.getLevel() < min || member.getLevel() > max) {
                return "One of the members in your party may not be Level " + min + "~" + max + ". Please alter your party to meet the requirements.";
            }
            if (member.getPlayer() == null || member.getPlayer().getMap() != getMap()) {
                return "Some of the members in your party are not here.";
            }
        }
        return null;
    }

    /** Whether this party may open a field, or challenge the party that waits there: null, or why not. */
    public String whyNotCPQField(boolean cpq1, int field) {
        if (field < 0 || field >= (cpq1 ? 6 : 3)) {
            return LanguageConstants.getMessage(getPlayer(), LanguageConstants.CPQFindError);
        }
        Party party = getPlayer().getParty();
        int size = party.getMembers().size(), min = getCPQMinSize(cpq1, field), max = getCPQMaxSize(cpq1, field);
        Character leader = getCPQWaitingLeader(cpq1, field);
        if (leader != null) {
            if (leader.getParty().getMembers().size() != size) {
                return "The two parties participating in Monster Carnival must have an equal number of party members.";
            }
            if (cpq1 && Math.abs(getAverageLevel(leader.getParty()) - getAverageLevel(party)) > CPQ_LEVEL_DIFFERENCE) {
                return "Any party with an average level that exceeds 10 can't participate in the Monster Carnival. It wouldn't be fair.";
            }
            if (leader.isChallenged()) {
                return LanguageConstants.getMessage(getPlayer(), LanguageConstants.CPQChallengeRoomAnswer);
            }
        } else if (isCPQFieldTaken(cpq1, field)) {
            return "Someone else has already created the Carnival Field. Please come back in a bit.";
        } else if (size < min || size > max) {
            return "Carnival Field " + (field + 1) + " can only be opened to a party of " + min + "~" + max + ". Please organize your party to meet this requirement.";
        }
        return null;
    }

    public void enterCPQLobby(boolean cpq1, int field) {
        String no = whyNotCPQ(cpq1) != null ? whyNotCPQ(cpq1) : whyNotCPQField(cpq1, field);
        if (no != null) {
            sendOk(no);
            return;
        }
        if (isCPQFieldTaken(cpq1, field)) {     // since they were asked
            sendOk("The person in charge of this Carnival Field has changed. Please try again.");
            return;
        }

        MapleMap lobby = getCPQLobby(cpq1, field), exit = getMap();
        for (PartyCharacter member : getPlayer().getParty().getPartyMembers()) {
            Character chr = member.getPlayer();
            if (chr == null) {
                continue;
            }
            chr.setChallenged(false);
            chr.changeMap(lobby, lobby.getPortal(0));
            chr.clearCpqTimer();
            chr.setCpqTimer(TimerManager.getInstance().schedule(() -> {
                if (chr.getMap() == lobby) {
                    chr.changeMap(exit, exit.getPortal(0));
                }
            }, SECONDS.toMillis(CPQ_LOBBY_SECONDS)));
        }
        showCPQClock(lobby, CPQ_LOBBY_SECONDS);
        int leaderId = getPlayer().getId();
        CPQ_LOBBY_NOTES.forEach((seconds, note) -> TimerManager.getInstance().schedule(() -> {
            if (lobby.getCharacterById(leaderId) != null) {
                lobby.broadcastMessage(PacketCreator.serverNotice(6, note));
            }
        }, SECONDS.toMillis(seconds)));
    }

    /** (A little later: whoever has just come in still loads the map.) */
    private static void showCPQClock(MapleMap lobby, int seconds) {
        TimerManager.getInstance().schedule(() -> lobby.broadcastMessage(PacketCreator.getClock(seconds)), 1500);
    }

    public Character getChrById(int id) {
        return c.getChannelServer().getPlayerStorage().getCharacterById(id);
    }

    public void cancelCPQLobby() {
        getPlayer().clearCpqTimer();
        if (getPlayer().getParty() != null) {
            for (PartyCharacter member : getPlayer().getParty().getPartyMembers()) {
                if (member.getPlayer() != null) {
                    member.getPlayer().clearCpqTimer();
                }
            }
        }
    }

    private static void leaveCPQLobby(MapleMap lobby, boolean cpq1) {
        MapleMap out = lobby.getChannelServer().getMapFactory().getMap(cpq1 ? 980000000 : 980030000);
        for (Character chr : lobby.getAllPlayers()) {
            chr.clearCpqTimer();
            chr.changeMap(out, out.getPortal(0));
            chr.dropMessage(5, LanguageConstants.getMessage(chr, LanguageConstants.CPQError));
        }
    }

    /** Everyone of the party is in the lobby, has the right level, and there are as many as the field takes. */
    private static boolean isCPQReady(MapleMap lobby, Party party, boolean cpq1, int field) {
        if (party == null) {
            return false;
        }
        int size = party.getMembers().size();
        if (size < getCPQMinSize(cpq1, field) || size > getCPQMaxSize(cpq1, field)) {
            return false;
        }
        for (PartyCharacter member : party.getMembers()) {
            int level = member.getLevel();
            if (level < (cpq1 ? 30 : 51) || level > (cpq1 ? 50 : 70) || lobby.getCharacterById(member.getId()) == null) {
                return false;
            }
        }
        return true;
    }

    /** This player's party, waiting in its lobby, has taken up a challenge: the challengers come in, and the match starts. */
    public void startCPQ(Character challenger, boolean cpq1) {
        Character host = getPlayer();
        MapleMap lobby = getMap();
        int field = cpq1 ? (lobby.getId() - 980000100) / 100 : (lobby.getId() - 980031000) / 1000;
        Party red = host.getParty(), blue = challenger == null ? null : challenger.getParty();
        if (field < 0 || field >= (cpq1 ? 6 : 3) || lobby != getCPQLobby(cpq1, field) || red == null || blue == null) {
            return;     // (they, or the challengers, have left meanwhile)
        }

        cancelCPQLobby();
        for (PartyCharacter member : blue.getPartyMembers()) {
            if (member.getPlayer() != null) {
                member.getPlayer().changeMap(lobby, lobby.getPortal(0));
            }
        }
        showCPQClock(lobby, CPQ_COUNTDOWN_SECONDS);
        lobby.broadcastMessage(PacketCreator.serverNotice(6, "The Monster Carnival will begin in 10 seconds!"));
        TimerManager.getInstance().schedule(() -> {
            if (host.getParty() == red && challenger.getParty() == blue && red.getMembers().size() == blue.getMembers().size()
                    && isCPQReady(lobby, red, cpq1, field) && isCPQReady(lobby, blue, cpq1, field)) {
                new MonsterCarnival(red, blue, lobby.getId() + (cpq1 ? 1 : 100), cpq1, field);
            } else {
                leaveCPQLobby(lobby, cpq1);
            }
        }, SECONDS.toMillis(CPQ_COUNTDOWN_SECONDS + 1));
    }

    private boolean sendCPQChallenge(String cpqType, int leaderid) {
        Set<Integer> cpqLeaders = new HashSet<>();
        cpqLeaders.add(leaderid);
        cpqLeaders.add(getPlayer().getId());

        return c.getWorldServer().getMatchCheckerCoordinator().createMatchConfirmation(MatchCheckerType.CPQ_CHALLENGE, c.getWorld(), getPlayer().getId(), cpqLeaders, cpqType);
    }

    public void answerCPQChallenge(boolean accept) {
        c.getWorldServer().getMatchCheckerCoordinator().answerMatchConfirmation(getPlayer().getId(), accept);
    }

    /** Asks the party that waits in this field for a match. */
    public void challengeCPQ(boolean cpq1, int field) {
        String no = whyNotCPQ(cpq1) != null ? whyNotCPQ(cpq1) : whyNotCPQField(cpq1, field);
        Character leader = getCPQWaitingLeader(cpq1, field);
        if (no != null) {
            sendOk(no);
        } else if (leader == null) {
            sendOk(LanguageConstants.getMessage(getPlayer(), LanguageConstants.CPQFindError));
        } else if (!sendCPQChallenge(cpq1 ? "cpq1" : "cpq2", leader.getId())) {
            sendOk(LanguageConstants.getMessage(getPlayer(), LanguageConstants.CPQChallengeRoomAnswer));
        }
    }

    /** A full waiting room goes into its arena by itself. */
    public void startAriantBattleWhenFull(ExpeditionType expedType) {
        Expedition exped = getExpedition(expedType);
        MapleMap room = getMap();
        if (exped.getActiveMembers().size() >= exped.getMaxSize()) {
            TimerManager.getInstance().schedule(() -> {
                if (exped.isRegistering() && exped.getActiveMembers().size() >= exped.getMaxSize()) {
                    startAriantBattle(exped, room);
                }
            }, SECONDS.toMillis(15));
        }
    }

    private static synchronized boolean setupAriantBattle(Expedition exped, MapleMap room) {
        MapleMap arenaMap = room.getChannelServer().getMapFactory().getMap(room.getId() + 1);
        if (!arenaMap.getAllPlayers().isEmpty()) {
            return false;
        }

        new AriantColiseum(arenaMap, exped);
        return true;
    }

    public String startAriantBattle(ExpeditionType expedType, int mapid) {
        if (!GameConstants.isAriantColiseumLobby(mapid)) {
            return "You cannot start an Ariant tournament from outside the Battle Arena Entrance.";
        }

        Expedition exped = this.getMap().getChannelServer().getExpedition(expedType);
        if (exped == null) {
            return "Please register on an expedition before attempting to start an Ariant tournament.";
        }

        return startAriantBattle(exped, getMap());
    }

    private static String startAriantBattle(Expedition exped, MapleMap leaderMap) {
        ExpeditionType expedType = exped.getType();
        List<Character> players = exped.getActiveMembers();

        int playersSize = players.size();
        if (!(playersSize >= exped.getMinSize() && playersSize <= exped.getMaxSize())) {
            return "Make sure there are between #r" + exped.getMinSize() + " ~ " + exped.getMaxSize() + " players#k in this room to start the battle.";
        }

        for (Character mc : players) {
            if (mc.getMap() != leaderMap) {
                return "All competing players should be on this area to start the battle.";
            }

            if (mc.getParty() != null) {
                return "All competing players must not be on a party to start the battle.";
            }

            int level = mc.getLevel();
            if (!(level >= expedType.getMinLevel() && level <= expedType.getMaxLevel())) {
                return "There are competing players outside of the acceptable level range in this room. All players must be on #blevel between 21~30#k to start the battle.";
            }
        }

        if (setupAriantBattle(exped, leaderMap)) {
            return "";
        } else {
            return "Other players are already competing on the Ariant tournament in this room. Please wait a while until the arena becomes available again.";
        }
    }

    public void sendMarriageWishlist(boolean groom) {
        Character player = this.getPlayer();
        Marriage marriage = player.getMarriageInstance();
        if (marriage != null) {
            int cid = marriage.getIntProperty(groom ? "groomId" : "brideId");
            Character chr = marriage.getPlayerById(cid);
            if (chr != null) {
                if (chr.getId() == player.getId()) {
                    player.sendPacket(WeddingPackets.onWeddingGiftResult((byte) 0xA, marriage.getWishlistItems(groom), marriage.getGiftItems(player.getClient(), groom)));
                } else {
                    marriage.setIntProperty("wishlistSelection", groom ? 0 : 1);
                    player.sendPacket(WeddingPackets.onWeddingGiftResult((byte) 0x09, marriage.getWishlistItems(groom), marriage.getGiftItems(player.getClient(), groom)));
                }
            }
        }
    }

    public void sendMarriageGifts(List<Item> gifts) {
        this.getPlayer().sendPacket(WeddingPackets.onWeddingGiftResult((byte) 0xA, Collections.singletonList(""), gifts));
    }

    public boolean createMarriageWishlist() {
        Marriage marriage = this.getPlayer().getMarriageInstance();
        if (marriage != null) {
            Boolean groom = marriage.isMarriageGroom(this.getPlayer());
            if (groom != null) {
                String wlKey;
                if (groom) {
                    wlKey = "groomWishlist";
                } else {
                    wlKey = "brideWishlist";
                }

                if (marriage.getProperty(wlKey).contentEquals("")) {
                    getClient().sendPacket(WeddingPackets.sendWishList());
                    return true;
                }
            }
        }

        return false;
    }
}