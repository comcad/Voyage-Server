-- Amorian Challenge. The Indigo Eyes drop a Lip Lock Key every other time.
UPDATE drop_data SET chance = 500000 WHERE dropperid IN (9400515, 9400516) AND itemid = 4031593;
-- Cupid Code Pieces come from the three kinds of monsters of the 4th stage and the couples' room only.
DELETE FROM drop_data WHERE itemid = 4031597 AND dropperid IN (9400523, 9400525, 9400526, 9400527, 9400528, 9400529, 9400532, 9400533, 9400534);
-- The Geist Balrog's other special drop.
INSERT INTO drop_data (dropperid, itemid, minimum_quantity, maximum_quantity, questid, chance) VALUES (9400514, 4031906, 1, 1, 0, 250000);
-- What the boxes of Amos' Vault hold is in their scripts.
DELETE FROM reactordrops WHERE reactorid BETWEEN 6702003 AND 6702012;
