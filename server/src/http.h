// A small HTTP/1.1 server on top of operating-system sockets: it reads one request, passes it to a
// handler function, sends the reply and closes the connection. One request is handled at a time.
// Written with help from Claude (Anthropic's AI assistant); see "Credits" in README.md.
#pragma once
#include <functional>
#include <map>
#include <string>
#include <vector>

using Fields = std::map<std::string, std::string>;

struct Request {
    std::string method;  // GET, POST, PUT, DELETE
    std::string path;    // e.g. /api/login (without the ?query part)
    Fields query;        // values after ? in the address
    Fields headers;      // header names in lowercase
    Fields cookies;
    std::string body;

    // Value of a query field, or "" when it is missing.
    std::string param(const std::string& name) const;
    // Fields of a form body (application/x-www-form-urlencoded).
    Fields form() const;
};

struct Response {
    int status = 200;
    std::string contentType = "application/json; charset=utf-8";
    std::string body;
    std::vector<std::string> headers;  // extra header lines, e.g. "Set-Cookie: ..."
};

using Handler = std::function<Response(const Request&)>;

const size_t MAX_HEADER_BYTES = 16 * 1024;
const size_t MAX_BODY_BYTES = 8 * 1024 * 1024;

// Decodes %41 -> 'A' and '+' -> ' ' as in web addresses and form bodies.
std::string urlDecode(const std::string& text);
// "a=1&b=two" -> {a: "1", b: "two"}
Fields parseUrlEncoded(const std::string& text);
// "sid=abc; theme=dark" -> {sid: "abc", theme: "dark"}
Fields parseCookies(const std::string& header);
// Parses the request line and headers (everything before the blank line). Returns false if malformed.
bool parseRequestHead(const std::string& head, Request& request);
std::string statusText(int status);

// Listens on host:port and calls `handler` for every request until the program is stopped.
// Returns a non-zero exit code if the port cannot be opened.
int runServer(const std::string& host, int port, const Handler& handler);
