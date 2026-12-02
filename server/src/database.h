// The file database: every account, every student's progress and the teacher's questions, saved in
// plain files inside one data folder so they survive restarts and are shared by every browser.
//
//   data/students.txt         one line per student: username, name, password salt and hash, leaderboard numbers
//   data/progress/<user>.json  that student's attempts, Hard Files, goals... (written by the website)
//   data/custom.json           questions the teacher added in the Admin Panel
//   data/admin.txt             the admin account: username, salt and hash
//
// Written with help from Claude (Anthropic's AI assistant); see "Credits" in README.md.
#pragma once
#include <string>
#include <vector>

// Numbers shown on the leaderboard. The website works them out and sends them with each save.
struct Summary {
    int bestTotal = -1;  // -1 means "no score yet"
    int bestRW = -1;
    int bestMath = -1;
    int tests = 0;
    int answered = 0;
    int accuracy = 0;    // percent
    int solved = 0;      // Hard Files solved
    int streak = 0;      // days in a row
    long long lastActive = 0;  // milliseconds since 1970, as JavaScript's Date.now()
};

struct Student {
    std::string username;
    std::string name;
    std::string salt;
    std::string hash;
    long long created = 0;  // milliseconds since 1970
    Summary summary;
};

struct AdminAccount {
    std::string username;
    std::string salt;
    std::string hash;
    bool exists() const { return !username.empty() && !hash.empty(); }
};

class Database {
public:
    explicit Database(const std::string& folder);

    // Reads students.txt and admin.txt. Returns false and fills `error` when a file cannot be read.
    bool load(std::string& error);

    // ----- Students -----
    const std::vector<Student>& students() const { return students_; }
    Student* findStudent(const std::string& username);  // nullptr when there is no such student
    bool addStudent(const Student& student, const std::string& progressJson);
    bool removeStudent(const std::string& username);
    bool removeAllStudents();
    bool saveStudents();  // rewrites students.txt from memory

    std::string readProgress(const std::string& username) const;  // "" when the file is missing
    bool writeProgress(const std::string& username, const std::string& json);

    // ----- Teacher's questions -----
    std::string readCustom() const;  // "[]" when there are none yet
    bool writeCustom(const std::string& json);

    // ----- Admin -----
    AdminAccount admin;
    bool saveAdmin();

    // Removes tabs, line breaks and other control characters, trims spaces and limits the length,
    // so a name can be stored on one line of students.txt.
    static std::string cleanName(const std::string& name);

private:
    std::string folder_;
    std::vector<Student> students_;

    std::string path(const std::string& name) const { return folder_ + "/" + name; }
    std::string progressPath(const std::string& username) const { return folder_ + "/progress/" + username + ".json"; }
    // Writes to a temporary file first, then renames it, so a crash never leaves a half-written file.
    bool writeFileSafely(const std::string& filePath, const std::string& content);
    static bool readFile(const std::string& filePath, std::string& content);
};
