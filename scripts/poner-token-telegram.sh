#!/usr/bin/env bash
# Guarda el token del bot en .env.homelab y reinicia la app. Uso: bash scripts/poner-token-telegram.sh
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077

echo "Pega el token de @BotFather y presiona Enter."
echo "(no se ve nada al pegarlo, es normal)"
read -rsp "Token: " T; echo
T=$(printf '%s' "$T" | tr -d '[:space:]')
[[ "$T" =~ ^[0-9]{6,}:[A-Za-z0-9_-]{30,}$ ]] || { echo "Eso no parece un token. No se cambio nada."; exit 1; }

# La URL entra por stdin para que el token no aparezca en la lista de procesos.
R=$(printf 'url = "https://api.telegram.org/bot%s/getMe"\n' "$T" | curl -s -m 15 -K - || true)
[[ "$R" == *'"ok":true'* ]] || { echo "Telegram no acepto el token. No se cambio nada."; exit 1; }
BOT=$(sed -n 's/.*"username":"\([^"]*\)".*/\1/p' <<<"$R")

cp -p .env.homelab .env.homelab.bak
{ grep -vE '^(TELEGRAM_BOT_TOKEN|HA_URL|HA_TOKEN)=' .env.homelab.bak || true; printf 'TELEGRAM_BOT_TOKEN="%s"\n' "$T"; } > .env.homelab.new
mv .env.homelab.new .env.homelab
unset T
docker compose --env-file .env.homelab up -d 2>&1 | tail -3
echo "BOT-LISTO: @$BOT"
