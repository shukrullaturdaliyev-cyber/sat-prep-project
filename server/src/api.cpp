// Written with help from Claude (Anthropic's AI assistant); see "Credits" in README.md.
#include "api.h"

#include <algorithm>
#include <cctype>
#include <cstdio>
#include <ctime>
#include <fstream>
#include <sstream>

#include "json.h"

namespace {

const long long STUDENT_SESSION_SECONDS = 7 * 24 * 3600;  // a week
const long long ADMIN_SESSION_SECONDS = 12 * 3600;        // half a day
const size_t MAX_CUSTOM_BYTES = 2 * 1024 * 1024;

long long nowSeconds() { return static_cast<long long>(std::time(nullptr)); }
long long nowMillis() { return nowSeconds() * 1000; }

Response jsonReply(int status, const std::string& body) {
    Response res;
    res.status = status;
    res.body = body;
    return res;
}
Response errorReply(int status, const std::string& message) { return jsonReply(status, "{\"error\":" + jsonString(message) + "}"); }
Response okReply() { return jsonReply(200, "{\"ok\":true}"); }

std::string setCookie(const std::string& name, const std::string& value, long long maxAge) {
    return "Set-Cookie: " + name + "=" + value + "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" + std::to_string(maxAge);
}

std::string field(const Fields& fields, const std::string& name) {
    auto it = fields.find(name);
    return it == fields.end() ? "" : it->second;
}

std::string cookie(const Request& request, const std::string& name) { return field(request.cookies, name); }

// Lowercase and trim a typed username.
std::string normalizeUsername(std::string text) {
    const size_t first = text.find_first_not_of(" \t");
    if (first == std::string::npos) return "";
    text = text.substr(first, text.find_last_not_of(" \t") - first + 1);
    for (char& c : text) c = static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
    return text;
}

// Reads a whole number from the query, keeping it inside [low, high]. Bad input gives `fallback`.
long long readNumber(const Request& request, const std::string& name, long long fallback, long long low, long long high) {
    const std::string text = request.param(name);
    if (text.empty()) return fallback;
    try {
        size_t used = 0;
        const long long value = std::stoll(text, &used);
        if (used != text.size()) return fallback;
        return std::max(low, std::min(high, value));
    } catch (...) {
        return fallback;
    }
}

Summary summaryFromQuery(const Request& r, const Summary& old) {
    Summary s;
    s.bestTotal = static_cast<int>(readNumber(r, "bestTotal", old.bestTotal, -1, 1600));
    s.bestRW = static_cast<int>(readNumber(r, "bestRW", old.bestRW, -1, 800));
    s.bestMath = static_cast<int>(readNumber(r, "bestMath", old.bestMath, -1, 800));
    s.tests = static_cast<int>(readNumber(r, "tests", old.tests, 0, 1000000));
    s.answered = static_cast<int>(readNumber(r, "answered", old.answered, 0, 10000000));
    s.accuracy = static_cast<int>(readNumber(r, "accuracy", old.accuracy, 0, 100));
    s.solved = static_cast<int>(readNumber(r, "solved", old.solved, 0, 100000));
    s.streak = static_cast<int>(readNumber(r, "streak", old.streak, 0, 100000));
    s.lastActive = readNumber(r, "lastActive", old.lastActive, 0, nowMillis() + 24LL * 3600 * 1000);
    return s;
}

std::string summaryJson(const Student& s) {
    const Summary& m = s.summary;
    std::ostringstream out;
    out << "{\"username\":" << jsonString(s.username) << ",\"name\":" << jsonString(s.name) << ",\"bestTotal\":" << m.bestTotal
        << ",\"bestRW\":" << m.bestRW << ",\"bestMath\":" << m.bestMath << ",\"tests\":" << m.tests << ",\"answered\":" << m.answered
        << ",\"accuracy\":" << m.accuracy << ",\"solved\":" << m.solved << ",\"streak\":" << m.streak << ",\"lastActive\":" << m.lastActive << "}";
    return out.str();
}

// Puts "pass":{salt,hash} at the start of a stored progress object, for full backups.
std::string withPassword(const std::string& progress, const Student& s) {
    const size_t brace = progress.find('{');
    const std::string pass = "\"pass\":{\"salt\":" + jsonString(s.salt) + ",\"hash\":" + jsonString(s.hash) + "}";
    const size_t next = progress.find_first_not_of(" \t\r\n", brace + 1);
    const bool empty = next == std::string::npos || progress[next] == '}';
    return progress.substr(0, brace + 1) + pass + (empty ? "" : ",") + progress.substr(brace + 1);
}

bool endsWith(const std::string& text, const std::string& end) {
    return text.size() >= end.size() && text.compare(text.size() - end.size(), end.size(), end) == 0;
}

}  // namespace

Api::Api(Database& db, const std::string& webRoot) : db_(db), webRoot_(webRoot) {}

Student* Api::currentStudent(const Request& request) {
    const Session* session = sessions_.find(cookie(request, "sid"), Role::Student, nowSeconds());
    return session ? db_.findStudent(session->username) : nullptr;
}

bool Api::isAdmin(const Request& request) {
    const Session* session = sessions_.find(cookie(request, "aid"), Role::Admin, nowSeconds());
    return session != nullptr && db_.admin.exists() && session->username == db_.admin.username;
}

Response Api::handle(const Request& request) {
    Response res = route(request);
    std::printf("%s %s -> %d\n", request.method.c_str(), request.path.c_str(), res.status);
    std::fflush(stdout);
    return res;
}

Response Api::route(const Request& req) {
    const std::string& m = req.method;
    const std::string& p = req.path;
    if (p.compare(0, 5, "/api/") != 0) return serveStatic(req);

    // Changes may only come from pages served by this server (blocks other websites posting here).
    const std::string origin = field(req.headers, "origin");
    if (m != "GET" && !origin.empty() && origin != "http://" + field(req.headers, "host"))
        return errorReply(403, "Requests from other websites are not allowed.");

    if (p == "/api/state" && m == "GET") return state(req);
    if (p == "/api/signup" && m == "POST") return signUp(req);
    if (p == "/api/login" && m == "POST") return logIn(req);
    if (p == "/api/logout" && m == "POST") return logOut(req);
    if (p == "/api/me" && m == "PUT") return saveMine(req);
    if (p == "/api/me" && m == "DELETE") return deleteMe(req);
    if (p == "/api/me/password" && m == "POST") return changeMyPassword(req);
    if (p == "/api/custom" && m == "PUT") return saveCustom(req);
    if (p == "/api/admin/account" && m == "POST") return adminAccount(req);
    if (p == "/api/admin/reset-password" && m == "POST") return adminResetPassword(req);
    if (p == "/api/admin/student" && m == "DELETE") return adminDeleteStudent(req);
    if (p == "/api/admin/student" && m == "PUT") return adminPutStudent(req);
    if (p == "/api/admin/erase-all" && m == "POST") return adminEraseAll(req);
    if (p == "/api/admin/backup" && m == "GET") return adminBackup(req);
    return errorReply(404, "No such API: " + m + " " + p);
}

std::vector<Student> Api::rankStudents(const std::vector<Student>& students) {
    std::vector<Student> ranked = students;
    std::sort(ranked.begin(), ranked.end(), [](const Student& a, const Student& b) {
        if (a.summary.bestTotal != b.summary.bestTotal) return a.summary.bestTotal > b.summary.bestTotal;
        const int sectionsA = std::max(a.summary.bestRW, 0) + std::max(a.summary.bestMath, 0);
        const int sectionsB = std::max(b.summary.bestRW, 0) + std::max(b.summary.bestMath, 0);
        if (sectionsA != sectionsB) return sectionsA > sectionsB;
        if (a.summary.accuracy != b.summary.accuracy) return a.summary.accuracy > b.summary.accuracy;
        return a.name < b.name;
    });
    return ranked;
}

std::string Api::progressOrDefault(const Student& s) const {
    const std::string progress = db_.readProgress(s.username);
    if (!progress.empty()) return progress;
    return "{\"name\":" + jsonString(s.name) + ",\"username\":" + jsonString(s.username) + ",\"created\":" + std::to_string(s.created) +
           ",\"attempts\":[],\"hardFiles\":{},\"inProgress\":null}";
}

// Everything the page needs to start, limited to what the caller may see:
// a student gets their own progress, the admin gets every student's.
Response Api::state(const Request& req) {
    Student* me = currentStudent(req);
    const bool admin = isAdmin(req);

    std::string users = "{";
    bool first = true;
    for (const Student& s : db_.students()) {
        if (!admin && (me == nullptr || s.username != me->username)) continue;
        users += (first ? "" : ",") + jsonString(s.username) + ":" + progressOrDefault(s);
        first = false;
    }
    users += "}";

    std::string board = "[";
    if (me || admin) {
        first = true;
        for (const Student& s : rankStudents(db_.students())) {
            board += (first ? "" : ",") + summaryJson(s);
            first = false;
        }
    }
    board += "]";

    std::string body = "{\"server\":true";
    body += ",\"student\":" + (me ? jsonString(me->username) : std::string("null"));
    body += ",\"admin\":" + (admin ? jsonString(db_.admin.username) : std::string("null"));
    body += ",\"adminReady\":" + std::string(db_.admin.exists() ? "true" : "false");
    body += ",\"users\":" + users + ",\"custom\":" + db_.readCustom() + ",\"board\":" + board + "}";
    return jsonReply(200, body);
}

Response Api::signUp(const Request& req) {
    const Fields f = req.form();
    const std::string name = Database::cleanName(field(f, "name"));
    const std::string username = normalizeUsername(field(f, "username"));
    const std::string password = field(f, "password");

    if (name.empty()) return errorReply(400, "Enter your name.");
    if (!isValidUsername(username))
        return errorReply(400, "Username must be 3–20 characters: letters, numbers, dot, dash or underscore, starting with a letter or number.");
    if (db_.findStudent(username) || username == db_.admin.username)
        return errorReply(409, "That username is already taken. Log in instead, or pick another.");
    const std::string problem = passwordProblem(password);
    if (!problem.empty()) return errorReply(400, problem);

    Student s;
    s.username = username;
    s.name = name;
    s.salt = randomHex(16);
    s.hash = hashPassword(password, s.salt);
    s.created = nowMillis();
    if (!db_.addStudent(s, progressOrDefault(s))) return errorReply(500, "Could not save the new account.");

    Response res = jsonReply(200, "{\"ok\":true,\"username\":" + jsonString(username) + "}");
    res.headers.push_back(setCookie("sid", sessions_.create(username, Role::Student, nowSeconds(), STUDENT_SESSION_SECONDS), STUDENT_SESSION_SECONDS));
    return res;
}

// One form for everyone: the admin account is checked first, then students.
// role=admin (the admin login page) checks only the admin account.
Response Api::logIn(const Request& req) {
    const Fields f = req.form();
    const std::string username = normalizeUsername(field(f, "username"));
    const std::string password = field(f, "password");
    const std::string role = field(f, "role");
    const long long now = nowSeconds();

    if (username.empty() || password.empty()) return errorReply(400, "Enter your username and password.");
    const int wait = limiter_.secondsLocked(username, now);
    if (wait > 0) return errorReply(429, "Too many wrong passwords. Try again in " + std::to_string(wait) + " seconds.");

    if (role != "student" && db_.admin.exists() && username == db_.admin.username && checkPassword(password, db_.admin.salt, db_.admin.hash)) {
        limiter_.recordSuccess(username);
        Response res = jsonReply(200, "{\"role\":\"admin\"}");
        res.headers.push_back(setCookie("aid", sessions_.create(username, Role::Admin, now, ADMIN_SESSION_SECONDS), ADMIN_SESSION_SECONDS));
        return res;
    }
    if (role != "admin") {
        Student* s = db_.findStudent(username);
        if (s && checkPassword(password, s->salt, s->hash)) {
            limiter_.recordSuccess(username);
            Response res = jsonReply(200, "{\"role\":\"student\",\"username\":" + jsonString(username) + "}");
            res.headers.push_back(setCookie("sid", sessions_.create(username, Role::Student, now, STUDENT_SESSION_SECONDS), STUDENT_SESSION_SECONDS));
            return res;
        }
    }
    limiter_.recordFailure(username, now);
    return errorReply(401, "Wrong username or password.");
}

Response Api::logOut(const Request& req) {
    const std::string which = field(req.form(), "which");
    Response res = okReply();
    if (which != "admin") {
        sessions_.remove(cookie(req, "sid"));
        res.headers.push_back(setCookie("sid", "", 0));
    }
    if (which != "student") {
        sessions_.remove(cookie(req, "aid"));
        res.headers.push_back(setCookie("aid", "", 0));
    }
    return res;
}

// The page sends the student's whole progress (JSON) plus the leaderboard numbers in the address.
Response Api::saveMine(const Request& req) {
    Student* me = currentStudent(req);
    if (!me) return errorReply(401, "You were signed out. Log in again to keep saving your progress.");
    if (!isValidJson(req.body, '{')) return errorReply(400, "Progress must be a JSON object.");
    me->summary = summaryFromQuery(req, me->summary);
    if (!db_.writeProgress(me->username, req.body) || !db_.saveStudents()) return errorReply(500, "Could not save progress.");
    return okReply();
}

Response Api::changeMyPassword(const Request& req) {
    Student* me = currentStudent(req);
    if (!me) return errorReply(401, "Not signed in.");
    const Fields f = req.form();
    if (!checkPassword(field(f, "current"), me->salt, me->hash)) return errorReply(403, "Your current password is wrong.");
    const std::string next = field(f, "next");
    const std::string problem = passwordProblem(next);
    if (!problem.empty()) return errorReply(400, problem);

    me->salt = randomHex(16);
    me->hash = hashPassword(next, me->salt);
    if (!db_.saveStudents()) return errorReply(500, "Could not save the new password.");
    // Log out every other device, and give this one a fresh session.
    const std::string username = me->username;
    sessions_.removeUser(username, Role::Student);
    Response res = okReply();
    res.headers.push_back(setCookie("sid", sessions_.create(username, Role::Student, nowSeconds(), STUDENT_SESSION_SECONDS), STUDENT_SESSION_SECONDS));
    return res;
}

Response Api::deleteMe(const Request& req) {
    Student* me = currentStudent(req);
    if (!me) return errorReply(401, "Not signed in.");
    const std::string username = me->username;  // copy: `me` points into the list we are about to change
    sessions_.removeUser(username, Role::Student);
    if (!db_.removeStudent(username)) return errorReply(500, "Could not delete the account.");
    Response res = okReply();
    res.headers.push_back(setCookie("sid", "", 0));
    return res;
}

Response Api::saveCustom(const Request& req) {
    if (!isAdmin(req)) return errorReply(403, "Admin only.");
    if (req.body.size() > MAX_CUSTOM_BYTES) return errorReply(413, "Too many questions to save at once.");
    if (!isValidJson(req.body, '[')) return errorReply(400, "Questions must be a JSON array.");
    return db_.writeCustom(req.body) ? okReply() : errorReply(500, "Could not save questions.");
}

Response Api::adminAccount(const Request& req) {
    if (!isAdmin(req)) return errorReply(403, "Admin only.");
    const Fields f = req.form();
    if (!checkPassword(field(f, "current"), db_.admin.salt, db_.admin.hash)) return errorReply(403, "Your current password is wrong.");
    std::string username = normalizeUsername(field(f, "username"));
    if (username.empty()) username = db_.admin.username;
    if (!isValidUsername(username)) return errorReply(400, "Username must be 3–20 characters: letters, numbers, dot, dash or underscore.");
    if (username != db_.admin.username && db_.findStudent(username)) return errorReply(409, "A student already uses that username.");

    const std::string password = field(f, "password");
    if (!password.empty()) {
        const std::string problem = passwordProblem(password);
        if (!problem.empty()) return errorReply(400, problem);
        db_.admin.salt = randomHex(16);
        db_.admin.hash = hashPassword(password, db_.admin.salt);
    }
    sessions_.renameUser(db_.admin.username, username, Role::Admin);
    db_.admin.username = username;
    if (!db_.saveAdmin()) return errorReply(500, "Could not save the admin account.");
    return jsonReply(200, "{\"ok\":true,\"admin\":" + jsonString(username) + "}");
}

Response Api::adminResetPassword(const Request& req) {
    if (!isAdmin(req)) return errorReply(403, "Admin only.");
    const Fields f = req.form();
    Student* s = db_.findStudent(normalizeUsername(field(f, "username")));
    if (!s) return errorReply(404, "No such student.");
    const std::string password = field(f, "password");
    const std::string problem = passwordProblem(password);
    if (!problem.empty()) return errorReply(400, problem);
    s->salt = randomHex(16);
    s->hash = hashPassword(password, s->salt);
    sessions_.removeUser(s->username, Role::Student);
    return db_.saveStudents() ? okReply() : errorReply(500, "Could not save the new password.");
}

Response Api::adminDeleteStudent(const Request& req) {
    if (!isAdmin(req)) return errorReply(403, "Admin only.");
    const std::string username = normalizeUsername(req.param("u"));
    if (!db_.findStudent(username)) return errorReply(404, "No such student.");
    sessions_.removeUser(username, Role::Student);
    return db_.removeStudent(username) ? okReply() : errorReply(500, "Could not delete the student.");
}

// Adds or replaces one student with an existing password hash: used to restore backups and load sample data.
Response Api::adminPutStudent(const Request& req) {
    if (!isAdmin(req)) return errorReply(403, "Admin only.");
    Student s;
    s.username = normalizeUsername(req.param("u"));
    s.name = Database::cleanName(req.param("name"));
    s.salt = req.param("salt");
    s.hash = req.param("hash");
    if (!isValidUsername(s.username)) return errorReply(400, "Invalid username: " + s.username);
    if (s.username == db_.admin.username) return errorReply(409, "That username belongs to the admin account.");
    if (s.name.empty()) s.name = s.username;
    if (!isHex(s.salt, 32) || !isHex(s.hash, 64)) return errorReply(400, "The password salt or hash is missing or damaged.");
    if (!isValidJson(req.body, '{')) return errorReply(400, "Progress must be a JSON object.");

    Student* old = db_.findStudent(s.username);
    s.created = readNumber(req, "created", old ? old->created : nowMillis(), 0, nowMillis() + 24LL * 3600 * 1000);
    s.summary = summaryFromQuery(req, old ? old->summary : Summary());
    sessions_.removeUser(s.username, Role::Student);
    return db_.addStudent(s, req.body) ? okReply() : errorReply(500, "Could not save the student.");
}

Response Api::adminEraseAll(const Request& req) {
    if (!isAdmin(req)) return errorReply(403, "Admin only.");
    for (const Student& s : db_.students()) sessions_.removeUser(s.username, Role::Student);
    return db_.removeAllStudents() ? okReply() : errorReply(500, "Could not erase the data.");
}

// Same format as the browser-only version's full backup, so either version can restore it.
Response Api::adminBackup(const Request& req) {
    if (!isAdmin(req)) return errorReply(403, "Admin only.");
    std::string users = "{";
    bool first = true;
    for (const Student& s : db_.students()) {
        users += (first ? "" : ",") + jsonString(s.username) + ":" + withPassword(progressOrDefault(s), s);
        first = false;
    }
    return jsonReply(200, "{\"version\":2,\"users\":" + users + "},\"current\":null,\"custom\":" + db_.readCustom() + "}");
}

// Serves the website's own files. Only index.html and files directly inside css/ and js/ are allowed,
// so the data folder, the server's source code and anything outside the project can never be downloaded.
Response Api::serveStatic(const Request& req) {
    if (req.method != "GET" && req.method != "HEAD") return errorReply(405, "Method not allowed.");
    std::string path = req.path == "/" ? "/index.html" : req.path;

    bool allowed = path == "/index.html";
    for (const std::string folder : {"/css/", "/js/"}) {
        if (path.compare(0, folder.size(), folder) != 0) continue;
        const std::string file = path.substr(folder.size());
        allowed = !file.empty() && file[0] != '.' && file.find("..") == std::string::npos &&
                  std::all_of(file.begin(), file.end(), [](char c) { return std::isalnum(static_cast<unsigned char>(c)) || c == '.' || c == '_' || c == '-'; });
    }
    if (!allowed) return errorReply(404, "Not found.");

    std::ifstream in(webRoot_ + path, std::ios::binary);
    if (!in) return errorReply(404, "Not found.");
    std::ostringstream content;
    content << in.rdbuf();

    Response res;
    res.body = content.str();
    if (endsWith(path, ".html")) res.contentType = "text/html; charset=utf-8";
    else if (endsWith(path, ".css")) res.contentType = "text/css; charset=utf-8";
    else if (endsWith(path, ".js")) res.contentType = "text/javascript; charset=utf-8";
    else res.contentType = "application/octet-stream";
    res.headers.push_back("Cache-Control: no-cache");
    return res;
}
