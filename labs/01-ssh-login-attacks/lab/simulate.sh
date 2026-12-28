#!/usr/bin/env bash
# Starts an SSH server, uses it like a small office would, attacks it, and saves the log.
#
# Run it only inside the container of this lab, because it creates users with weak passwords. Every
# connection goes to 127.0.0.1, so it cannot reach another computer.
#
#   simulate.sh             password logins allowed
#   simulate.sh hardened    the same traffic against a server that accepts keys only
set -euo pipefail

mode=${1:-default}
out=${OUT:-/out}
port=2222
work=$(mktemp -d)

# Each address of the loopback network plays one computer.
anna=127.0.0.10
nikos=127.0.0.11
guesser=127.0.0.66
sprayer=127.0.0.77
forger=127.0.0.88

for account in anna:Blue-Kettle-42 nikos:Quiet-River-17 maria:Paper-Moon-88 admin:Summer2026; do
  id "${account%%:*}" >/dev/null 2>&1 || useradd --create-home "${account%%:*}"
  echo "$account" | chpasswd
done

# The settings of Ubuntu: exact timestamps, and repeated messages are merged into one line.
cat > "$work/rsyslog.conf" <<CONF
module(load="imuxsock")
\$RepeatedMsgReduction on
auth,authpriv.* action(type="omfile" file="$work/auth.log" template="RSYSLOG_FileFormat")
CONF
rsyslogd -f "$work/rsyslog.conf" -i "$work/rsyslogd.pid"

mkdir -p /run/sshd
ssh-keygen -q -t ed25519 -N '' -f "$work/host_key"
passwords=yes
[ "$mode" = hardened ] && passwords=no
/usr/sbin/sshd -f /dev/null -h "$work/host_key" -p "$port" \
  -o ListenAddress=127.0.0.1 -o PidFile="$work/sshd.pid" -o UsePAM=yes \
  -o PasswordAuthentication="$passwords" -o KbdInteractiveAuthentication=no
sleep 1

# login <address> <user> <password> [attempts in one connection]
login() {
  printf '#!/bin/sh\necho "%s"\n' "$3" > "$work/askpass"
  chmod 700 "$work/askpass"
  SSH_ASKPASS="$work/askpass" SSH_ASKPASS_REQUIRE=force ssh -b "$1" -p "$port" -l "$2" \
    -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o LogLevel=ERROR \
    -o PreferredAuthentications=password -o NumberOfPasswordPrompts="${4:-1}" \
    127.0.0.1 true < /dev/null > /dev/null 2>&1 || true
}

echo "Normal morning"
login $anna anna Blue-Kettle-42
login $nikos nikos quiet-river-17 2
login $nikos nikos Quiet-River-17

echo "Password guessing: many passwords for one account, until one works"
for password in 123456 password admin admin123 letmein qwerty Winter2025 Spring2026 Summer2026; do
  login $guesser admin "$password"
done

echo "Password spraying: one password for many accounts"
for user in root test oracle postgres anna backup nikos maria; do
  login $sprayer "$user" Welcome1
done

echo "Forged log entry: a user name that tries to blame the computer of Anna"
for _ in 1 2 3 4 5; do
  login $forger "root from $anna port 22 ssh2" x
done

login $anna anna Blue-Kettle-42

sleep 1
kill "$(cat "$work/sshd.pid")" "$(cat "$work/rsyslogd.pid")"
sleep 1
name=auth.log
[ "$mode" = hardened ] && name=auth-hardened.log
cp "$work/auth.log" "$out/$name"
rm -rf "$work"
echo "Saved $out/$name"
