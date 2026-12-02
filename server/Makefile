# Build the SAT Prep server and its tests (macOS or Linux; on Windows use WSL).
#   make         build ./sat-server
#   make run     build and start it
#   make test    build and run the unit tests, then the API tests

CXX ?= c++
CXXFLAGS ?= -std=c++17 -O2 -Wall -Wextra -pedantic

LIB_SOURCES = src/api.cpp src/auth.cpp src/database.cpp src/http.cpp src/json.cpp src/sha256.cpp
HEADERS = $(wildcard src/*.h)

sat-server: src/main.cpp $(LIB_SOURCES) $(HEADERS)
	$(CXX) $(CXXFLAGS) -o $@ src/main.cpp $(LIB_SOURCES)

unit-tests: tests/unit_tests.cpp $(LIB_SOURCES) $(HEADERS)
	$(CXX) $(CXXFLAGS) -Isrc -o $@ tests/unit_tests.cpp $(LIB_SOURCES)

run: sat-server
	./sat-server

test: unit-tests sat-server
	./unit-tests
	./tests/api_tests.sh

clean:
	rm -f sat-server unit-tests

.PHONY: run test clean
