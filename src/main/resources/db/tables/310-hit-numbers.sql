-- the item whose hit numbers a character has on (client.HitNumbers), 0 for the game's own
ALTER TABLE characters ADD COLUMN hitnumbers INT NOT NULL DEFAULT 0;
