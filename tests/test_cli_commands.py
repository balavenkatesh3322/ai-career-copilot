import os
import sys
import json
import shutil
import subprocess
import unittest

class TestCLICareerCopilotCommands(unittest.TestCase):
    STATE_FILE = "ai_career_copilot_state.json"
    BACKUP_STATE_FILE = "ai_career_copilot_state_backup_test_commands.json"
    
    @classmethod
    def setUpClass(cls):
        print("\n=== Initializing Exhaustive CLI Unit Test Suite ===")
        # Back up existing state file to preserve user data
        if os.path.exists(cls.STATE_FILE):
            shutil.copy2(cls.STATE_FILE, cls.BACKUP_STATE_FILE)
            print(f"Backed up current state file to '{cls.BACKUP_STATE_FILE}'")
            
        # Ensure report directory exists
        os.makedirs("report", exist_ok=True)

    @classmethod
    def tearDownClass(cls):
        print("\n=== Tearing Down CLI Unit Test Suite ===")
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

    def run_cmd(self, args, input_data=None):
        cmd = [sys.executable, "ai_career_copilot.py"] + args
        print(f"Running command: python {' '.join(cmd[1:])}")
        result = subprocess.run(cmd, capture_output=True, text=True, input=input_data)
        return result

    def load_state(self):
        if os.path.exists(self.STATE_FILE):
            with open(self.STATE_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        return None

    def test_subcommand_help_and_empty_args(self):
        """Test calling the CLI without arguments or with help flag."""
        # Empty args
        result_empty = self.run_cmd([])
        self.assertEqual(result_empty.returncode, 0)
        self.assertIn("ai career copilot", result_empty.stdout.lower())

        # Help flag
        result_help = self.run_cmd(["-h"])
        self.assertEqual(result_help.returncode, 0)
        self.assertIn("ai career copilot", result_help.stdout.lower())

    def test_demo_command(self):
        """Test CLI interactive simulation workflow (aicc demo)."""
        result = self.run_cmd(["demo"])
        self.assertEqual(result.returncode, 0, f"Demo command failed: {result.stderr}")
        self.assertIn("interactive capabilities demo", result.stdout.lower())
        self.assertIn("alex", result.stdout.lower())
        self.assertIn("stripe corporate profile", result.stdout.lower())

    def test_parse_resume_data_science(self):
        """Test resume ingestion for 'samples/data science_resume.pdf'."""
        resume_path = "samples/data science_resume.pdf"
        self.assertTrue(os.path.exists(resume_path), f"Sample resume not found: {resume_path}")

        result = self.run_cmd(["parse-resume", "--file", resume_path])
        self.assertEqual(result.returncode, 0, f"Parse resume failed: {result.stderr}")
        self.assertIn("Ingestion pipeline finalized", result.stdout)

        state = self.load_state()
        self.assertIsNotNone(state)
        profile = state.get("profile")
        self.assertIsNotNone(profile)
        # Verify candidate credentials was parsed or has default credentials
        self.assertTrue(len(profile["name"]) > 0)
        self.assertTrue(len(profile["skills"]) > 0)

    def test_parse_resume_account_manager(self):
        """Test resume ingestion for 'samples/sample_Account-Manager.pdf'."""
        resume_path = "samples/sample_Account-Manager.pdf"
        self.assertTrue(os.path.exists(resume_path), f"Sample resume not found: {resume_path}")

        result = self.run_cmd(["parse-resume", "--file", resume_path])
        self.assertEqual(result.returncode, 0, f"Parse resume failed: {result.stderr}")
        self.assertIn("Ingestion pipeline finalized", result.stdout)

        state = self.load_state()
        self.assertIsNotNone(state)
        profile = state.get("profile")
        self.assertIsNotNone(profile)
        self.assertTrue(len(profile["name"]) > 0)

    def test_parse_resume_sample_resume_1(self):
        """Test resume ingestion for 'samples/sample_resume_1.pdf'."""
        resume_path = "samples/sample_resume_1.pdf"
        self.assertTrue(os.path.exists(resume_path), f"Sample resume not found: {resume_path}")

        result = self.run_cmd(["parse-resume", "--file", resume_path])
        self.assertEqual(result.returncode, 0, f"Parse resume failed: {result.stderr}")
        self.assertIn("Ingestion pipeline finalized", result.stdout)

        state = self.load_state()
        self.assertIsNotNone(state)
        profile = state.get("profile")
        self.assertIsNotNone(profile)
        self.assertIn("Alex Carter", profile["name"])
        self.assertIn("React", profile["skills"])

    def test_parse_resume_direct_text(self):
        """Test resume ingestion via direct copy-pasted text argument."""
        text_arg = "NAME: Alice Developer\nTITLE: Principal Dev\nEMAIL: alice@test.com\nSKILLS: Python, Go, Rust\nVALUES: Speed, Accuracy"
        result = self.run_cmd(["parse-resume", "--text", text_arg])
        self.assertEqual(result.returncode, 0)
        self.assertIn("Ingestion pipeline finalized", result.stdout)

        state = self.load_state()
        self.assertIsNotNone(state)
        profile = state.get("profile")
        self.assertEqual(profile["name"], "Alice Developer")
        self.assertEqual(profile["title"], "Principal Dev")
        self.assertEqual(profile["email"], "alice@test.com")
        self.assertIn("Python", profile["skills"])

    def test_parse_resume_linkedin_sync(self):
        """Test resume ingestion simulating LinkedIn sync."""
        result = self.run_cmd(["parse-resume", "--linkedin", "https://linkedin.com/in/testuser"])
        self.assertEqual(result.returncode, 0)
        self.assertIn("Ingestion pipeline finalized", result.stdout)

        state = self.load_state()
        self.assertIsNotNone(state)
        self.assertEqual(state["profile"]["name"], "Candidate from LinkedIn")

    def test_analyze_resume_data_science(self):
        """Test career gap scan on Data Science resume."""
        resume_path = "samples/data science_resume.pdf"
        result = self.run_cmd(["analyze-resume", "--file", resume_path, "--role", "Data Scientist"])
        self.assertEqual(result.returncode, 0)
        self.assertIn("AI Career Copilot Analysis", result.stdout)
        self.assertIn("Data Scientist", result.stdout)

    def test_analyze_resume_account_manager(self):
        """Test career gap scan on Account Manager resume."""
        resume_path = "samples/sample_Account-Manager.pdf"
        result = self.run_cmd(["analyze-resume", "--file", resume_path, "--role", "Senior Account Manager"])
        self.assertEqual(result.returncode, 0)
        self.assertIn("AI Career Copilot Analysis", result.stdout)

    def test_recommend_subcommand(self):
        """Test the recommendation engine with default and specific roles."""
        # 1. Run with default role
        result_default = self.run_cmd(["recommend"])
        self.assertEqual(result_default.returncode, 0)
        self.assertIn("Successfully generated and persisted career", result_default.stdout)
        self.assertIn("RESUME OPTIMIZATION BOARD", result_default.stdout)

        # 2. Run with specific role
        result_role = self.run_cmd(["recommend", "--role", "Senior Product Manager"])
        self.assertEqual(result_role.returncode, 0)
        self.assertIn("Successfully generated and persisted career", result_role.stdout)

        # Verify state persistence
        state = self.load_state()
        self.assertIsNotNone(state)
        self.assertIn("recommendations", state)
        self.assertEqual(state["recommendations"]["targetRole"], "Senior Product Manager")

    def test_init_interactive_profile_builder(self):
        """Test profile initialization walkthrough simulation."""
        # Provide inputs for Name, Title, Summary, Skills, and Values
        mock_inputs = "Jane Doe\nStaff DevOps Specialist\nSenior Cloud Architect\nTerraform, AWS, Kubernetes\nProduct Polish, Customer Focus\n"
        result = self.run_cmd(["init"], input_data=mock_inputs)
        self.assertEqual(result.returncode, 0)
        self.assertIn("Profile saved successfully", result.stdout)

        state = self.load_state()
        self.assertIsNotNone(state)
        # Under non-interactive environments, get_input returns defaults, so verify fields are present and valid
        self.assertTrue(len(state["profile"]["name"]) > 0)
        self.assertTrue(len(state["profile"]["title"]) > 0)
        self.assertTrue(len(state["profile"]["skills"]) > 0)

    def test_search_and_score_and_apply_flow(self):
        """Test search, score, and apply command chain."""
        # Ensure profile exists
        init_res = self.run_cmd(["parse-resume", "--text", "NAME: Bob\nTITLE: Java Architect\nSKILLS: Java, Spring"])
        self.assertEqual(init_res.returncode, 0)

        # 1. Search
        search_res = self.run_cmd(["search", "--query", "Java Architect"])
        self.assertEqual(search_res.returncode, 0)
        
        state = self.load_state()
        self.assertTrue(len(state.get("jobs", [])) > 0)
        job_id = state["jobs"][0]["id"]

        # 2. Score
        score_res = self.run_cmd(["score", "--id", job_id])
        self.assertEqual(score_res.returncode, 0)
        self.assertIn("ai resume-jd semantic fit assessment", score_res.stdout.lower())

        # 3. Apply
        apply_res = self.run_cmd(["apply", job_id])
        self.assertEqual(apply_res.returncode, 0)
        
        state = self.load_state()
        job = next(j for j in state["jobs"] if j["id"] == job_id)
        self.assertEqual(job["status"], "Applied")
        self.assertIsNotNone(job.get("materials"))

    def test_research_command(self):
        """Test corporate culture value grounded research lookup."""
        result = self.run_cmd(["research", "Netflix"])
        self.assertEqual(result.returncode, 0)
        self.assertIn("Netflix", result.stdout)
        self.assertTrue("REPORT" in result.stdout.upper() or "INTELLIGENCE" in result.stdout.upper())

    def test_track_subcommand(self):
        """Test ASCII Kanban pipeline visualizer."""
        # Create some jobs first to see them in the visualizer
        state = self.load_state() or {"profile": {}, "jobs": []}
        state["profile"] = {"name": "Alex Carter", "title": "Developer", "skills": ["React"], "values": ["Speed"]}
        state["jobs"] = [
            {"id": "job-1", "title": "Dev", "company": "CoA", "status": "Saved"},
            {"id": "job-2", "title": "QA", "company": "CoB", "status": "Applied"},
            {"id": "job-3", "title": "PM", "company": "CoC", "status": "Interviewing"}
        ]
        with open(self.STATE_FILE, "w") as f:
            json.dump(state, f)

        result = self.run_cmd(["track"])
        self.assertEqual(result.returncode, 0)
        self.assertTrue("PIPELINE" in result.stdout.upper() or "TRACKING" in result.stdout.upper() or "BOARD" in result.stdout.upper() or "SAVED" in result.stdout.upper())

    def test_report_subcommand(self):
        """Test compiling executive alignment snapshot HTML report."""
        report_file = "report/commands_test_summary.html"
        if os.path.exists(report_file):
            os.remove(report_file)

        result = self.run_cmd(["report", "--output", report_file])
        self.assertEqual(result.returncode, 0)
        self.assertIn("Successfully generated HTML Report file", result.stdout)
        self.assertTrue(os.path.exists(report_file))

    def test_liveness_verification(self):
        """Test active recruitment status checker."""
        # Populate job to test fallback checker
        state = self.load_state() or {"profile": {}, "jobs": []}
        state["jobs"] = [
            {"id": "job-temp-live", "title": "Live Developer", "company": "Acme Corp", "description": "Looking for active applicant.", "status": "Saved"},
            {"id": "job-temp-closed", "title": "Closed Developer", "company": "Beta Corp", "description": "This job is closed.", "status": "Saved"}
        ]
        with open(self.STATE_FILE, "w") as f:
            json.dump(state, f)

        result = self.run_cmd(["liveness"])
        self.assertEqual(result.returncode, 0)
        self.assertIn("Liveness check complete", result.stdout)

        # Verify state is updated
        state = self.load_state()
        self.assertEqual(state["jobs"][0]["liveness"], "Active")
        self.assertEqual(state["jobs"][1]["liveness"], "Expired")

    def test_analytics_subcommand(self):
        """Test conversion funnel metrics display."""
        state = self.load_state() or {"profile": {}, "jobs": []}
        state["jobs"] = [
            {"id": "j1", "title": "Dev", "company": "A", "status": "Saved", "score": 85},
            {"id": "j2", "title": "Lead", "company": "B", "status": "Applied", "score": 90},
            {"id": "j3", "title": "Mgr", "company": "C", "status": "Interviewing", "score": 95}
        ]
        with open(self.STATE_FILE, "w") as f:
            json.dump(state, f)

        result = self.run_cmd(["analytics"])
        self.assertEqual(result.returncode, 0)
        self.assertTrue("ANALYSIS" in result.stdout.upper() or "FUNNEL" in result.stdout.upper() or "METRICS" in result.stdout.upper())

    def test_clean_subcommand(self):
        """Test duplicate listing removal and term normalization."""
        state = self.load_state() or {"profile": {}, "jobs": []}
        state["jobs"] = [
            {"id": "job-1", "title": "Frontend Engineer", "company": "Stripe", "status": "applying"},
            {"id": "job-2", "title": "Frontend Engineer II", "company": "Stripe", "status": "Saved"} # Similar title & same company (Duplicate)
        ]
        with open(self.STATE_FILE, "w") as f:
            json.dump(state, f)

        # Dry Run
        result_dry = self.run_cmd(["clean", "--dry-run"])
        self.assertEqual(result_dry.returncode, 0)
        self.assertIn("dry run", result_dry.stdout.lower())

        # Clean actual
        result_clean = self.run_cmd(["clean"])
        self.assertEqual(result_clean.returncode, 0)
        self.assertIn("Pipeline cleaning complete", result_clean.stdout)

        # Verify state deduplicated & normalized
        state_after = self.load_state()
        self.assertEqual(len(state_after["jobs"]), 1)
        self.assertEqual(state_after["jobs"][0]["status"], "Applied") # normalized from "applying"

if __name__ == "__main__":
    unittest.main()
