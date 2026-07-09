#!/usr/bin/env bash

# AI Career Copilot - CLI Test Suite Runner
GREEN="\033[0;32m"
RED="\033[0;31m"
CYAN="\033[0;36m"
YELLOW="\033[0;33m"
MAGENTA="\033[0;35m"
BOLD="\033[1m"
RESET="\033[0m"

clear
echo -e "${MAGENTA}${BOLD}================================================================================${RESET}"
echo -e "${CYAN}${BOLD}                    AI CAREER COPILOT - TEST SUITE RUNNER                       ${RESET}"
echo -e "${MAGENTA}${BOLD}================================================================================${RESET}"
echo ""

echo -e "${YELLOW}${BOLD}[*] Starting End-to-End Test Suite...${RESET}"
python3 -m unittest tests/test_cli_e2e.py -v
E2E_EXIT_CODE=$?

echo ""
echo -e "${YELLOW}${BOLD}[*] Starting Subcommand Unit Test Suite...${RESET}"
python3 -m unittest tests/test_cli_commands.py -v
UNIT_EXIT_CODE=$?

echo ""
if [ $E2E_EXIT_CODE -eq 0 ] && [ $UNIT_EXIT_CODE -eq 0 ]; then
    echo -e "${GREEN}${BOLD}[✔] All end-to-end and unit CLI functionality test cases passed successfully!${RESET}"
    TEST_EXIT_CODE=0
else
    echo -e "${RED}${BOLD}[✘] Some test cases failed. Please inspect the logs above to debug.${RESET}"
    TEST_EXIT_CODE=1
fi
echo -e "${MAGENTA}${BOLD}================================================================================${RESET}"

exit $TEST_EXIT_CODE
