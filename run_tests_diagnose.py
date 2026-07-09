import unittest
import sys
import os
import subprocess

# Suppress writing CLI output to stdout during diagnostics
from tests.test_cli_e2e import TestCLICareerCopilotE2E

# Monkeypatch run_cmd to not print anything to stdout
def silent_run_cmd(self, args):
    cmd = [sys.executable, "ai_career_copilot.py"] + args
    result = subprocess.run(cmd, capture_output=True, text=True)
    return result

TestCLICareerCopilotE2E.run_cmd = silent_run_cmd

if __name__ == "__main__":
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestCLICareerCopilotE2E)
    result = unittest.TestResult()
    suite.run(result)
    
    with open("test_results.txt", "w", encoding="utf-8") as f:
        f.write("================ DIAGNOSTIC TEST REPORT ================\n")
        f.write(f"Total Tests Run: {result.testsRun}\n")
        f.write(f"Passed: {result.testsRun - len(result.failures) - len(result.errors)}\n")
        f.write(f"Failures: {len(result.failures)}\n")
        f.write(f"Errors: {len(result.errors)}\n")
        f.write("========================================================\n")
        
        if result.failures:
            f.write("\n❌ DETAILED FAILURES:\n")
            for idx, (test, traceback_text) in enumerate(result.failures, 1):
                f.write(f"\n[{idx}] {test.id()}:\n")
                f.write(traceback_text)
                f.write("\n" + "="*50 + "\n")
                
        if result.errors:
            f.write("\n🔥 DETAILED ERRORS:\n")
            for idx, (test, traceback_text) in enumerate(result.errors, 1):
                f.write(f"\n[{idx}] {test.id()}:\n")
                f.write(traceback_text)
                f.write("\n" + "="*50 + "\n")
                
    print("Diagnostics written to test_results.txt successfully.")
    sys.exit(0)
