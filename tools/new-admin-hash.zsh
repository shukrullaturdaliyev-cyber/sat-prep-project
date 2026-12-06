#!/bin/zsh
# Makes a salt + hash for a new website admin password (browser mode, OWNER_ADMIN in js/store.js).
# Asks for the password twice (hidden) and prints only the salt and hash. The password is never printed or saved.
# Run from anywhere:  zsh tools/new-admin-hash.zsh     then paste salt/hash into OWNER_ADMIN in js/store.js.
UTIL="${0:A:h}/../js/util.js"
read -rs "PW?New admin password (at least 6 characters, not shown): "; echo
read -rs "PW2?Type it again: "; echo
if [[ "$PW" != "$PW2" ]]; then echo "The two passwords don't match. Run it again."; unset PW PW2; exit 1; fi
if (( ${#PW} < 6 )); then echo "Too short: use at least 6 characters. Run it again."; unset PW PW2; exit 1; fi
PW="$PW" node -e 'global.window=globalThis;require(process.argv[1]);const p=U.makePassword(process.env.PW);console.log("ADMIN-HASH " + JSON.stringify(p))' "$UTIL"
unset PW PW2
