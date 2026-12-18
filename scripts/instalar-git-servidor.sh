#!/usr/bin/env bash
# Una sola vez, en el servidor: crea el repositorio que recibe los push y despliega solo.
set -euo pipefail
REPO=~/repos/familydesk.git
mkdir -p ~/repos
[ -d "$REPO" ] || git init -q --bare -b main "$REPO"
cat >"$REPO/hooks/post-receive" <<'HOOK'
#!/usr/bin/env bash
while read -r old new ref; do
  [ "$ref" = refs/heads/main ] || continue
  [ "$new" = 0000000000000000000000000000000000000000 ] && continue
  git --git-dir="$HOME/repos/familydesk.git" show "$new:scripts/desplegar.sh" >"$HOME/repos/desplegar.sh"
  setsid nohup bash "$HOME/repos/desplegar.sh" "$new" </dev/null >/dev/null 2>&1 &
  echo "🚀 Desplegando en segundo plano (tarda ~10 min). Ver: ssh usuario@servidor tail -f apps/familydesk/deploy.log"
done
HOOK
chmod +x "$REPO/hooks/post-receive"
echo "listo: $REPO"
