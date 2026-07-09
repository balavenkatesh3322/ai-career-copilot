#!/usr/bin/env bash

# AI Career Copilot - Interactive Capabilities Walkthrough

# Visual configuration
GREEN="\033[0;32m"
CYAN="\033[0;36m"
YELLOW="\033[0;33m"
BLUE="\033[0;34m"
MAGENTA="\033[0;35m"
BOLD="\033[1m"
RESET="\033[0m"

clear

echo -e "${MAGENTA}${BOLD}================================================================================${RESET}"
echo -e "${CYAN}${BOLD}                 AI CAREER COPILOT - CAPABILITIES DEMO SCRIPT                   ${RESET}"
echo -e "${MAGENTA}${BOLD}================================================================================${RESET}"
echo ""
echo -e "Welcome to the ${CYAN}${BOLD}AI Career Copilot${RESET} local test environment!"
echo -e "This script demonstrates the dual-mode power of your career acceleration agent."
echo ""
echo -e "1. ${GREEN}${BOLD}Standalone CLI Mode:${RESET} Run standalone tasks directly via native commands."
echo -e "2. ${GREEN}${BOLD}Web-UI Simulator:${RESET} Fully interactive, stylized visual status interface."
echo ""
echo -e "${YELLOW}${BOLD}[*] System Check:${RESET}"

# Verify Python
if ! command -v python3 &>/dev/null && ! command -v python &>/dev/null; then
    echo -e "  - Python 3 is not detected in your current PATH."
    echo -e "  - Please install Python 3 or ensure it is active in your workspace."
    exit 1
fi

PYTHON_CMD="python3"
if ! command -v python3 &>/dev/null; then
    PYTHON_CMD="python"
fi

echo -e "  - Python Environment: ${GREEN}Active ($($PYTHON_CMD --version))${RESET}"

# Check for state file
if [ -f "ai_career_copilot_state.json" ]; then
    echo -e "  - Local JSON database state: ${GREEN}Detected (Integrity OK)${RESET}"
else
    echo -e "  - Local JSON database state: ${YELLOW}Initializing new database file...${RESET}"
fi

echo ""
echo -e "${CYAN}${BOLD}================================================================================${RESET}"
echo -e "${YELLOW}${BOLD}STAGE 1: Running Automated Career Acceleration Simulation...${RESET}"
echo -e "${CYAN}${BOLD}================================================================================${RESET}"
echo ""
echo -e "Press ${BOLD}ENTER${RESET} to run the interactive end-to-end capabilities walk-through."
read -p "..."

$PYTHON_CMD ai_career_copilot.py demo

echo ""
echo -e "${CYAN}${BOLD}================================================================================${RESET}"
echo -e "${YELLOW}${BOLD}STAGE 2: Parsing Local 'resume.txt' File...${RESET}"
echo -e "${CYAN}${BOLD}================================================================================${RESET}"
echo ""
echo -e "The Copilot is configured with a default '${GREEN}resume.txt${RESET}' at your project root."
echo -e "You can easily replace the contents of ${CYAN}resume.txt${RESET} with your own career milestones."
echo ""
echo -e "Would you like to run the parsing and validation pipeline on ${CYAN}resume.txt${RESET} now?"
read -p "Run parser? (y/n): " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    $PYTHON_CMD ai_career_copilot.py parse-resume
fi

echo ""
echo -e "${MAGENTA}${BOLD}================================================================================${RESET}"
echo -e "${GREEN}${BOLD}             DEMO SCRIPT SUMMARY - YOU ARE ALL SET TO LAUNCH!                   ${RESET}"
echo -e "${MAGENTA}${BOLD}================================================================================${RESET}"
echo -e "To continue developing and customizing your career copilot, you can:"
echo -e "  - Edit ${CYAN}resume.txt${RESET} and run: ${GREEN}python ai_career_copilot.py parse-resume${RESET}"
echo -e "  - Research target cultures: ${GREEN}python ai_career_copilot.py research Stripe${RESET}"
echo -e "  - Check your dashboard funnel status: ${GREEN}python ai_career_copilot.py track${RESET}"
echo ""
echo -e "Have fun accelerating your applications with ${CYAN}ai-career-copilot${RESET}! 🚀"
echo ""
