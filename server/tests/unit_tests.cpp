// Unit tests for the server's building blocks. Run with: make test
// Each CHECK prints PASS or FAIL; the program exits with 1 if anything failed.
// Written with help from Claude (Anthropic's AI assistant); see "Credits" in README.md.
#include <cstdio>
#include <filesystem>
#include <string>

#include "api.h"
#include "auth.h"
#include "database.h"
#include "http.h"
#include "json.h"
#include "sha256.h"

static int passed = 0, failed = 0;

#define CHECK(description, condition)                         \
    do {                                                      \
        if (condition) {                                      \
            passed++;                                         \
            std::printf("PASS  %s\n", description);           \
        } else {                                              \
            failed++;                                         \
            std::printf("FAIL  %s  (line %d)\n", description, __LINE__); \
        }                                                     \
    } while (0)

static void testSha256() {
    // Known answers from the FIPS 180-4 examples and the empty string.
    CHECK("SHA-256 of \"\"", sha256Hex("") == "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    CHECK("SHA-256 of \"abc\"", sha256Hex("abc") == "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    CHECK("SHA-256 of a 2-block message",
          sha256Hex("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq") == "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1");
    // Same value as js/util.js gives for the same text (UTF-8, non-Latin letters).
    CHECK("SHA-256 matches the browser for Uzbek Cyrillic text", sha256Hex("Ўзбек ✓") == "740b8cbad44c95057116628a03ddbaa1f72b2c2b85eae8356248cc70d88e5ed2");
}

static void testPasswords() {
    const std::string salt = "0123456789abcdef0123456789abcdef";
    // Expected value computed with hashPassword() in js/util.js, so browser and server agree.
    CHECK("password hash matches the browser version", hashPassword("secret12", salt) == "c8db94e218556d7a1a593fcc5a6b81ca5a8dcbe48f2232840111e0f3e61e938b");
    const std::string h = hashPassword("secret12", salt);
    CHECK("right password is accepted", checkPassword("secret12", salt, h));
    CHECK("wrong password is refused", !checkPassword("secret13", salt, h));
    CHECK("empty hash never matches", !checkPassword("", salt, ""));
    CHECK("random salts differ", randomHex(16) != randomHex(16));
    CHECK("random hex has 2 characters per byte", isHex(randomHex(16), 32));

    CHECK("username 'aziza' is valid", isValidUsername("aziza"));
    CHECK("username 'a.b-c_1' is valid", isValidUsername("a.b-c_1"));
    CHECK("username too short is refused", !isValidUsername("ab"));
    CHECK("username too long is refused", !isValidUsername("abcdefghijklmnopqrstu"));
    CHECK("username with capitals is refused", !isValidUsername("Aziza"));
    CHECK("username with a slash is refused", !isValidUsername("../etc"));
    CHECK("username starting with a dot is refused", !isValidUsername("...abc"));
    CHECK("short password is refused", !passwordProblem("12345").empty());
    CHECK("6-character password is accepted", passwordProblem("123456").empty());
}

static void testHttpParsing() {
    CHECK("url decode %20 and +", urlDecode("a%20b+c") == "a b c");
    CHECK("url decode leaves a broken % alone", urlDecode("100%") == "100%");
    Fields f = parseUrlEncoded("username=demo&password=p%26ss&empty=");
    CHECK("form field username", f["username"] == "demo");
    CHECK("form field with encoded &", f["password"] == "p&ss");
    CHECK("empty form field", f.count("empty") == 1 && f["empty"].empty());
    Fields c = parseCookies("sid=abc123; theme=dark");
    CHECK("cookie sid", c["sid"] == "abc123");
    CHECK("cookie theme", c["theme"] == "dark");

    Request r;
    CHECK("request head parses", parseRequestHead("PUT /api/me?bestTotal=1400 HTTP/1.1\r\nHost: localhost:8080\r\nCookie: sid=x\r\n", r));
    CHECK("method", r.method == "PUT");
    CHECK("path without query", r.path == "/api/me");
    CHECK("query value", r.param("bestTotal") == "1400");
    CHECK("header names are lowercase", r.headers["host"] == "localhost:8080");
    CHECK("cookie from header", r.cookies["sid"] == "x");
    Request bad;
    CHECK("garbage request is refused", !parseRequestHead("HELLO\r\n", bad));
}

static void testJson() {
    CHECK("valid object", isValidJson("{\"a\":[1,2.5,-3e2],\"b\":{\"c\":null,\"d\":true}}", '{'));
    CHECK("valid array", isValidJson(" [ {}, [], \"x\\n\\u00e9\" ] ", '['));
    CHECK("array is not an object", !isValidJson("[]", '{'));
    CHECK("trailing comma is invalid", !isValidJson("{\"a\":1,}"));
    CHECK("missing quote is invalid", !isValidJson("{\"a:1}"));
    CHECK("text after the value is invalid", !isValidJson("{} {}"));
    CHECK("empty text is invalid", !isValidJson(""));
    CHECK("very deep nesting is refused", !isValidJson(std::string(1000, '[') + std::string(1000, ']')));
    CHECK("jsonString escapes quotes and newlines", jsonString("a\"b\nc") == "\"a\\\"b\\nc\"");
}

static void testSessionsAndLimiter() {
    SessionStore sessions;
    const std::string t = sessions.create("aziza", Role::Student, 1000, 60);
    CHECK("session is found", sessions.find(t, Role::Student, 1010) != nullptr);
    CHECK("student session is not an admin session", sessions.find(t, Role::Admin, 1010) == nullptr);
    CHECK("expired session is not found", sessions.find(t, Role::Student, 2000) == nullptr);
    CHECK("unknown token is not found", sessions.find("nope", Role::Student, 1010) == nullptr);
    const std::string t2 = sessions.create("aziza", Role::Student, 1000, 60);
    sessions.removeUser("aziza", Role::Student);
    CHECK("removeUser logs the student out", sessions.find(t2, Role::Student, 1010) == nullptr);

    LoginLimiter limiter;
    for (int i = 0; i < LoginLimiter::MAX_FAILURES - 1; i++) limiter.recordFailure("demo", 100);
    CHECK("4 wrong passwords: not locked yet", limiter.secondsLocked("demo", 100) == 0);
    limiter.recordFailure("demo", 100);
    CHECK("5th wrong password locks for 30 s", limiter.secondsLocked("demo", 100) == LoginLimiter::LOCK_SECONDS);
    CHECK("lock ends after 30 s", limiter.secondsLocked("demo", 100 + LoginLimiter::LOCK_SECONDS) == 0);
}

static void testDatabase() {
    const std::string dir = (std::filesystem::temp_directory_path() / "sat-server-unit-test").string();
    std::filesystem::remove_all(dir);
    std::string error;
    {
        Database db(dir);
        CHECK("empty database loads", db.load(error) && db.students().empty());
        Student s;
        s.username = "aziza";
        s.name = "Aziza\tKarimova\n";
        s.name = Database::cleanName(s.name);
        s.salt = "00";
        s.hash = "11";
        s.created = 1700000000000LL;
        s.summary.bestTotal = 1380;
        CHECK("cleanName removes tabs and line breaks", s.name == "Aziza Karimova");
        CHECK("student is added", db.addStudent(s, "{\"attempts\":[]}"));
        db.admin = AdminAccount{"teacher", "aa", "bb"};
        CHECK("admin is saved", db.saveAdmin());
        CHECK("custom questions are saved", db.writeCustom("[{\"id\":\"c1\"}]"));
    }
    {
        Database db(dir);  // a fresh object reads everything back from the files
        CHECK("database reloads", db.load(error));
        Student* s = db.findStudent("aziza");
        CHECK("student survives a restart", s != nullptr && s->name == "Aziza Karimova" && s->summary.bestTotal == 1380);
        CHECK("progress survives a restart", db.readProgress("aziza") == "{\"attempts\":[]}");
        CHECK("admin survives a restart", db.admin.username == "teacher" && db.admin.exists());
        CHECK("custom questions survive a restart", db.readCustom() == "[{\"id\":\"c1\"}]");
        CHECK("missing student gives nullptr", db.findStudent("nobody") == nullptr);
        CHECK("student is removed", db.removeStudent("aziza") && db.findStudent("aziza") == nullptr && db.readProgress("aziza").empty());
    }
    std::filesystem::remove_all(dir);
    CHECK("long names are cut at 40 characters", Database::cleanName(std::string(60, 'x')).size() == 40);
    CHECK("a 2-byte letter is never cut in half", Database::cleanName(std::string(39, 'x') + "ўў").size() == 39);
}

static void testRanking() {
    std::vector<Student> list(3);
    list[0].name = "Bobur";  list[0].summary.bestTotal = 1200;
    list[1].name = "Aziza";  list[1].summary.bestTotal = 1450;
    list[2].name = "Madina"; list[2].summary.bestTotal = -1;  // no test yet
    const std::vector<Student> ranked = Api::rankStudents(list);
    CHECK("leaderboard: highest total first", ranked[0].name == "Aziza");
    CHECK("leaderboard: no score yet goes last", ranked[2].name == "Madina");
}

int main() {
    testSha256();
    testPasswords();
    testHttpParsing();
    testJson();
    testSessionsAndLimiter();
    testDatabase();
    testRanking();
    std::printf("\n%d passed, %d failed\n", passed, failed);
    return failed == 0 ? 0 : 1;
}
