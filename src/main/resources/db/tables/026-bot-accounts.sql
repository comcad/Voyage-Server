-- Accounts the bot service plays: no password, logged in with a token from the admin port's bot routes.
ALTER TABLE accounts ADD COLUMN bot TINYINT NOT NULL DEFAULT 0;
