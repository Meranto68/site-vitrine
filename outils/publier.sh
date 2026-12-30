#!/usr/bin/env bash
# Envoie le contenu de « site/ » chez OVH, dans « www », par SFTP. Lancé par GitHub à chaque changement du site (.github/workflows/publier.yml).
# Le mot de passe vient de LFTP_PASSWORD : il ne s'écrit ni ici, ni dans les journaux.
# Rien n'est supprimé chez OVH : une page retirée du dépôt se retire là-bas à la main (ou se redirige dans .htaccess).
set -euo pipefail
cd "$(dirname "$0")/.."
SERVEUR="${OVH_SERVEUR:-ftp.cluster129.hosting.ovh.net}" UTILISATEUR="${OVH_UTILISATEUR:-merants}" PORT="${OVH_PORT:-22}" DOSSIER="${OVH_DOSSIER:-www}" SITE="${OVH_SITE-https://meranto-studio.com}"
CLES="$PWD/${OVH_CLES:-outils/ovh-serveur.txt}"
[ -n "${LFTP_PASSWORD:-}" ] || { echo "Le mot de passe FTP manque : GitHub › Settings › Secrets and variables › Actions › OVH_MOT_DE_PASSE."; exit 1; }
[ -s site/index.html ] && [ -s site/.htaccess ] || { echo "Le dossier « site » n'est pas complet : rien n'est envoyé."; exit 1; }
command -v lftp >/dev/null || { echo "lftp n'est pas installé."; exit 1; }

# L'identité du serveur est vérifiée avant de donner le mot de passe. Les images et les styles partent d'abord : une page n'appelle
# jamais un fichier absent. Chaque fichier arrive sous un nom provisoire, puis prend sa place d'un coup.
lftp -c "
set cmd:fail-exit yes; set net:max-retries 3; set net:timeout 30; set net:reconnect-interval-base 5
set sftp:auto-confirm no; set sftp:connect-program \"ssh -a -x -o StrictHostKeyChecking=yes -o UserKnownHostsFile=$CLES -o PubkeyAuthentication=no\"
set xfer:use-temp-file yes; set xfer:temp-file-name .envoi-*
open --user $UTILISATEUR --env-password -p $PORT sftp://$SERVEUR
cd $DOSSIER
mirror --reverse --transfer-all --no-perms --parallel=2 --verbose=1 site/assets assets
mirror --reverse --transfer-all --no-perms --parallel=2 --verbose=1 --exclude ^assets/ site .
"
echo "Fichiers envoyés."

# Le site public sert-il bien ces fichiers ?
[ -n "$SITE" ] || exit 0
for f in assets/js/config.js sitemap.xml contact.html; do
  for essai in 1 2 3 4 5 6; do
    curl -fsS --max-time 20 "$SITE/$f?verif=$RANDOM$essai" | cmp -s - "site/$f" && { echo "En ligne : $f"; continue 2; }
    sleep 10
  done
  echo "$SITE/$f n'est pas à jour : regardez le site."; exit 1
done
