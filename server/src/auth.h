// Passwords, usernames, login sessions and a limit on wrong-password attempts.
// Written with help from Claude (Anthropic's AI assistant); see "Credits" in README.md.
#pragma once
#include <map>
#include <string>

const int MIN_PASSWORD = 6;

// Random bytes from the operating system, as hex (2 characters per byte).
std::string randomHex(int bytes);

// Salted, iterated SHA-256. Gives exactly the same result as hashPassword() in js/util.js,
// so accounts and backups made by the browser-only version keep working on the server.
std::string hashPassword(const std::string& password, const std::string& salt);
bool checkPassword(const std::string& password, const std::string& salt, const std::string& hash);

// 3–20 characters: lowercase letters, digits, dot, dash or underscore, starting with a letter or digit.
bool isValidUsername(const std::string& username);
// Returns "" when the password is acceptable, otherwise a message for the user.
std::string passwordProblem(const std::string& password);
// True for a string of exactly `length` lowercase hex digits (used to check imported salts and hashes).
bool isHex(const std::string& text, size_t length);

enum class Role { Student, Admin };

struct Session {
    std::string username;
    Role role;
    long long expires;  // Unix time in seconds
};

// Logged-in sessions, kept in memory: a random token (sent to the browser as a cookie) -> who is logged in.
// Restarting the server logs everyone out.
class SessionStore {
public:
    std::string create(const std::string& username, Role role, long long now, long long lifetimeSeconds);
    // Returns a pointer to the session, or nullptr when the token is unknown, expired or for another role.
    const Session* find(const std::string& token, Role role, long long now);
    void remove(const std::string& token);
    void removeUser(const std::string& username, Role role);  // e.g. after a password reset
    void renameUser(const std::string& oldName, const std::string& newName, Role role);

private:
    std::map<std::string, Session> sessions_;
};

// After MAX_FAILURES wrong passwords for one username, further attempts are refused for LOCK_SECONDS.
class LoginLimiter {
public:
    static const int MAX_FAILURES = 5;
    static const int LOCK_SECONDS = 30;
    // Seconds the user still has to wait, or 0 when they may try.
    int secondsLocked(const std::string& username, long long now) const;
    void recordFailure(const std::string& username, long long now);
    void recordSuccess(const std::string& username);

private:
    struct Entry {
        int failures = 0;
        long long lockedUntil = 0;
    };
    std::map<std::string, Entry> entries_;
};
