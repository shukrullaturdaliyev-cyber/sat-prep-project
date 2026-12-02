// SHA-256 hash function (FIPS 180-4).
// Written with help from Claude (Anthropic's AI assistant); see "Credits" in README.md.
#pragma once
#include <string>

// Returns the SHA-256 digest of `text` (its UTF-8 bytes) as 64 lowercase hex characters.
std::string sha256Hex(const std::string& text);
