// Written with help from Claude (Anthropic's AI assistant); see "Credits" in README.md.
#include "http.h"

#include <arpa/inet.h>
#include <netinet/in.h>
#include <sys/socket.h>
#include <sys/time.h>
#include <unistd.h>

#include <cctype>
#include <csignal>
#include <cstdio>
#include <sstream>

std::string Request::param(const std::string& name) const {
    auto it = query.find(name);
    return it == query.end() ? "" : it->second;
}

Fields Request::form() const { return parseUrlEncoded(body); }

std::string urlDecode(const std::string& text) {
    std::string out;
    for (size_t i = 0; i < text.size(); i++) {
        const char c = text[i];
        if (c == '+') {
            out += ' ';
        } else if (c == '%' && i + 2 < text.size() && std::isxdigit(static_cast<unsigned char>(text[i + 1])) &&
                   std::isxdigit(static_cast<unsigned char>(text[i + 2]))) {
            out += static_cast<char>(std::stoi(text.substr(i + 1, 2), nullptr, 16));
            i += 2;
        } else {
            out += c;
        }
    }
    return out;
}

Fields parseUrlEncoded(const std::string& text) {
    Fields fields;
    std::istringstream in(text);
    std::string pair;
    while (std::getline(in, pair, '&')) {
        if (pair.empty()) continue;
        const size_t eq = pair.find('=');
        if (eq == std::string::npos) fields[urlDecode(pair)] = "";
        else fields[urlDecode(pair.substr(0, eq))] = urlDecode(pair.substr(eq + 1));
    }
    return fields;
}

Fields parseCookies(const std::string& header) {
    Fields cookies;
    std::istringstream in(header);
    std::string part;
    while (std::getline(in, part, ';')) {
        const size_t start = part.find_first_not_of(' ');
        if (start == std::string::npos) continue;
        part = part.substr(start);
        const size_t eq = part.find('=');
        if (eq != std::string::npos) cookies[part.substr(0, eq)] = part.substr(eq + 1);
    }
    return cookies;
}

bool parseRequestHead(const std::string& head, Request& request) {
    std::istringstream in(head);
    std::string line;
    if (!std::getline(in, line)) return false;
    if (!line.empty() && line.back() == '\r') line.pop_back();

    // Request line: METHOD /path?query HTTP/1.1
    std::istringstream first(line);
    std::string target, version;
    if (!(first >> request.method >> target >> version)) return false;
    if (version.compare(0, 5, "HTTP/") != 0 || target.empty() || target[0] != '/') return false;
    const size_t q = target.find('?');
    request.path = urlDecode(target.substr(0, q));
    if (q != std::string::npos) request.query = parseUrlEncoded(target.substr(q + 1));

    // Headers: "Name: value"
    while (std::getline(in, line)) {
        if (!line.empty() && line.back() == '\r') line.pop_back();
        if (line.empty()) break;
        const size_t colon = line.find(':');
        if (colon == std::string::npos) return false;
        std::string name = line.substr(0, colon);
        for (char& c : name) c = static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
        const size_t valueStart = line.find_first_not_of(' ', colon + 1);
        request.headers[name] = valueStart == std::string::npos ? "" : line.substr(valueStart);
    }
    auto cookie = request.headers.find("cookie");
    if (cookie != request.headers.end()) request.cookies = parseCookies(cookie->second);
    return true;
}

std::string statusText(int status) {
    switch (status) {
        case 200: return "OK";
        case 400: return "Bad Request";
        case 401: return "Unauthorized";
        case 403: return "Forbidden";
        case 404: return "Not Found";
        case 405: return "Method Not Allowed";
        case 409: return "Conflict";
        case 413: return "Payload Too Large";
        case 429: return "Too Many Requests";
        case 431: return "Request Header Fields Too Large";
        case 500: return "Internal Server Error";
        default: return "Unknown";
    }
}

namespace {

void sendAll(int fd, const std::string& data) {
    size_t sent = 0;
    while (sent < data.size()) {
        const ssize_t n = send(fd, data.data() + sent, data.size() - sent, 0);
        if (n <= 0) return;  // the browser went away
        sent += static_cast<size_t>(n);
    }
}

void sendResponse(int fd, const Response& res) {
    std::ostringstream out;
    out << "HTTP/1.1 " << res.status << ' ' << statusText(res.status) << "\r\n"
        << "Content-Type: " << res.contentType << "\r\n"
        << "Content-Length: " << res.body.size() << "\r\n"
        << "X-Content-Type-Options: nosniff\r\n"
        << "Connection: close\r\n";
    for (const std::string& h : res.headers) out << h << "\r\n";
    out << "\r\n";
    sendAll(fd, out.str() + res.body);
}

Response errorResponse(int status, const std::string& message) {
    Response res;
    res.status = status;
    res.body = "{\"error\":\"" + message + "\"}";
    return res;
}

// Reads one request from the socket. Returns 0 on success, or an HTTP status code for a bad request.
int readRequest(int fd, Request& request) {
    std::string data;
    char buf[8192];
    size_t headEnd;
    while ((headEnd = data.find("\r\n\r\n")) == std::string::npos) {
        if (data.size() > MAX_HEADER_BYTES) return 431;
        const ssize_t n = recv(fd, buf, sizeof buf, 0);
        if (n <= 0) return -1;  // closed or timed out: nothing to answer
        data.append(buf, static_cast<size_t>(n));
    }
    if (!parseRequestHead(data.substr(0, headEnd + 2), request)) return 400;

    size_t length = 0;
    auto it = request.headers.find("content-length");
    if (it != request.headers.end()) {
        try {
            const long long value = std::stoll(it->second);
            if (value < 0) return 400;
            length = static_cast<size_t>(value);
        } catch (...) {
            return 400;
        }
    }
    if (length > MAX_BODY_BYTES) return 413;

    request.body = data.substr(headEnd + 4);
    while (request.body.size() < length) {
        const ssize_t n = recv(fd, buf, sizeof buf, 0);
        if (n <= 0) return -1;
        request.body.append(buf, static_cast<size_t>(n));
    }
    request.body.resize(length);
    return 0;
}

}  // namespace

int runServer(const std::string& host, int port, const Handler& handler) {
    std::signal(SIGPIPE, SIG_IGN);  // a browser closing early must not stop the server

    const int listener = socket(AF_INET, SOCK_STREAM, 0);
    if (listener < 0) {
        std::perror("socket");
        return 1;
    }
    const int yes = 1;
    setsockopt(listener, SOL_SOCKET, SO_REUSEADDR, &yes, sizeof yes);

    sockaddr_in addr{};
    addr.sin_family = AF_INET;
    addr.sin_port = htons(static_cast<uint16_t>(port));
    if (inet_pton(AF_INET, host.c_str(), &addr.sin_addr) != 1) {
        std::fprintf(stderr, "Not a valid IPv4 address: %s\n", host.c_str());
        return 1;
    }
    if (bind(listener, reinterpret_cast<sockaddr*>(&addr), sizeof addr) < 0) {
        std::perror("bind (is the port already in use?)");
        return 1;
    }
    if (listen(listener, 32) < 0) {
        std::perror("listen");
        return 1;
    }

    while (true) {
        const int client = accept(listener, nullptr, nullptr);
        if (client < 0) continue;

        // A slow or stuck browser must not freeze the server: give up on it after 10 seconds.
        timeval timeout{10, 0};
        setsockopt(client, SOL_SOCKET, SO_RCVTIMEO, &timeout, sizeof timeout);
        setsockopt(client, SOL_SOCKET, SO_SNDTIMEO, &timeout, sizeof timeout);

        Request request;
        const int problem = readRequest(client, request);
        if (problem > 0) {
            sendResponse(client, errorResponse(problem, statusText(problem)));
        } else if (problem == 0) {
            Response res;
            try {
                res = handler(request);
            } catch (const std::exception& e) {
                std::fprintf(stderr, "Error while handling %s %s: %s\n", request.method.c_str(), request.path.c_str(), e.what());
                res = errorResponse(500, "Server error");
            }
            sendResponse(client, res);
        }
        close(client);
    }
}
