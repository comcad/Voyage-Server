# What scripts can call

<!-- Written by tools/reference-docs.mjs from the code: change it there, not here. -->

How to write scripts is in [Scripts](SCRIPTS.md); this is the list to look things up in. A `"name"` stands for text, `name?` for true or false, `[name]` for a list, anything else for a number (or what the name says: a map, a player). A function with several forms can be called in any of them.

What isn't here can still be reached: `cm.getPlayer()` gives the character (`client.Character`), `cm.getMap()` the map (`server.maps.MapleMap`), and every public function of those can be called on them. `Java.type('server.life.LifeFactory')` gives any class of the server.

## In every script

What `cm`, `qm`, `pi`, `rm` and `ms` can all do: the player, items, quests, maps, the party.

| Function | Gives back |
|---|---|
| `getClient()` | `Client` |
| `getPlayer()` | `Character` |
| `getChar()` | `Character` |
| `getJobId()` | a number |
| `getJob()` | `Job` |
| `getLevel()` | a number |
| `getMap()`<br>`getMap(map)` | `MapleMap` |
| `getHourOfDay()` | a number |
| `getMarketPortalId(mapId)` | a number |
| `warp(mapid)`<br>`warp(map, portal)`<br>`warp(map, "portal")` |  |
| `warpMap(map)` |  |
| `warpParty(id)`<br>`warpParty(id, portalId)`<br>`warpParty(map, "portalName")`<br>`warpParty(id, fromMinId, fromMaxId)`<br>`warpParty(id, portalId, fromMinId, fromMaxId)` |  |
| `getWarpMap(map)` | `MapleMap` |
| `countAllMonstersOnMap(map)` | a number |
| `countMonster()` | a number |
| `resetMapObjects(mapid)` |  |
| `getEventManager("event")` | `EventManager` |
| `getEventInstance()` | `EventInstanceManager` |
| `getInventory(type)`<br>`getInventory(type)` | `Inventory` |
| `hasItem(itemid)`<br>`hasItem(itemid, quantity)` | true or false |
| `haveItem(itemid)`<br>`haveItem(itemid, quantity)` | true or false |
| `getItemQuantity(itemid)` | a number |
| `haveItemWithId(itemid)`<br>`haveItemWithId(itemid, checkEquipped?)` | true or false |
| `canHold(itemid)`<br>`canHold(itemid, quantity)`<br>`canHold(itemid, quantity, removeItemid, removeQuantity)` | true or false |
| `canHoldAll([itemids])`<br>`canHoldAll([itemids], [quantity])` | true or false |
| `canHoldAllAfterRemoving([toAddItemids], [toAddQuantity], [toRemoveItemids], [toRemoveQuantity])` | true or false |
| `getQuestRecord(id)` | `QuestStatus` |
| `getQuestNoRecord(id)` | `QuestStatus` |
| `openNpc(npcid)`<br>`openNpc(npcid, "script")` |  |
| `getQuestStatus(id)` | a number |
| `isQuestCompleted(id)` | true or false |
| `isQuestActive(id)` | true or false |
| `isQuestStarted(id)` | true or false |
| `setQuestProgress(id, "progress")`<br>`setQuestProgress(id, progress)`<br>`setQuestProgress(id, infoNumber, progress)`<br>`setQuestProgress(id, infoNumber, "progress")` |  |
| `getQuestProgress(id)`<br>`getQuestProgress(id, infoNumber)` | text |
| `getQuestProgressInt(id)`<br>`getQuestProgressInt(id, infoNumber)` | a number |
| `resetAllQuestProgress(id)` |  |
| `resetQuestProgress(id, infoNumber)` |  |
| `forceStartQuest(id)`<br>`forceStartQuest(id, npc)` | true or false |
| `forceCompleteQuest(id)`<br>`forceCompleteQuest(id, npc)` | true or false |
| `startQuest(id)`<br>`startQuest(id)`<br>`startQuest(id, npc)`<br>`startQuest(id, npc)` | true or false |
| `completeQuest(id)`<br>`completeQuest(id)`<br>`completeQuest(id, npc)`<br>`completeQuest(id, npc)` | true or false |
| `evolvingPet(questId)` | a number |
| `levelToEvolve(slot)` | a number |
| `evolutionOf(slot)` | a number |
| `evolvePet(slot, afterId)` | `Item` |
| `gainItem(id, quantity)`<br>`gainItem(id, quantity, show?)`<br>`gainItem(id, show?)`<br>`gainItem(id)`<br>`gainItem(id, quantity, randomStats?, showMessage?)`<br>`gainItem(id, quantity, randomStats?, showMessage?, expires)`<br>`gainItem(id, quantity, randomStats?, showMessage?, expires, from)` |  |
| `gainFame(delta)` |  |
| `changeMusic("songName")` |  |
| `playerMessage(type, "message")` |  |
| `message("message")` |  |
| `dropMessage(type, "message")` |  |
| `mapMessage(type, "message")` |  |
| `mapEffect("path")` |  |
| `mapSound("path")` |  |
| `displayAranIntro()` |  |
| `showIntro("path")` |  |
| `showInfo("path")` |  |
| `guildMessage(type, "message")` |  |
| `getGuild()` | `Guild` |
| `getParty()` | `Party` |
| `isLeader()` | true or false |
| `isGuildLeader()` | true or false |
| `isPartyLeader()` | true or false |
| `isEventLeader()` | true or false |
| `givePartyItems(id, quantity, [party])` |  |
| `removeHPQItems()` |  |
| `removePartyItems(id)` |  |
| `giveCharacterExp(amount, chr)` |  |
| `givePartyExp(amount, [party])`<br>`givePartyExp("PQ")`<br>`givePartyExp("PQ", instance?)` |  |
| `removeFromParty(id, [party])` |  |
| `removeAll(id)`<br>`removeAll(id, cl)` |  |
| `getMapId()` | a number |
| `getPlayerCount(mapid)` | a number |
| `showInstruction("msg", width, height)` |  |
| `disableMinimap()` |  |
| `isAllReactorState(reactorId, state)` | true or false |
| `resetMap(mapid)` |  |
| `useItem(id)` |  |
| `cancelItem(id)` |  |
| `teachSkill(skillid, level, masterLevel, expiration)`<br>`teachSkill(skillid, level, masterLevel, expiration, force?)` |  |
| `removeEquipFromSlot(slot)` |  |
| `gainAndEquip(itemid, slot)` |  |
| `spawnNpc(npcId, pos, map)` |  |
| `spawnMonster(id, x, y)` |  |
| `getMonsterLifeFactory(mid)` | `Monster` |
| `spawnGuide()` |  |
| `removeGuide()` |  |
| `displayGuide(num)` |  |
| `goDojoUp()` |  |
| `resetDojoEnergy()` |  |
| `resetPartyDojoEnergy()` |  |
| `enableActions()` |  |
| `showEffect("effect")` |  |
| `dojoEnergy()` |  |
| `talkGuide("message")` |  |
| `guideHint(hint)` |  |
| `updateAreaInfo(area, "info")` |  |
| `containsAreaInfo(area, "info")` | true or false |
| `earnTitle("msg")` |  |
| `showInfoText("msg")` |  |
| `openUI(ui)` |  |
| `lockUI()` |  |
| `unlockUI()` |  |
| `playSound("sound")` |  |
| `environmentChange("env", mode)` |  |
| `numberWithCommas(number)` | text |
| `getPyramid()` | `Pyramid` |
| `createExpedition(type)`<br>`createExpedition(type, silent?, minPlayers, maxPlayers)` | a number |
| `endExpedition(exped)` |  |
| `getExpedition(type)` | `Expedition` |
| `getExpeditionMemberNames(type)` | text |
| `isLeaderExpedition(type)` | true or false |
| `getJailTimeLeft()` | a number |
| `getDriedPets()` | a list |
| `getUnclaimedMarriageGifts()` | a list |
| `startDungeonInstance(dungeonid)` | true or false |
| `canGetFirstJob(jobType)` | true or false |
| `getFirstJobStatRequirement(jobType)` | text |
| `npcTalk(npcid, "message")` |  |
| `getCurrentTime()` | a number |
| `weakenAreaBoss(monsterId, "message")` |  |

## NPCs: `cm`

Scripts of NPCs, in `scripts/npc`. Item scripts have it as `im`.

| Function | Gives back |
|---|---|
| `getNpc()` | a number |
| `getNpcObjectId()` | a number |
| `getScriptName()` | text |
| `isItemScript()` | true or false |
| `resetItemScript()` |  |
| `dispose()` |  |
| `sendNext("text")`<br>`sendNext("text", speaker)` |  |
| `sendPrev("text")`<br>`sendPrev("text", speaker)` |  |
| `sendNextPrev("text")`<br>`sendNextPrev("text", speaker)` |  |
| `sendOk("text")`<br>`sendOk("text", speaker)` |  |
| `sendDefault()` |  |
| `sendYesNo("text")`<br>`sendYesNo("text", speaker)` |  |
| `sendAcceptDecline("text")`<br>`sendAcceptDecline("text", speaker)` |  |
| `sendSimple("text")`<br>`sendSimple("text", speaker)` |  |
| `sendStyle("text", [styles])` |  |
| `sendGetNumber("text", def, min, max)` |  |
| `sendGetText("text")` |  |
| `sendDimensionalMirror("text")` |  |
| `setGetText("text")` |  |
| `getText()` | text |
| `forceStartQuest(id)` | true or false |
| `forceCompleteQuest(id)` | true or false |
| `startQuest(id)`<br>`startQuest(id)` | true or false |
| `completeQuest(id)`<br>`completeQuest(id)` | true or false |
| `getMeso()` | a number |
| `gainMeso(gain)`<br>`gainMeso(gain)` |  |
| `gainExp(gain)` |  |
| `showEffect("effect")` |  |
| `setHair(hair)` |  |
| `setFace(face)` |  |
| `setSkin(color)` |  |
| `itemQuantity(itemid)` | a number |
| `displayGuildRanks()` |  |
| `canSpawnPlayerNpc(mapid)` | true or false |
| `getPlayerNPCByScriptid(scriptId)` | `PlayerNPC` |
| `getParty()` | `Party` |
| `resetMap(mapid)` |  |
| `gainTameness(tameness)` |  |
| `getName()` | text |
| `getGender()` | a number |
| `changeJobById(a)` |  |
| `changeJob(job)` |  |
| `getJobName(id)` | text |
| `getItemEffect(itemId)` | `StatEffect` |
| `resetStats()` |  |
| `openAdminShop()`<br>`openAdminShop(npcId)` |  |
| `openShopNPC(id)` |  |
| `maxMastery()` |  |
| `doGachapon()` |  |
| `upgradeAlliance()` |  |
| `disbandAlliance(c, allianceId)` |  |
| `canBeUsedAllianceName("name")` | true or false |
| `createAlliance("name")` | `Alliance` |
| `getAllianceCapacity()` | a number |
| `hasMerchant()` | true or false |
| `hasMerchantItems()` | true or false |
| `showFredrick()` |  |
| `partyMembersInMap()` | a number |
| `getEvent()` | `Event` |
| `divideTeams()` |  |
| `getMapleCharacter("player")` | `Character` |
| `logLeaf("prize")` |  |
| `startPyramid(mode, solo?)` | text |
| `enterPharaohsTomb(mode)` | true or false |
| `itemExists(itemid)` | true or false |
| `getCosmeticItem(itemid)` | a number |
| `isCosmeticEquipped(itemid)` | true or false |
| `isUsingOldPqNpcStyle()` | true or false |
| `getAvailableMasteryBooks()` | a list |
| `getAvailableSkillBooks()` | a list |
| `getNamesWhoDropsItem(itemId)` | a list |
| `getSkillBookInfo(itemid)` | text |
| `sendCPQFields(cpq1?)` |  |
| `isCPQFieldWaiting(cpq1?, field)` | true or false |
| `getCPQWaitingParty(cpq1?, field)` | text |
| `describeCPQParty(members)` | text |
| `whyNotCPQ(cpq1?)` | text |
| `whyNotCPQField(cpq1?, field)` | text |
| `enterCPQLobby(cpq1?, field)` |  |
| `getChrById(id)` | `Character` |
| `cancelCPQLobby()` |  |
| `startCPQ(challenger, cpq1?)` |  |
| `answerCPQChallenge(accept?)` |  |
| `challengeCPQ(cpq1?, field)` |  |
| `startAriantBattleWhenFull(expedType)` |  |
| `startAriantBattle(expedType, mapid)` | text |
| `sendMarriageWishlist(groom?)` |  |
| `sendMarriageGifts([gifts])` |  |
| `createMarriageWishlist()` | true or false |

## Quests: `qm`

Scripts of quests, in `scripts/quest`. It has everything `cm` has as well.

| Function | Gives back |
|---|---|
| `getQuest()` | a number |
| `isStart()` | true or false |
| `dispose()` |  |
| `forceStartQuest()` | true or false |
| `forceCompleteQuest()` | true or false |
| `startQuest()` |  |
| `completeQuest()` |  |
| `gainExp(gain)` |  |
| `gainMeso(gain)` |  |
| `getMedalName()` | text |

## Portals: `pi`

Scripts of portals, in `scripts/portal`.

| Function | Gives back |
|---|---|
| `getPortal()` | `Portal` |
| `runMapScript()` |  |
| `hasLevel30Character()` | true or false |
| `blockPortal()` |  |
| `unblockPortal()` |  |
| `playPortalSound()` |  |

## Reactors: `rm`

Scripts of reactors, in `scripts/reactor`.

| Function | Gives back |
|---|---|
| `hitReactor()` |  |
| `destroyNpc(npcId)` |  |
| `sprayItems()`<br>`sprayItems(meso?, mesoChance, minMeso, maxMeso)`<br>`sprayItems(meso?, mesoChance, minMeso, maxMeso, minItems)`<br>`sprayItems(posX, posY, meso?, mesoChance, minMeso, maxMeso, minItems)` |  |
| `dropItems()`<br>`dropItems(meso?, mesoChance, minMeso, maxMeso)`<br>`dropItems(meso?, mesoChance, minMeso, maxMeso, minItems)`<br>`dropItems(posX, posY, meso?, mesoChance, minMeso, maxMeso, minItems)`<br>`dropItems(delayed?, posX, posY, meso?, mesoChance, minMeso, maxMeso, minItems)` |  |
| `dropFrom(contents)` |  |
| `dropOwn()` |  |
| `step(inside?)` |  |
| `dropItemFor(itemId, minutes)` |  |
| `spawnMonster(id)`<br>`spawnMonster(id, qty)`<br>`spawnMonster(id, qty, x, y)`<br>`spawnMonster(id, qty, pos)` |  |
| `createMapMonitor(mapId, "portal")` |  |
| `killMonster(id)`<br>`killMonster(id, withDrops?)` |  |
| `getPosition()` | `Point` |
| `spawnNpc(npcId)`<br>`spawnNpc(npcId, pos)` |  |
| `getReactor()` | `Reactor` |
| `spawnFakeMonster(id)` |  |
| `summonBossDelayed(mobId, delayMs, x, y, "bgm", "summonMessage")` |  |
| `dispelAllMonsters(num, team)` |  |

## Maps: `ms`

Scripts of maps, in `scripts/map/onUserEnter` and `scripts/map/onFirstUserEnter`.

| Function | Gives back |
|---|---|
| `displayCygnusIntro()` |  |
| `displayAranIntro()` |  |
| `startExplorerExperience()` |  |
| `goAdventure()` |  |
| `goLith()` |  |
| `explorerQuest(questid, "questName")` |  |
| `touchTheSky()` |  |

## Events: `em`

The event itself, there for every script of `scripts/event`.

| Function | Gives back |
|---|---|
| `cancel()` |  |
| `getLobbyDelay()` | a number |
| `schedule("methodName", delay)`<br>`schedule("methodName", eim, delay)` | `EventScheduledFuture` |
| `scheduleAtTimestamp("methodName", timestamp)` | `EventScheduledFuture` |
| `getWorldServer()` | `World` |
| `getChannelServer()` | `Channel` |
| `getIv()` | `Invocable` |
| `getInstance("name")` | `EventInstanceManager` |
| `getInstances()` | a list |
| `newInstance("name")` | `EventInstanceManager` |
| `newMarriage("name")` | `Marriage` |
| `disposeInstance("name")` |  |
| `setProperty("key", "value")`<br>`setProperty("key", value)` |  |
| `setIntProperty("key", value)` |  |
| `getProperty("key")` | text |
| `getIntProperty("key")` | a number |
| `getName()` | text |
| `startInstance(exped)`<br>`startInstance(lobbyId, exped)`<br>`startInstance(lobbyId, exped, leader)`<br>`startInstance(chr)`<br>`startInstance(lobbyId, leader)`<br>`startInstance(lobbyId, chr, leader, difficulty)`<br>`startInstance(party, map)`<br>`startInstance(lobbyId, party, map)`<br>`startInstance(lobbyId, party, map, leader)`<br>`startInstance(party, map, difficulty)`<br>`startInstance(lobbyId, party, map, difficulty)`<br>`startInstance(lobbyId, party, map, difficulty, leader)`<br>`startInstance(eim, "ldr")`<br>`startInstance(eim, ldr)`<br>`startInstance(lobbyId, eim, "ldr")`<br>`startInstance(lobbyId, eim, "ldr", leader)` | true or false |
| `getEligibleParty(party)` | a list |
| `clearPQ(eim)`<br>`clearPQ(eim, toMap)` |  |
| `getMonster(mid)` | `Monster` |
| `callNextGuild()` |  |
| `endGuildTurn()` |  |
| `canEnterGuildQuest(chr)` | a number |
| `getGuildQuest()` | `EventInstanceManager` |
| `startGuildQuest(chr)` | true or false |
| `getGuildQuestCount(guildId)` | a number |
| `getGuildQuestPlace(guildId)` | a number |
| `registerGuild(chr)` | true or false |
| `cancelGuild(guildId)` | true or false |
| `startQuest(chr, id, npcid)` |  |
| `completeQuest(chr, id, npcid)` |  |
| `getTransportationTime(travelTime)` | a number |

## One run of an event: `eim`

One party (or expedition) doing it.

| Function | Gives back |
|---|---|
| `setName("name")` |  |
| `getEm()` | `EventManager` |
| `getEventPlayersJobs()` | a number |
| `applyEventPlayersItemBuff(itemId)` |  |
| `applyEventPlayersSkillBuff(skillId)`<br>`applyEventPlayersSkillBuff(skillId, skillLv)` |  |
| `giveEventPlayersExp(gain)`<br>`giveEventPlayersExp(gain, mapId)` |  |
| `giveEventPlayersMeso(gain)`<br>`giveEventPlayersMeso(gain, mapId)` |  |
| `invokeScriptFunction("name", args)` | anything |
| `registerPlayer(chr)`<br>`registerPlayer(chr, runEntryScript?)` |  |
| `setRepeatExpShare(share)` |  |
| `giveEventPlayersClearExp(gain)` |  |
| `setPartyQuest(quest)` |  |
| `exitPlayer(chr)` |  |
| `dropMessage(type, "message")` |  |
| `restartEventTimer(time)` |  |
| `startEventTimer(time)` |  |
| `addEventTimer(time)` |  |
| `stopEventTimer()` |  |
| `isTimerStarted()` | true or false |
| `getTimeLeft()` | a number |
| `registerParty(chr)`<br>`registerParty(party, map)` |  |
| `registerExpedition(exped)` |  |
| `unregisterPlayer(chr)` |  |
| `getPlayerCount()` | a number |
| `getPlayerById(id)` | `Character` |
| `getPlayers()` | a list |
| `registerMonster(mob)` |  |
| `movePlayer(chr)` |  |
| `changedMap(chr, mapId)` |  |
| `afterChangedMap(chr, mapId)` |  |
| `changedLeader(ldr)` |  |
| `monsterKilled(mob, hasKiller?)`<br>`monsterKilled(chr, mob)` |  |
| `friendlyKilled(mob, hasKiller?)` |  |
| `friendlyDamaged(mob)` |  |
| `friendlyItemDrop(mob)` |  |
| `playerKilled(chr)` |  |
| `reviveMonster(mob)` |  |
| `revivePlayer(chr)` | true or false |
| `playerDisconnected(chr)` |  |
| `getKillCount(chr)` | a number |
| `dispose()`<br>`dispose(shutdown?)` |  |
| `getMapFactory()` | `MapManager` |
| `schedule("methodName", delay)` |  |
| `hitReactorLater(mapId, "name", state, delay)` |  |
| `getName()` | text |
| `getMapInstance(mapId)` | `MapleMap` |
| `setIntProperty("key", value)` |  |
| `setProperty("key", value)`<br>`setProperty("key", "value")`<br>`setProperty("key", "value", prev?)` |  |
| `setObjectProperty("key", obj)` |  |
| `getProperty("key")` | text |
| `getIntProperty("key")` | a number |
| `getObjectProperty("key")` | anything |
| `leftParty(chr)` |  |
| `disbandParty()` |  |
| `clearPQ()` |  |
| `removePlayer(chr)` |  |
| `isLeader(chr)` | true or false |
| `isEventLeader(chr)` | true or false |
| `getInstanceMap(mapid)` | `MapleMap` |
| `disposeIfPlayerBelow(size, towarp)` | true or false |
| `spawnNpc(npcId, pos, map)` |  |
| `dispatchRaiseQuestMobCount(mobid, mapid)` |  |
| `getMonster(mid)` | `Monster` |
| `setEventClearStageExp([gain])` |  |
| `setEventClearStageMeso([gain])` |  |
| `getClearStageExp(stage)` | a number |
| `getClearStageMeso(stage)` | a number |
| `getClearStageBonus(stage)` | a list |
| `setExclusiveItems([items])` |  |
| `setEventRewards([rwds], [qtys], expGiven)`<br>`setEventRewards([rwds], [qtys])`<br>`setEventRewards(eventLevel, [rwds], [qtys])`<br>`setEventRewards(eventLevel, [rwds], [qtys], expGiven)` |  |
| `giveEventReward(player)`<br>`giveEventReward(player, eventLevel)` | true or false |
| `startEvent()` |  |
| `setEventCleared()` |  |
| `isEventCleared()` | true or false |
| `isEventDisposed()` | true or false |
| `checkEventTeamLacking(leavingEventMap?, minPlayers)` | true or false |
| `isExpeditionTeamLackingNow(leavingEventMap?, minPlayers, quitter)` | true or false |
| `isEventTeamLackingNow(leavingEventMap?, minPlayers, quitter)` | true or false |
| `isEventTeamTogether()` | true or false |
| `warpEventTeam(warpFrom, warpTo)`<br>`warpEventTeam(warpTo)` |  |
| `warpEventTeamToMapSpawnPoint(warpFrom, warpTo, toSp)`<br>`warpEventTeamToMapSpawnPoint(warpTo, toSp)` |  |
| `getLeaderId()` | a number |
| `getLeader()` | `Character` |
| `setLeader(chr)` |  |
| `showWrongEffect()`<br>`showWrongEffect(mapId)` |  |
| `showClearEffect()`<br>`showClearEffect(hasGate?)`<br>`showClearEffect(mapId)`<br>`showClearEffect(hasGate?, mapId)`<br>`showClearEffect(mapId, "mapObj", newState)`<br>`showClearEffect(hasGate?, mapId, "mapObj", newState)` |  |
| `recoverOpenedGate(chr, thisMapId)` |  |
| `giveEventPlayersStageReward(thisStage)` |  |
| `linkToNextStage(thisStage, "eventFamily", thisMapId)` |  |
| `linkPortalToScript(thisStage, "portalName", "scriptName", thisMapId)` |  |
| `gridInsert(chr, newStatus)` |  |
| `gridRemove(chr)` |  |
| `gridCheck(chr)` | a number |
| `gridSize()` | a number |
| `gridClear()` |  |
| `activatedAllReactorsOnMap(mapId, minReactorId, maxReactorId)`<br>`activatedAllReactorsOnMap(map, minReactorId, maxReactorId)` | true or false |
