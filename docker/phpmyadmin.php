<?php
/**
 * phpMyAdmin's settings, for the admin page's Database tab. It listens inside the container only: the admin page passes
 * on what somebody signed in there asks for, so it logs in to the database by itself, with DB_USER and DB_PASS
 * (docker-compose.yml).
 */
$cfg['blowfish_secret'] = hex2bin((string) getenv('PMA_SECRET'));
$cfg['Servers'][1] = [
    'auth_type' => 'config',
    'host' => '127.0.0.1',
    'user' => (string) getenv('DB_USER'),
    'password' => (string) getenv('DB_PASS'),
    'AllowNoPassword' => true,
    'only_db' => 'voyage',
    'verbose' => 'Voyage',
];
$cfg['TempDir'] = '/tmp/phpmyadmin';
$cfg['AllowThirdPartyFraming'] = 'sameorigin';   // (it is shown in the admin page)
$cfg['TitleDatabase'] = $cfg['TitleServer'] = $cfg['TitleDefault'] = '@VSERVER@ / @DATABASE@';
$cfg['TitleTable'] = '@VSERVER@ / @TABLE@';
$cfg['NavigationDisplayLogo'] = false;
$cfg['VersionCheck'] = false;
// Light or dark is chosen on the Database tab (database.js), so its own choice of themes is off.
$cfg['ThemeManager'] = false;
$cfg['ThemeDefault'] = ($_COOKIE['voyage_db_look'] ?? '') === 'dark' ? 'boodark' : 'pmahomme';
unset($_COOKIE['pma_theme'], $_COOKIE['pma_theme_https']);
$cfg['SendErrorReports'] = 'never';
$cfg['PmaNoRelation_DisableWarning'] = true;
$cfg['ExecTimeLimit'] = 0;
$cfg['MaxRows'] = 50;
