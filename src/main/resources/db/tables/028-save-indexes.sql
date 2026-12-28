-- A save finds the rows of its own character or account without going through, and locking, everyone else's:
-- two saves at the same moment used to wait for each other, and could get one of them turned down.
ALTER TABLE inventoryitems ADD INDEX inventoryitems_accountid (accountid);
ALTER TABLE inventorymerchant ADD INDEX inventorymerchant_characterid (characterid);
ALTER TABLE keymap ADD INDEX keymap_characterid (characterid);
ALTER TABLE skillmacros ADD INDEX skillmacros_characterid (characterid);
ALTER TABLE savedlocations ADD INDEX savedlocations_characterid (characterid);
ALTER TABLE trocklocations ADD INDEX trocklocations_characterid (characterid);
ALTER TABLE buddies ADD INDEX buddies_characterid (characterid);
ALTER TABLE queststatus ADD INDEX queststatus_characterid (characterid);
ALTER TABLE questprogress ADD INDEX questprogress_characterid (characterid);
ALTER TABLE medalmaps ADD INDEX medalmaps_characterid (characterid);
ALTER TABLE wishlists ADD INDEX wishlists_charid (charid);
ALTER TABLE cooldowns ADD INDEX cooldowns_charid (charid);
ALTER TABLE playerdiseases ADD INDEX playerdiseases_charid (charid);
