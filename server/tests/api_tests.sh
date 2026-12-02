#!/usr/bin/env bash
# API tests: start the real server with an empty data folder on port 18080, send it real HTTP requests
# (normal and invalid ones), and print a table: input, expected result, actual result, PASS or FAIL.
# Run from the server/ folder: ./tests/api_tests.sh   (or: make test)
# Written with help from Claude (Anthropic's AI assistant); see "Credits" in README.md.
set -u
cd "$(dirname "$0")/.."

PORT=18080
BASE="http://127.0.0.1:$PORT"
DATA="$(mktemp -d)"
STUDENT="$DATA/student.cookies"
ADMIN="$DATA/admin.cookies"

# Admin account for the test, typed into --set-admin the way a person would.
printf 'teacher\nteach123\nteach123\n' | ./sat-server --data "$DATA" --set-admin >/dev/null
./sat-server --port "$PORT" --data "$DATA" >"$DATA/server.log" 2>&1 &
PID=$!
trap 'kill $PID 2>/dev/null; wait $PID 2>/dev/null; rm -rf "$DATA"' EXIT
for _ in $(seq 50); do curl -s "$BASE/api/state" >/dev/null && break; sleep 0.1; done

n=0
fails=0
# req METHOD PATH [curl options...]  -> sets STATUS and BODY
req() {
    local out
    out=$(curl -s --path-as-is -w $'\n%{http_code}' -X "$1" "$BASE$2" "${@:3}")
    BODY="${out%$'\n'*}"
    STATUS="${out##*$'\n'}"
}
# check "what is tested" "input" EXPECTED_STATUS "text the reply must contain"
check() {
    n=$((n + 1))
    local result=PASS
    if [ "$STATUS" != "$3" ] || [[ "$BODY" != *"$4"* ]]; then result=FAIL; fails=$((fails + 1)); fi
    local shown="${BODY//$'\n'/ }"
    printf '| %d | %s | %s | %s, contains `%s` | %s, `%s` | %s |\n' "$n" "$1" "$2" "$3" "$4" "$STATUS" "${shown:0:60}" "$result"
}

echo "| # | Test | Input | Expected | Actual | Result |"
echo "|---|---|---|---|---|---|"

req GET /
check "Website is served" "GET /" 200 "<title>SAT Prep"
req GET /data/admin.txt
check "Data folder can't be downloaded" "GET /data/admin.txt" 404 "Not found"
req GET /js/../server/src/main.cpp
check "Path with .. is refused" "GET /js/../server/src/main.cpp" 404 "Not found"
req GET /api/state
check "Visitor sees no students" "GET /api/state, no cookie" 200 '"student":null'

req POST /api/signup --data "name=Aziza&username=Ab&password=secret12"
check "Sign-up: invalid username" "username=Ab" 400 "Username must be"
req POST /api/signup --data "name=Aziza&username=aziza&password=123"
check "Sign-up: short password" "password=123" 400 "at least 6"
req POST /api/signup --data "name=%20%20&username=aziza&password=secret12"
check "Sign-up: blank name" "name=(spaces)" 400 "Enter your name"
req POST /api/signup -c "$STUDENT" --data "name=Aziza%20Karimova&username=Aziza&password=secret12"
check "Sign-up: valid (username lowercased)" "name=Aziza Karimova, username=Aziza" 200 '"username":"aziza"'
req POST /api/signup --data "name=Copy&username=aziza&password=secret12"
check "Sign-up: username taken" "username=aziza again" 409 "already taken"
req POST /api/signup --data "name=Fake&username=teacher&password=secret12"
check "Sign-up: admin's username" "username=teacher" 409 "already taken"

req GET /api/state -b "$STUDENT"
check "Student sees own account" "GET /api/state with student cookie" 200 '"student":"aziza"'
req PUT "/api/me" -b "$STUDENT" -H 'Content-Type: application/json' --data '{"attempts": [1, 2'
check "Save: broken JSON refused" "body {\"attempts\": [1, 2" 400 "JSON object"
req PUT "/api/me?bestTotal=1380&bestRW=690&bestMath=690&tests=1&answered=98&accuracy=71" -b "$STUDENT" -H 'Content-Type: application/json' --data '{"name":"Aziza Karimova","attempts":[],"hardFiles":{}}'
check "Save: progress and scores" "PUT /api/me?bestTotal=1380" 200 '"ok":true'
req GET /api/state -b "$STUDENT"
check "Leaderboard shows the new score" "GET /api/state" 200 '"bestTotal":1380'
req PUT "/api/me?bestTotal=99999" -b "$STUDENT" -H 'Content-Type: application/json' --data '{}'
req GET /api/state -b "$STUDENT"
check "Impossible score is capped at 1600" "bestTotal=99999" 200 '"bestTotal":1600'
req PUT /api/custom -b "$STUDENT" -H 'Content-Type: application/json' --data '[]'
check "Student can't use admin actions" "PUT /api/custom as student" 403 "Admin only"
req GET /api/admin/backup -b "aid=0123456789abcdef"
check "Made-up admin cookie is refused" "cookie aid=0123456789abcdef" 403 "Admin only"
req PUT /api/me -H 'Content-Type: application/json' --data '{}'
check "Save without logging in" "PUT /api/me, no cookie" 401 "Log in again"

req POST /api/login --data "username=aziza&password=wrongpass"
check "Login: wrong password" "password=wrongpass" 401 "Wrong username or password"
for _ in 1 2 3 4 5; do req POST /api/login --data "username=ghost&password=guess123"; done
req POST /api/login --data "username=ghost&password=guess123"
check "Login: 6th wrong try is blocked" "6 wrong passwords in a row" 429 "Too many wrong passwords"
req POST /api/login -c "$ADMIN" --data "username=TEACHER&password=teach123"
check "Login: admin (any capitals)" "username=TEACHER" 200 '"role":"admin"'
req GET /api/state -b "$ADMIN"
check "Admin sees every student" "GET /api/state with admin cookie" 200 '"aziza":{'

req POST /api/admin/reset-password -b "$ADMIN" --data "username=aziza&password=new12345"
check "Admin resets a password" "username=aziza, password=new12345" 200 '"ok":true'
req PUT /api/me -b "$STUDENT" -H 'Content-Type: application/json' --data '{}'
check "Old session ends after reset" "PUT /api/me with old cookie" 401 "signed out"
req POST /api/login -c "$STUDENT" --data "username=aziza&password=new12345"
check "Login with the new password" "password=new12345" 200 '"role":"student"'

req PUT /api/custom -b "$ADMIN" -H 'Content-Type: application/json' --data '{"not":"a list"}'
check "Questions must be a list" "PUT /api/custom {\"not\":\"a list\"}" 400 "JSON array"
req PUT /api/custom -b "$ADMIN" -H 'Content-Type: application/json' --data '[{"id":"c1","stem":"2+2?"}]'
check "Admin saves a question" "PUT /api/custom [one question]" 200 '"ok":true'
req GET /api/admin/backup -b "$ADMIN"
check "Backup includes password hashes" "GET /api/admin/backup" 200 '"pass":{"salt"'
req POST /api/admin/account -b "$ADMIN" --data "current=teach123&username=aziza"
check "Admin can't take a student's name" "username=aziza" 409 "already uses"
req POST /api/admin/account -b "$ADMIN" --data "current=nope&username=teacher2"
check "Admin change needs current password" "current=nope" 403 "current password is wrong"

req POST /api/login -H "Origin: http://evil.example" --data "username=aziza&password=new12345"
check "Request from another website" "Origin: http://evil.example" 403 "other websites"
head -c 9000000 /dev/zero | tr '\0' 'a' >"$DATA/big.txt"
req PUT /api/me -b "$STUDENT" -H 'Content-Type: application/json' --data-binary @"$DATA/big.txt"
check "Body over 8 MB is refused" "9 MB body" 413 "Payload Too Large"
req GET /api/nothing
check "Unknown API address" "GET /api/nothing" 404 "No such API"
req DELETE "/api/admin/student?u=nobody" -b "$ADMIN"
check "Delete a student who doesn't exist" "u=nobody" 404 "No such student"
req DELETE "/api/admin/student?u=aziza" -b "$ADMIN"
check "Admin deletes a student" "u=aziza" 200 '"ok":true'
req GET /api/state -b "$ADMIN"
check "Deleted student is gone" "GET /api/state" 200 '"users":{}'
req POST /api/logout -b "$ADMIN" -c "$ADMIN" --data "which=admin"
req GET /api/state -b "$ADMIN"
check "Logged out admin sees nothing" "POST /api/logout, then GET /api/state" 200 '"admin":null'

echo
echo "$((n - fails)) of $n API tests passed."
[ "$fails" -eq 0 ]
