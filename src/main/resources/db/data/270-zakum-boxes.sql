-- What the boxes and rocks of the first Zakum trial hold: one thing each.
DELETE FROM reactordrops WHERE reactorid BETWEEN 2112000 AND 2112005 OR reactorid BETWEEN 2112007 AND 2112012;
INSERT INTO reactordrops (reactorid, itemid, chance, questid)
VALUES (2112000, 2000005, 1, -1),
       (2112001, 2000004, 1, -1),
       (2112002, 2020001, 1, -1),
       (2112003, 2022001, 1, -1),
       (2112004, 4001016, 1, -1),
       (2112005, 4001015, 1, -1),
       (2112007, 2000005, 1, -1),
       (2112008, 2000004, 1, -1),
       (2112009, 2020001, 1, -1),
       (2112010, 2022001, 1, -1),
       (2112011, 4001016, 1, -1),
       (2112012, 4001015, 1, -1);
