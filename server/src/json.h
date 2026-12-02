// Small JSON helpers. The server stores each student's progress as a JSON text it does not need to
// understand, so it only has to (1) check that incoming text really is JSON and (2) write strings safely.
// Written with help from Claude (Anthropic's AI assistant); see "Credits" in README.md.
#pragma once
#include <string>

// `text` wrapped in double quotes, with quotes, backslashes and control characters escaped.
std::string jsonString(const std::string& text);

// True when `text` is one complete, valid JSON value. When `requiredStart` is '{' or '[',
// the value must also be an object or an array.
bool isValidJson(const std::string& text, char requiredStart = 0);
