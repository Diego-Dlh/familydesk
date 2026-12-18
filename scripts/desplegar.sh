#!/usr/bin/env bash
# Despliegue en el homelab. Lo llama el hook post-receive tras cada "git push homelab main".
# Uso manual: bash ~/apps/familydesk/scripts/desplegar.sh <commit>
set -uo pipefail
APP=~/apps/familydesk
REPO=~/repos/familydesk.git
LOG=$APP/deploy.log
REV=${1:-main}

exec 9>"$APP/.deploy.lock"
flock 9 # si llegan dos push seguidos, el segundo espera al primero
exec >>"$LOG" 2>&1
echo "===== $(date '+%F %T') · desplegando $(git --git-dir="$REPO" rev-parse --short "$REV")"

# Si otro push llegó mientras esperaba, solo se despliega el más reciente.
if [ "$(git --git-dir="$REPO" rev-parse main)" != "$(git --git-dir="$REPO" rev-parse "$REV")" ]; then
  echo "Hay una versión más nueva en cola; se omite esta."; exit 0
fi

git --git-dir="$REPO" --work-tree="$APP" checkout -f "$REV" || { echo "FALLO: checkout"; exit 1; }

umask 077; mkdir -p ~/backups
B=~/backups/familydesk-$(date +%F-%H%M%S).sql
docker exec postgres sh -c 'pg_dump -U "$POSTGRES_USER" familydesk' >"$B" && grep -q "dump complete" "$B" \
  || { echo "FALLO: respaldo de la base; no se despliega"; rm -f "$B"; exit 1; }
ls -1t ~/backups/familydesk-*.sql | tail -n +31 | xargs -r rm -f # quedan los 30 más recientes

cd "$APP"
if docker compose --env-file .env.homelab up -d --build; then
  echo "OK: $(git --git-dir="$REPO" log -1 --format='%h %s' "$REV")"
  docker image prune -f >/dev/null; docker builder prune -f --filter until=168h >/dev/null
else
  echo "FALLO: la compilación falló; sigue corriendo la versión anterior"
  exit 1
fi
