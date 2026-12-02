// The website's API: sign up, log in, save progress, leaderboard and the admin actions.
// Every check that decides who may do what happens here, on the server, not in the browser.
// Written with help from Claude (Anthropic's AI assistant); see "Credits" in README.md.
#pragma once
#include <string>
#include <vector>

#include "auth.h"
#include "database.h"
#include "http.h"

class Api {
public:
    Api(Database& db, const std::string& webRoot);
    Response handle(const Request& request);

    // The leaderboard order: best total score, then R&W + Math, then accuracy, then name.
    static std::vector<Student> rankStudents(const std::vector<Student>& students);

private:
    Database& db_;
    std::string webRoot_;
    SessionStore sessions_;
    LoginLimiter limiter_;

    // Who is calling? (pointer to the student, or nullptr when not logged in as a student)
    Student* currentStudent(const Request& request);
    bool isAdmin(const Request& request);

    Response route(const Request& request);
    Response state(const Request& request);
    Response signUp(const Request& request);
    Response logIn(const Request& request);
    Response logOut(const Request& request);
    Response saveMine(const Request& request);
    Response changeMyPassword(const Request& request);
    Response deleteMe(const Request& request);
    Response saveCustom(const Request& request);
    Response adminAccount(const Request& request);
    Response adminResetPassword(const Request& request);
    Response adminDeleteStudent(const Request& request);
    Response adminPutStudent(const Request& request);
    Response adminEraseAll(const Request& request);
    Response adminBackup(const Request& request);
    Response serveStatic(const Request& request);

    std::string progressOrDefault(const Student& student) const;
};
