-- [Storybook] Black Book is what the Bishop's quest Black Book begins with; it dropped only for a Warrior's quest.
UPDATE drop_data SET questid = 6130 WHERE itemid = 4001107 AND questid = 6191;
