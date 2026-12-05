-- Mr. Moneybags (9300010) in the Free Market Entrance, at the far end of Inkwell's platform: NX for mesos, for anyone
-- (scripts/npc/9300010.js).
INSERT INTO plife (world, map, life, type, cy, f, fh, rx0, rx1, x, y, hide, mobtime, team)
SELECT 0, 910000000, 9300010, 'n', -326, 0, 110, 260, 300, 285, -326, 0, 0, 0
WHERE NOT EXISTS (SELECT 1 FROM plife WHERE map = 910000000 AND life = 9300010);
