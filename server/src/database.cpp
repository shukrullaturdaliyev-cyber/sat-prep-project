// Written with help from Claude (Anthropic's AI assistant); see "Credits" in README.md.
#include "database.h"

#include <cstdio>
#include <filesystem>
#include <fstream>
#include <sstream>

namespace fs = std::filesystem;

namespace {

// Splits one line of students.txt at its tab characters.
std::vector<std::string> splitTabs(const std::string& line) {
    std::vector<std::string> parts;
    std::string field;
    std::istringstream in(line);
    while (std::getline(in, field, '\t')) parts.push_back(field);
    return parts;
}

// Reads a number field; a damaged or missing field becomes `fallback` instead of stopping the server.
long long toNumber(const std::vector<std::string>& parts, size_t index, long long fallback) {
    if (index >= parts.size()) return fallback;
    try {
        return std::stoll(parts[index]);
    } catch (...) {
        return fallback;
    }
}

}  // namespace

Database::Database(const std::string& folder) : folder_(folder) {}

bool Database::readFile(const std::string& filePath, std::string& content) {
    std::ifstream in(filePath, std::ios::binary);
    if (!in) return false;
    std::ostringstream buf;
    buf << in.rdbuf();
    content = buf.str();
    return true;
}

bool Database::writeFileSafely(const std::string& filePath, const std::string& content) {
    const std::string temp = filePath + ".tmp";
    {
        std::ofstream out(temp, std::ios::binary | std::ios::trunc);
        if (!out) return false;
        out << content;
        if (!out) return false;
    }  // the file is closed here
    std::error_code ec;
    fs::rename(temp, filePath, ec);
    return !ec;
}

bool Database::load(std::string& error) {
    std::error_code ec;
    fs::create_directories(folder_ + "/progress", ec);
    if (ec) {
        error = "Cannot create the data folder " + folder_ + ": " + ec.message();
        return false;
    }

    students_.clear();
    std::ifstream in(path("students.txt"));
    std::string line;
    int lineNumber = 0;
    while (std::getline(in, line)) {  // a missing file simply means "no students yet"
        lineNumber++;
        if (line.empty() || line[0] == '#') continue;  // comment or blank line
        const std::vector<std::string> p = splitTabs(line);
        if (p.size() < 5) {
            std::fprintf(stderr, "students.txt line %d is damaged; skipped.\n", lineNumber);
            continue;
        }
        Student s;
        s.username = p[0];
        s.name = p[1];
        s.salt = p[2];
        s.hash = p[3];
        s.created = toNumber(p, 4, 0);
        s.summary.bestTotal = static_cast<int>(toNumber(p, 5, -1));
        s.summary.bestRW = static_cast<int>(toNumber(p, 6, -1));
        s.summary.bestMath = static_cast<int>(toNumber(p, 7, -1));
        s.summary.tests = static_cast<int>(toNumber(p, 8, 0));
        s.summary.answered = static_cast<int>(toNumber(p, 9, 0));
        s.summary.accuracy = static_cast<int>(toNumber(p, 10, 0));
        s.summary.solved = static_cast<int>(toNumber(p, 11, 0));
        s.summary.streak = static_cast<int>(toNumber(p, 12, 0));
        s.summary.lastActive = toNumber(p, 13, 0);
        students_.push_back(s);
    }

    admin = AdminAccount();
    std::ifstream adminIn(path("admin.txt"));
    while (std::getline(adminIn, line)) {
        if (line.empty() || line[0] == '#') continue;
        const std::vector<std::string> p = splitTabs(line);
        if (p.size() >= 3) admin = AdminAccount{p[0], p[1], p[2]};
        break;
    }
    return true;
}

Student* Database::findStudent(const std::string& username) {
    for (Student& s : students_)
        if (s.username == username) return &s;
    return nullptr;
}

bool Database::addStudent(const Student& student, const std::string& progressJson) {
    Student* existing = findStudent(student.username);
    if (existing) *existing = student;  // used by backup restore: replace the old record
    else students_.push_back(student);
    return writeProgress(student.username, progressJson) && saveStudents();
}

bool Database::removeStudent(const std::string& username) {
    for (size_t i = 0; i < students_.size(); i++) {
        if (students_[i].username == username) {
            students_.erase(students_.begin() + static_cast<long>(i));
            std::error_code ec;
            fs::remove(progressPath(username), ec);
            return saveStudents();
        }
    }
    return false;
}

bool Database::removeAllStudents() {
    for (const Student& s : students_) {
        std::error_code ec;
        fs::remove(progressPath(s.username), ec);
    }
    students_.clear();
    return saveStudents() && writeCustom("[]");
}

bool Database::saveStudents() {
    std::ostringstream out;
    out << "# username\tname\tsalt\thash\tcreated\tbestTotal\tbestRW\tbestMath\ttests\tanswered\taccuracy\tsolved\tstreak\tlastActive\n";
    for (const Student& s : students_) {
        const Summary& m = s.summary;
        out << s.username << '\t' << s.name << '\t' << s.salt << '\t' << s.hash << '\t' << s.created << '\t'
            << m.bestTotal << '\t' << m.bestRW << '\t' << m.bestMath << '\t' << m.tests << '\t' << m.answered << '\t'
            << m.accuracy << '\t' << m.solved << '\t' << m.streak << '\t' << m.lastActive << '\n';
    }
    return writeFileSafely(path("students.txt"), out.str());
}

std::string Database::readProgress(const std::string& username) const {
    std::string content;
    return readFile(progressPath(username), content) ? content : "";
}

bool Database::writeProgress(const std::string& username, const std::string& json) {
    return writeFileSafely(progressPath(username), json);
}

std::string Database::readCustom() const {
    std::string content;
    return readFile(path("custom.json"), content) && !content.empty() ? content : "[]";
}

bool Database::writeCustom(const std::string& json) { return writeFileSafely(path("custom.json"), json); }

bool Database::saveAdmin() {
    return writeFileSafely(path("admin.txt"), "# username\tsalt\thash\n" + admin.username + '\t' + admin.salt + '\t' + admin.hash + '\n');
}

std::string Database::cleanName(const std::string& name) {
    std::string out;
    for (unsigned char c : name)
        out += (c < 0x20 || c == 0x7f) ? ' ' : static_cast<char>(c);  // tabs and line breaks become spaces
    const size_t first = out.find_first_not_of(' ');
    if (first == std::string::npos) return "";
    out = out.substr(first, out.find_last_not_of(' ') - first + 1);
    if (out.size() > 40) {
        out.resize(40);
        // Don't cut a multi-byte UTF-8 letter (such as ў or ғ) in half:
        // find where the last letter starts and drop it if not all of its bytes fit.
        size_t start = out.size() - 1;
        while (start > 0 && (static_cast<unsigned char>(out[start]) & 0xC0) == 0x80) start--;
        const unsigned char lead = static_cast<unsigned char>(out[start]);
        const size_t needed = lead < 0x80 ? 1 : (lead >> 5) == 0x6 ? 2 : (lead >> 4) == 0xE ? 3 : 4;
        if (out.size() - start < needed) out.resize(start);
    }
    return out;
}
