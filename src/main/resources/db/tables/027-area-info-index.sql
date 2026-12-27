-- A character's own rows are found without locking everyone's: party quest records make this table grow.
ALTER TABLE area_info ADD INDEX area_info_charid (charid);
