// Written with help from Claude (Anthropic's AI assistant); see "Credits" in README.md.
#include "auth.h"

#include <cstdio>
#include <random>

#include "sha256.h"

std::string randomHex(int bytes) {
    std::random_device rd;  // reads from the operating system's secure random source
    std::string out;
    char buf[3];
    for (int i = 0; i < bytes; i++) {
        std::snprintf(buf, sizeof buf, "%02x", static_cast<unsigned>(rd() & 0xff));
        out += buf;
    }
    return out;
}

std::string hashPassword(const std::string& password, const std::string& salt) {
    std::string h = sha256Hex(salt + ":" + password);
    for (int i = 0; i < 2000; i++) h = sha256Hex(h + salt);  // repeat to make guessing slower
    return h;
}

bool checkPassword(const std::string& password, const std::string& salt, const std::string& hash) {
    if (salt.empty() || hash.empty()) return false;
    return hashPassword(password, salt) == hash;
}

bool isValidUsername(const std::string& username) {
    if (username.size() < 3 || username.size() > 20) return false;
    for (size_t i = 0; i < username.size(); i++) {
        const char c = username[i];
        const bool letterOrDigit = (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9');
        if (i == 0 && !letterOrDigit) return false;  // no leading dot, so it is always a safe file name
        if (!letterOrDigit && c != '.' && c != '_' && c != '-') return false;
    }
    return true;
}

std::string passwordProblem(const std::string& password) {
    if (password.size() < static_cast<size_t>(MIN_PASSWORD))
        return "Password must be at least " + std::to_string(MIN_PASSWORD) + " characters.";
    if (password.size() > 200) return "Password is too long.";
    return "";
}

bool isHex(const std::string& text, size_t length) {
    if (text.size() != length) return false;
    for (char c : text)
        if (!((c >= '0' && c <= '9') || (c >= 'a' && c <= 'f'))) return false;
    return true;
}

// ---------- Sessions ----------
std::string SessionStore::create(const std::string& username, Role role, long long now, long long lifetimeSeconds) {
    const std::string token = randomHex(32);
    sessions_[token] = Session{username, role, now + lifetimeSeconds};
    return token;
}

const Session* SessionStore::find(const std::string& token, Role role, long long now) {
    auto it = sessions_.find(token);
    if (it == sessions_.end()) return nullptr;
    if (it->second.expires < now) {  // expired: forget it
        sessions_.erase(it);
        return nullptr;
    }
    if (it->second.role != role) return nullptr;
    return &it->second;
}

void SessionStore::remove(const std::string& token) { sessions_.erase(token); }

void SessionStore::removeUser(const std::string& username, Role role) {
    for (auto it = sessions_.begin(); it != sessions_.end();) {
        if (it->second.username == username && it->second.role == role) it = sessions_.erase(it);
        else ++it;
    }
}

void SessionStore::renameUser(const std::string& oldName, const std::string& newName, Role role) {
    for (auto& entry : sessions_)
        if (entry.second.username == oldName && entry.second.role == role) entry.second.username = newName;
}

// ---------- Wrong-password limit ----------
int LoginLimiter::secondsLocked(const std::string& username, long long now) const {
    auto it = entries_.find(username);
    if (it == entries_.end() || it->second.lockedUntil <= now) return 0;
    return static_cast<int>(it->second.lockedUntil - now);
}

void LoginLimiter::recordFailure(const std::string& username, long long now) {
    Entry& e = entries_[username];
    e.failures++;
    if (e.failures >= MAX_FAILURES) {
        e.lockedUntil = now + LOCK_SECONDS;
        e.failures = 0;
    }
}

void LoginLimiter::recordSuccess(const std::string& username) { entries_.erase(username); }
