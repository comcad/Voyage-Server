#!/bin/bash
# Voyage-Server's container: MySQL, phpMyAdmin (for the admin page's Database tab), then the game server. The admin
# page's Restart ends the game server with code 75 and it is started again here; any other end of it stops the database
# and the container. Stopping the container stops the game server first (it saves what it holds), then the database.
set -u

# The database's login (DB_USER and DB_PASS in docker-compose.yml). It is made, or given the password it has there now,
# before the database opens, so a change in docker-compose.yml only takes `docker compose up -d`. Root without a
# password is how the database comes: nothing is changed then.
export LANG=C.UTF-8   # (a password can have any letters)
DB_USER=${DB_USER:-root} DB_PASS=${DB_PASS:-}
name='^[A-Za-z0-9_.-]{1,32}$'
[[ $DB_USER =~ $name ]] || { echo "DB_USER can have letters, digits, and _ . - (32 at most). Change it in docker-compose.yml."; exit 1; }
[[ $DB_PASS != *$'\n'* ]] || { echo "DB_PASS can't have more than one line. Change it in docker-compose.yml."; exit 1; }
export DB_USER DB_PASS
login=/run/voyage/login.sql
made=/var/lib/mysql/.voyage-login   # the name of the login made here last: it goes when the name changes
options=()
install -d -o mysql -g mysql -m 700 /run/voyage
rm -f "$login"
fresh=; [ -d /var/lib/mysql/mysql ] || fresh=1
was=$(cat "$made" 2>/dev/null); [[ $was =~ $name ]] && [ "$was" != root ] && [ "$was" != "$DB_USER" ] || was=
if [ "$DB_USER" != root ] || [ -n "$DB_PASS" ]; then
  back='\' quote="'"
  pass=${DB_PASS//"$back"/"$back$back"}; pass=${pass//"$quote"/"$quote$quote"}
  hosts=(%); [ "$DB_USER" = root ] && hosts=(localhost %)
  umask 077
  (echo "SET NAMES utf8mb4;"; for host in "${hosts[@]}"; do
    echo "CREATE USER IF NOT EXISTS '$DB_USER'@'$host' IDENTIFIED BY '$pass';"
    echo "ALTER USER '$DB_USER'@'$host' IDENTIFIED BY '$pass';"
    if [ "$DB_USER" = root ]; then echo "GRANT ALL PRIVILEGES ON *.* TO 'root'@'$host' WITH GRANT OPTION;"
    else echo "GRANT ALL PRIVILEGES ON \`voyage\`.* TO '$DB_USER'@'$host';"; fi
  done; [ -z "$was" ] || echo "DROP USER IF EXISTS '$was'@'%';") > "$login"
  umask 022
  chown mysql:mysql "$login"
  # A database that is there runs it as it starts; a new one is given it once it is set up (below), and its root can
  # only be used from inside the container.
  if [ -n "$fresh" ]; then export MYSQL_ROOT_HOST=localhost; else options=(--init-file="$login"); fi
fi
export MYSQL_ALLOW_EMPTY_PASSWORD=yes

# MySQL, through its image's own start script, which sets an empty data folder up first (MYSQL_DATABASE).
docker-entrypoint.sh mysqld "${options[@]}" > >(sed -u 's/^/[database] /') 2>&1 &
db=$!
game= pma=

stop() {
  trap - TERM INT
  if [ -n "$game" ] && kill -0 "$game" 2>/dev/null; then echo "Stopping the game server..."; kill -TERM "$game"; wait "$game"; fi
  [ -n "$pma" ] && kill -TERM "$pma" 2>/dev/null
  echo "Stopping the database..."
  kill -TERM "$db" 2>/dev/null; wait "$db" 2>/dev/null
  exit "${1:-0}"
}
trap stop TERM INT

echo "Waiting for the database..."
until mysqladmin ping -h 127.0.0.1 --silent >/dev/null 2>&1; do
  kill -0 "$db" 2>/dev/null || { echo "The database did not start."; exit 1; }
  sleep 1
done
if [ -n "$fresh" ] && [ -f "$login" ]; then mysql -uroot < "$login" || { echo "The database's login could not be made."; stop 1; }; fi
[ -f "$login" ] && echo "$DB_USER" > "$made"
rm -f "$login"

# phpMyAdmin, inside the container only: the admin page passes on what those signed in there ask for.
export PHPMYADMIN=http://127.0.0.1:8306
install -d -o nobody -m 700 /tmp/phpmyadmin
(
  php=; trap 'kill "$php" 2>/dev/null; exit' TERM
  secret=$(od -An -N32 -tx1 /dev/urandom | tr -d ' \n')
  while :; do
    env -i PATH="$PATH" LANG=C.UTF-8 DB_USER="$DB_USER" DB_PASS="$DB_PASS" PMA_SECRET="$secret" PHP_CLI_SERVER_WORKERS=4 \
      gosu nobody php -d expose_php=0 -d display_errors=0 -d session.save_path=/tmp/phpmyadmin -d upload_tmp_dir=/tmp/phpmyadmin \
      -d memory_limit=512M -d upload_max_filesize=1024M -d post_max_size=1024M -d max_input_vars=20000 \
      -S "${PHPMYADMIN#http://}" -t /opt/phpmyadmin > /dev/null 2> >(grep --line-buffered -E 'PHP (Fatal|Parse)|Failed to listen' | sed -u 's/^/[phpmyadmin] /') &
    php=$!; wait "$php"; sleep 2
  done
) &
pma=$!

while :; do
  java -jar /opt/server/voyage-server.jar &
  game=$!
  wait "$game"
  code=$?
  if [ "$code" = 75 ]; then echo "Starting the game server again..."; continue; fi
  game=
  stop "$code"
done
