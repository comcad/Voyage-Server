-- The boss of the Showa hideout can be met once a day.
ALTER TABLE bosslog_daily MODIFY bosstype ENUM ('ZAKUM','HORNTAIL','PINKBEAN','SCARGA','PAPULATUS','SHOWA') NOT NULL;
-- The Female Boss always leaves her comb: it is what opens the way to him.
UPDATE drop_data SET chance = 999999 WHERE dropperid = 9400121 AND itemid = 4000138;
