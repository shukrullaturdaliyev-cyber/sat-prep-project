// Written with help from Claude (Anthropic's AI assistant); see "Credits" in README.md.
#include "json.h"

#include <cctype>
#include <cstdio>
#include <cstring>

std::string jsonString(const std::string& text) {
    std::string out = "\"";
    for (unsigned char c : text) {
        switch (c) {
            case '"': out += "\\\""; break;
            case '\\': out += "\\\\"; break;
            case '\n': out += "\\n"; break;
            case '\r': out += "\\r"; break;
            case '\t': out += "\\t"; break;
            default:
                if (c < 0x20) {
                    char buf[8];
                    std::snprintf(buf, sizeof buf, "\\u%04x", c);
                    out += buf;
                } else {
                    out += static_cast<char>(c);
                }
        }
    }
    return out + "\"";
}

namespace {

// A recursive-descent checker: each function reads one kind of JSON value starting at `pos`
// and moves `pos` past it, or returns false if the text is not valid there.
class JsonChecker {
public:
    explicit JsonChecker(const std::string& text) : s_(text) {}

    bool checkAll(char requiredStart) {
        skipSpace();
        if (requiredStart && (pos_ >= s_.size() || s_[pos_] != requiredStart)) return false;
        if (!value(0)) return false;
        skipSpace();
        return pos_ == s_.size();  // nothing may follow the value
    }

private:
    static const int MAX_DEPTH = 200;  // stops very deep nesting from exhausting the stack
    const std::string& s_;
    size_t pos_ = 0;

    void skipSpace() {
        while (pos_ < s_.size() && (s_[pos_] == ' ' || s_[pos_] == '\n' || s_[pos_] == '\r' || s_[pos_] == '\t')) pos_++;
    }
    bool literal(const char* word) {
        const size_t n = std::strlen(word);
        if (s_.compare(pos_, n, word) != 0) return false;
        pos_ += n;
        return true;
    }
    bool value(int depth) {
        if (depth > MAX_DEPTH) return false;
        skipSpace();
        if (pos_ >= s_.size()) return false;
        const char c = s_[pos_];
        if (c == '{') return object(depth);
        if (c == '[') return array(depth);
        if (c == '"') return string();
        if (c == 't') return literal("true");
        if (c == 'f') return literal("false");
        if (c == 'n') return literal("null");
        return number();
    }
    bool object(int depth) {
        pos_++;  // '{'
        skipSpace();
        if (pos_ < s_.size() && s_[pos_] == '}') { pos_++; return true; }
        while (true) {
            skipSpace();
            if (pos_ >= s_.size() || s_[pos_] != '"' || !string()) return false;  // key
            skipSpace();
            if (pos_ >= s_.size() || s_[pos_] != ':') return false;
            pos_++;
            if (!value(depth + 1)) return false;
            skipSpace();
            if (pos_ >= s_.size()) return false;
            if (s_[pos_] == ',') { pos_++; continue; }
            if (s_[pos_] == '}') { pos_++; return true; }
            return false;
        }
    }
    bool array(int depth) {
        pos_++;  // '['
        skipSpace();
        if (pos_ < s_.size() && s_[pos_] == ']') { pos_++; return true; }
        while (true) {
            if (!value(depth + 1)) return false;
            skipSpace();
            if (pos_ >= s_.size()) return false;
            if (s_[pos_] == ',') { pos_++; continue; }
            if (s_[pos_] == ']') { pos_++; return true; }
            return false;
        }
    }
    bool string() {
        pos_++;  // opening quote
        while (pos_ < s_.size()) {
            const unsigned char c = s_[pos_++];
            if (c == '"') return true;
            if (c < 0x20) return false;  // raw control characters are not allowed inside strings
            if (c == '\\') {
                if (pos_ >= s_.size()) return false;
                const char e = s_[pos_++];
                if (e == 'u') {
                    for (int i = 0; i < 4; i++, pos_++)
                        if (pos_ >= s_.size() || !std::isxdigit(static_cast<unsigned char>(s_[pos_]))) return false;
                } else if (!std::strchr("\"\\/bfnrt", e)) {
                    return false;
                }
            }
        }
        return false;  // no closing quote
    }
    bool digits() {
        const size_t start = pos_;
        while (pos_ < s_.size() && s_[pos_] >= '0' && s_[pos_] <= '9') pos_++;
        return pos_ > start;
    }
    bool number() {
        if (pos_ < s_.size() && s_[pos_] == '-') pos_++;
        if (!digits()) return false;
        if (pos_ < s_.size() && s_[pos_] == '.') { pos_++; if (!digits()) return false; }
        if (pos_ < s_.size() && (s_[pos_] == 'e' || s_[pos_] == 'E')) {
            pos_++;
            if (pos_ < s_.size() && (s_[pos_] == '+' || s_[pos_] == '-')) pos_++;
            if (!digits()) return false;
        }
        return true;
    }
};

}  // namespace

bool isValidJson(const std::string& text, char requiredStart) {
    JsonChecker checker(text);
    return checker.checkAll(requiredStart);
}
