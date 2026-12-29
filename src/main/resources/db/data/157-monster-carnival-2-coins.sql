-- The 2nd Monster Carnival's monsters (9300315 to 9300324) drop Shiny Maple Coins, which its necklace costs, in place of
-- the first one's Maple Coins.
UPDATE drop_data SET itemid = 4001254 WHERE dropperid BETWEEN 9300315 AND 9300324 AND itemid = 4001129;
