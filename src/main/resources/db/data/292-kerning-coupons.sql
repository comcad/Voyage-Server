-- First stage of the Kerning City party quest: every Ligator drops one coupon, always
UPDATE drop_data SET minimum_quantity = 1, maximum_quantity = 1, chance = 1000000 WHERE dropperid = 9300001 AND itemid = 4001007;
