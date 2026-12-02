// SAT Prep server: serves the website and keeps every account and result in the data folder.
//
//   ./sat-server                 start on http://127.0.0.1:8080
//   ./sat-server --set-admin     create or replace the admin account (asks for username and password)
//   ./sat-server --port 9000 --host 0.0.0.0 --web .. --data data
//
// Written with help from Claude (Anthropic's AI assistant); see "Credits" in README.md.
#include <termios.h>
#include <unistd.h>

#include <cctype>
#include <cstdio>
#include <cstring>
#include <fstream>
#include <iostream>
#include <string>

#include "api.h"
#include "auth.h"
#include "database.h"
#include "http.h"

namespace {

struct Options {
    std::string host = "127.0.0.1";
    int port = 8080;
    std::string webRoot = "..";  // the folder with index.html (the project folder, one level up from server/)
    std::string dataDir = "data";
    bool setAdmin = false;
    bool help = false;
};

void printUsage() {
    std::cout << "Usage: sat-server [--port N] [--host ADDRESS] [--web FOLDER] [--data FOLDER] [--set-admin]\n"
                 "  --port N        port to listen on (default 8080)\n"
                 "  --host ADDRESS  127.0.0.1 = this computer only (default); 0.0.0.0 = other devices on the network too\n"
                 "  --web FOLDER    folder that contains index.html (default ..)\n"
                 "  --data FOLDER   where accounts and results are saved (default data)\n"
                 "  --set-admin     create or change the admin account, then exit\n";
}

// Returns false (and prints why) when an argument is wrong.
bool parseOptions(int argc, char* argv[], Options& opt) {
    for (int i = 1; i < argc; i++) {
        const std::string arg = argv[i];
        const bool hasValue = i + 1 < argc;
        if (arg == "--set-admin") opt.setAdmin = true;
        else if (arg == "--help" || arg == "-h") opt.help = true;
        else if (arg == "--host" && hasValue) opt.host = argv[++i];
        else if (arg == "--web" && hasValue) opt.webRoot = argv[++i];
        else if (arg == "--data" && hasValue) opt.dataDir = argv[++i];
        else if (arg == "--port" && hasValue) {
            try {
                size_t used = 0;
                const std::string text = argv[++i];
                opt.port = std::stoi(text, &used);
                if (used != text.size() || opt.port < 1 || opt.port > 65535) throw std::out_of_range("port");
            } catch (...) {
                std::cerr << "The port must be a number from 1 to 65535.\n";
                return false;
            }
        } else {
            std::cerr << "Unknown or incomplete option: " << arg << "\n";
            printUsage();
            return false;
        }
    }
    return true;
}

// Reads one line from the keyboard. With hidden = true the typed characters are not shown (for passwords).
// Returns false at end of input (Ctrl+D).
bool readLine(const std::string& prompt, std::string& line, bool hidden) {
    std::cout << prompt << std::flush;
    termios saved{};
    const bool terminal = hidden && isatty(STDIN_FILENO) && tcgetattr(STDIN_FILENO, &saved) == 0;
    if (terminal) {
        termios quiet = saved;
        quiet.c_lflag &= ~static_cast<tcflag_t>(ECHO);
        tcsetattr(STDIN_FILENO, TCSANOW, &quiet);
    }
    const bool ok = static_cast<bool>(std::getline(std::cin, line));
    if (terminal) {
        tcsetattr(STDIN_FILENO, TCSANOW, &saved);
        std::cout << "\n";
    }
    return ok;
}

// Asks for the admin username and password until both are valid, then saves them.
int setAdmin(Database& db) {
    std::cout << "Set up the admin account (the teacher's login for the Admin Panel).\n";
    std::string username;
    while (true) {
        if (!readLine("Admin username: ", username, false)) return 1;
        for (char& c : username) c = static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
        if (!isValidUsername(username)) {
            std::cout << "  Use 3-20 characters: letters, numbers, dot, dash or underscore, starting with a letter or number.\n";
        } else if (db.findStudent(username)) {
            std::cout << "  A student already uses \"" << username << "\". Pick another name.\n";
        } else {
            break;
        }
    }
    std::string password, again;
    while (true) {
        if (!readLine("Password (not shown): ", password, true)) return 1;
        const std::string problem = passwordProblem(password);
        if (!problem.empty()) {
            std::cout << "  " << problem << "\n";
            continue;
        }
        if (!readLine("Repeat the password: ", again, true)) return 1;
        if (password != again) {
            std::cout << "  The two passwords don't match. Try again.\n";
            continue;
        }
        break;
    }
    db.admin.username = username;
    db.admin.salt = randomHex(16);
    db.admin.hash = hashPassword(password, db.admin.salt);
    if (!db.saveAdmin()) {
        std::cerr << "Could not write the admin file in the data folder.\n";
        return 1;
    }
    std::cout << "Admin account \"" << username << "\" saved.\n";
    return 0;
}

}  // namespace

int main(int argc, char* argv[]) {
    Options opt;
    if (!parseOptions(argc, argv, opt)) return 2;
    if (opt.help) {
        printUsage();
        return 0;
    }

    Database db(opt.dataDir);
    std::string error;
    if (!db.load(error)) {
        std::cerr << error << "\n";
        return 1;
    }
    if (opt.setAdmin) return setAdmin(db);

    if (!std::ifstream(opt.webRoot + "/index.html")) {
        std::cerr << "Cannot find index.html in \"" << opt.webRoot << "\". Run the server from the server/ folder, or pass --web <project folder>.\n";
        return 1;
    }

    std::cout << "SAT Prep server\n"
              << "  Students: " << db.students().size() << "  (data folder: " << opt.dataDir << ")\n";
    if (!db.admin.exists()) std::cout << "  No admin account yet: stop the server and run ./sat-server --set-admin\n";
    std::cout << "  Open http://" << (opt.host == "0.0.0.0" ? "localhost" : opt.host) << ":" << opt.port << " in a browser. Press Ctrl+C to stop.\n";

    Api api(db, opt.webRoot);
    return runServer(opt.host, opt.port, [&api](const Request& request) { return api.handle(request); });
}
