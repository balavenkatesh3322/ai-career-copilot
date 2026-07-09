import os
import sys
import json
import shutil
import subprocess
import unittest

class TestCLICareerCopilotE2E(unittest.TestCase):
    STATE_FILE = "ai_career_copilot_state.json"
    BACKUP_STATE_FILE = "ai_career_copilot_state_backup_test.json"
    
    @classmethod
    def setUpClass(cls):
        print("=== Initializing CLI End-To-End Test Suite ===")
        # Back up existing state file to preserve user data
        if os.path.exists(cls.STATE_FILE):
            shutil.copy2(cls.STATE_FILE, cls.BACKUP_STATE_FILE)
            print(f"Backed up current state file to '{cls.BACKUP_STATE_FILE}'")
            
        # Ensure report directory exists
        if not os.path.exists("report"):
            os.makedirs("report", exist_ok=True)

    @classmethod
    def tearDownClass(cls):
        print("\n=== Tearing Down CLI Test Suite ===")
        # Restore backup state file if it existed
        if os.path.exists(cls.BACKUP_STATE_FILE):
            shutil.move(cls.BACKUP_STATE_FILE, cls.STATE_FILE)
            print(f"Restored user state file from '{cls.STATE_FILE}'")
        elif os.path.exists(cls.STATE_FILE):
            os.remove(cls.STATE_FILE)

    def setUp(self):
        # Start each test with a clean slate by removing the state file
        if os.path.exists(self.STATE_FILE):
            os.remove(self.STATE_FILE)

    def run_cmd(self, args):
        cmd = [sys.executable, "ai_career_copilot.py"] + args
        print(f"Running command: python {' '.join(cmd[1:])}")
        result = subprocess.run(cmd, capture_output=True, text=True)
        return result

    def load_state(self):
        if os.path.exists(self.STATE_FILE):
            with open(self.STATE_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        return None

    def test_demo_command(self):
        """Test the interactive demo walkthrough."""
        result = self.run_cmd(["demo"])
        self.assertEqual(result.returncode, 0, f"Demo command failed: {result.stderr}")
        self.assertIn("interactive capabilities demo", result.stdout.lower())
        self.assertIn("Alex", result.stdout)
        self.assertIn("stripe corporate profile", result.stdout.lower())

    def test_e2e_sample_resume_1(self):
        """Test end-to-end flow with sample_resume_1.pdf."""
        resume_path = "samples/sample_resume_1.pdf"
        self.assertTrue(os.path.exists(resume_path), f"Sample resume not found: {resume_path}")

        # 1. Parse Resume
        result = self.run_cmd(["parse-resume", "--file", resume_path])
        self.assertEqual(result.returncode, 0, f"Parse resume failed: {result.stderr}")
        self.assertIn("Ingestion pipeline finalized", result.stdout)
        
        state = self.load_state()
        self.assertIsNotNone(state)
        self.assertIsNotNone(state.get("profile"))
        self.assertIn("Alex Carter", state["profile"]["name"])

        # 2. Analyze Resume for a target role
        result = self.run_cmd(["analyze-resume", "--file", resume_path, "--role", "Senior React Developer"])
        self.assertEqual(result.returncode, 0, f"Analyze resume failed: {result.stderr}")
        self.assertIn("AI Career Copilot Analysis", result.stdout)

        # 3. Search and track aligned jobs
        result = self.run_cmd(["search", "--query", "React Developer"])
        self.assertEqual(result.returncode, 0, f"Search failed: {result.stderr}")
        self.assertTrue("discovered job listings" in result.stdout.lower() or "added search findings" in result.stdout.lower())
        
        state = self.load_state()
        self.assertTrue(len(state.get("jobs", [])) > 0, "No jobs added after search")
        job_id = state["jobs"][0]["id"]

        # 4. Score job compatibility
        result = self.run_cmd(["score", "--id", job_id])
        self.assertEqual(result.returncode, 0, f"Score failed: {result.stderr}")
        self.assertIn("ai resume-jd semantic fit assessment", result.stdout.lower())
        
        state = self.load_state()
        scored_job = next(j for j in state["jobs"] if j["id"] == job_id)
        self.assertIsNotNone(scored_job.get("score"))
        self.assertGreaterEqual(scored_job["score"]["overallScore"], 0)

        # 5. Conduct Company Research
        result = self.run_cmd(["research", "Vercel"])
        self.assertEqual(result.returncode, 0, f"Research failed: {result.stderr}")
        self.assertTrue(
            "INTELLIGENCE REPORT" in result.stdout.upper() or "INTELLIGENCE PROFILE" in result.stdout.upper(),
            f"Expected research report headers not found in output: {result.stdout}"
        )

        # 6. Apply to job and generate tailored materials
        result = self.run_cmd(["apply", job_id])
        self.assertEqual(result.returncode, 0, f"Apply failed: {result.stderr}")
        self.assertTrue(
            "TAILORED DOCUMENTS COMPILED" in result.stdout.upper() or "CRAFTED" in result.stdout.upper() or "APPLICATION MATERIALS SYNTHESIS" in result.stdout.upper() or "APPLICATION STAGE UPDATED" in result.stdout.upper(),
            f"Expected apply completion text not found in output: {result.stdout}"
        )
        
        state = self.load_state()
        applied_job = next(j for j in state["jobs"] if j["id"] == job_id)
        self.assertEqual(applied_job["status"], "Applied", "Job stage is not updated to 'Applied'")
        self.assertIsNotNone(applied_job.get("materials"))

        # 7. Track applications
        result = self.run_cmd(["track"])
        self.assertEqual(result.returncode, 0, f"Track failed: {result.stderr}")
        self.assertTrue(
            "PIPELINE" in result.stdout.upper() or "STAGE" in result.stdout.upper(),
            f"Expected tracking outputs not found: {result.stdout}"
        )

        # 8. Generate Beautiful HTML Executive Report inside report folder
        report_output = "report/resume_1-report.html"
        result = self.run_cmd(["report", "--output", report_output])
        self.assertEqual(result.returncode, 0, f"Report failed: {result.stderr}")
        self.assertIn("Successfully generated HTML Report file", result.stdout)
        self.assertTrue(os.path.exists(report_output), f"Report HTML file not written to '{report_output}'")

    def test_e2e_sample_account_manager(self):
        """Test end-to-end flow with sample_Account-Manager.pdf."""
        resume_path = "samples/sample_Account-Manager.pdf"
        self.assertTrue(os.path.exists(resume_path), f"Sample resume not found: {resume_path}")

        # 1. Parse Resume
        result = self.run_cmd(["parse-resume", "--file", resume_path])
        self.assertEqual(result.returncode, 0, f"Parse resume failed: {result.stderr}")
        
        state = self.load_state()
        self.assertIsNotNone(state)
        self.assertIsNotNone(state.get("profile"))
        # Should be parsed heuristically or via Gemini
        self.assertTrue(len(state["profile"]["name"]) > 0)

        # 2. Analyze Resume for a target role
        result = self.run_cmd(["analyze-resume", "--file", resume_path, "--role", "Senior Account Manager"])
        self.assertEqual(result.returncode, 0, f"Analyze resume failed: {result.stderr}")

        # 3. Search and track aligned jobs
        result = self.run_cmd(["search", "--query", "Account Manager"])
        self.assertEqual(result.returncode, 0, f"Search failed: {result.stderr}")
        
        state = self.load_state()
        self.assertTrue(len(state.get("jobs", [])) > 0)
        job_id = state["jobs"][0]["id"]

        # 4. Score job compatibility
        result = self.run_cmd(["score", "--id", job_id])
        self.assertEqual(result.returncode, 0, f"Score failed: {result.stderr}")

        # 5. Conduct Company Research
        result = self.run_cmd(["research", "Stripe"])
        self.assertEqual(result.returncode, 0, f"Research failed: {result.stderr}")

        # 6. Apply and generate tailored materials
        result = self.run_cmd(["apply", job_id])
        self.assertEqual(result.returncode, 0, f"Apply failed: {result.stderr}")
        
        state = self.load_state()
        applied_job = next(j for j in state["jobs"] if j["id"] == job_id)
        self.assertEqual(applied_job["status"], "Applied")

        # 7. Generate report inside report folder
        report_output = "report/Account-Manager-report.html"
        result = self.run_cmd(["report", "--output", report_output])
        self.assertEqual(result.returncode, 0, f"Report failed: {result.stderr}")
        self.assertTrue(os.path.exists(report_output))

    def test_e2e_data_science_resume(self):
        """Test end-to-end flow with data science_resume.pdf."""
        resume_path = "samples/data science_resume.pdf"
        self.assertTrue(os.path.exists(resume_path), f"Sample resume not found: {resume_path}")

        # 1. Parse Resume
        result = self.run_cmd(["parse-resume", "--file", resume_path])
        self.assertEqual(result.returncode, 0, f"Parse resume failed: {result.stderr}")
        
        state = self.load_state()
        self.assertIsNotNone(state)
        self.assertIsNotNone(state.get("profile"))

        # 2. Analyze Resume for a target role
        result = self.run_cmd(["analyze-resume", "--file", resume_path, "--role", "Data Scientist"])
        self.assertEqual(result.returncode, 0, f"Analyze resume failed: {result.stderr}")

        # 3. Search and track aligned jobs
        result = self.run_cmd(["search", "--query", "Data Scientist"])
        self.assertEqual(result.returncode, 0, f"Search failed: {result.stderr}")
        
        state = self.load_state()
        self.assertTrue(len(state.get("jobs", [])) > 0)
        job_id = state["jobs"][0]["id"]

        # 4. Score job compatibility
        result = self.run_cmd(["score", "--id", job_id])
        self.assertEqual(result.returncode, 0, f"Score failed: {result.stderr}")

        # 5. Conduct Company Research
        result = self.run_cmd(["research", "Google"])
        self.assertEqual(result.returncode, 0, f"Research failed: {result.stderr}")

        # 6. Apply and generate tailored materials
        result = self.run_cmd(["apply", job_id])
        self.assertEqual(result.returncode, 0, f"Apply failed: {result.stderr}")
        
        state = self.load_state()
        applied_job = next(j for j in state["jobs"] if j["id"] == job_id)
        self.assertEqual(applied_job["status"], "Applied")

        # 7. Generate report inside report folder
        report_output = "report/data-science-report.html"
        result = self.run_cmd(["report", "--output", report_output])
        self.assertEqual(result.returncode, 0, f"Report failed: {result.stderr}")
        self.assertTrue(os.path.exists(report_output))

    def test_recommend_command_success(self):
        """Test the recommend subcommand, verifying outputs, state persistence, and HTML rendering."""
        # 1. Run recommend command with default role
        result = self.run_cmd(["recommend"])
        self.assertEqual(result.returncode, 0, f"Recommend command failed: {result.stderr}")
        self.assertIn("Successfully generated and persisted career", result.stdout)
        self.assertIn("recommendations", result.stdout)
        self.assertIn("RESUME OPTIMIZATION BOARD", result.stdout)
        self.assertIn("UPSKILLING ROADMAP", result.stdout)
        self.assertIn("COLD OUTREACH TEMPLATE", result.stdout)
        
        # 2. Verify state persistence
        state = self.load_state()
        self.assertIsNotNone(state)
        self.assertIn("recommendations", state)
        recs = state["recommendations"]
        self.assertIn("targetRole", recs)
        self.assertTrue(len(recs["resumeImprovements"]) >= 3)
        self.assertTrue(len(recs["jobSearchStrategies"]) >= 3)
        self.assertTrue(len(recs["upskillingPathways"]) >= 3)
        self.assertTrue(len(recs["interviewPreparation"]) >= 3)
        
        # 3. Generate HTML report with recommendations
        report_output = "report/recommendations_test_report.html"
        if os.path.exists(report_output):
            os.remove(report_output)
        report_result = self.run_cmd(["report", "--output", report_output])
        self.assertEqual(report_result.returncode, 0, f"Report generator failed: {report_result.stderr}")
        self.assertTrue(os.path.exists(report_output))
        
        # Check that recommendations are indeed in the HTML
        with open(report_output, "r", encoding="utf-8") as f:
            html_content = f.read()
        self.assertIn("Resume & Job-Search Optimization Board", html_content)
        self.assertIn("Interview Practice Cards", html_content)

    def test_recommend_command_with_specific_roles(self):
        """Test recommend subcommand with specific role targeting."""
        # Test specific role routing (e.g. Account Manager)
        result = self.run_cmd(["recommend", "--role", "Account Manager"])
        self.assertEqual(result.returncode, 0, f"Recommend command failed: {result.stderr}")
        self.assertIn("STRATEGIC RECOMMENDATIONS FOR: ACCOUNT MANAGER", result.stdout)
        
        state = self.load_state()
        self.assertIsNotNone(state)
        self.assertEqual(state["recommendations"]["targetRole"], "Account Manager")

    def test_edge_case_empty_resume(self):
        """Test parse-resume with non-existent or invalid file, ensuring graceful failure and template generation."""
        temp_non_existent = "non_existent_file_test_temp.pdf"
        if os.path.exists(temp_non_existent):
            os.remove(temp_non_existent)
        try:
            result = self.run_cmd(["parse-resume", "--file", temp_non_existent])
            # The CLI handles the missing file gracefully by generating a template and exiting with 0
            self.assertEqual(result.returncode, 0)
            self.assertIn("not found!", result.stdout or result.stderr)
            self.assertTrue(os.path.exists(temp_non_existent))
        finally:
            if os.path.exists(temp_non_existent):
                os.remove(temp_non_existent)

    def test_edge_case_invalid_job_ids(self):
        """Test scoring and applying with non-existent Job IDs, checking error boundaries."""
        # 1. Try scoring invalid job ID
        result_score = self.run_cmd(["score", "--id", "job-non-existent-123"])
        # Should warn the user rather than crash
        self.assertIn("job-non-existent-123' not found", result_score.stdout or result_score.stderr)
        
        # 2. Try applying to invalid job ID
        result_apply = self.run_cmd(["apply", "job-non-existent-123"])
        self.assertIn("job-non-existent-123' not found", result_apply.stdout or result_apply.stderr)

    def test_edge_case_report_without_recommendations(self):
        """Test generating report when recommendations are missing, verifying the visual call-to-action placeholder."""
        # Clear state completely
        if os.path.exists(self.STATE_FILE):
            os.remove(self.STATE_FILE)
            
        report_output = "report/no_recs_report.html"
        if os.path.exists(report_output):
            os.remove(report_output)
            
        # Run report directly on empty state
        result = self.run_cmd(["report", "--output", report_output])
        self.assertEqual(result.returncode, 0, f"Report failed: {result.stderr}")
        self.assertTrue(os.path.exists(report_output))
        
        # Check that placeholder exists in HTML
        with open(report_output, "r", encoding="utf-8") as f:
            html_content = f.read()
        self.assertIn("Unlock Your AI-Powered Resume & Job-Search Strategy", html_content)

if __name__ == "__main__":
    unittest.main()
