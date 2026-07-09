# AI Career Copilot — Technical Architecture & Flow Specifications

This document outlines the software engineering architecture, database state schemas, sequential data pipelines, and CLI commands for the **AI Career Copilot (aicc)** tool.

---

## 🏗️ Technical Architecture Overview

AI Career Copilot is designed with an **offline-first local-first** architecture. The core application runs as a fully contained Python command-line utility (`ai_career_copilot.py`) interacting with a single persistent JSON-based state database (`ai_career_copilot_state.json`). 

In multi-channel setups (CLI & Web App), both interfaces communicate directly via this unified state file, ensuring real-time bidirectional synchronization.

```text
┌────────────────────────────────────────────────────────┐
│                        WEB UI                          │
│     (React / Vite SPA + Express.js backend proxy)      │
└──────────────────────────┬─────────────────────────────┘
                           │ Read/Write
                           ▼
┌────────────────────────────────────────────────────────┐
│         ai_career_copilot_state.json (Database)        │
└──────────────────────────▲─────────────────────────────┘
                           │ Read/Write
                           ▼
┌────────────────────────────────────────────────────────┐
│                        CLI APP                         │
│               (python ai_career_copilot.py)            │
└────────────────────────────────────────────────────────┘
```

---

## 🔄 Core Pipeline & Sequence Flow

When executing an end-to-end job application optimization cycle, data flows through the following stages:

```text
  [Resume PDF/Text Input]
            │
            ▼
┌───────────────────────┐
│     parse-resume      │ ──> Hydrates "profile" in state JSON
└───────────────────────┘
            │
            ▼
┌───────────────────────┐
│        search         │ ──> Crawls matching listings, saves with ID to "jobs"
└───────────────────────┘
            │
            ▼
┌───────────────────────┐
│         score         │ ──> Calculates multi-dim FitScore & merges into "jobs"
└───────────────────────┘
            │
            ▼
┌───────────────────────┐
│       research        │ ──> Gathers company values & generates high-depth Q&As
└───────────────────────┘
            │
            ▼
┌───────────────────────┐
│         apply         │ ──> Synthesizes tailored Cover Letter + Bullet rewrites
└───────────────────────┘
            │
            ▼
┌───────────────────────┐
│    track & report     │ ──> Compiles pipeline visually and outputs HTML reports
└───────────────────────┘
```

### 1. Ingestion Pipeline (`parse-resume`)
- **Inputs**: Resume file (PDF/TXT) or raw pasted text or LinkedIn profile URL.
- **Process**: Extracted raw content is structured via regular expression tokenization and fallback heuristics.
- **Output**: Persisted into state under the `"profile"` key.

### 2. Crawling & Gathering (`search`)
- **Inputs**: Search query term (e.g. `"Data Scientist"`).
- **Process**: Queries simulated live career board endpoints, extracts details (Title, Company, Description, URL, Location).
- **Output**: Populated inside `"jobs"` array as `Saved` application items.

### 3. Compatibility Evaluation (`score`)
- **Inputs**: Targeted job ID (e.g. `"job-google"`).
- **Process**: Computes semantic intersection of profile credentials with JD parameters (skills, seniority levels, cultural markers).
- **Output**: Appends a multi-dimensional nested object containing a fit percentage, matched/missing skill matrices, and a rationale brief directly into the targeted job.

### 4. Cultural Intel Retrieval (`research`)
- **Inputs**: Target company name (e.g. `"Stripe"`).
- **Process**: Locates public indicators, core values, and known technography patterns. Generates behavioral and situational interview questions mapped to those specific company traits.
- **Output**: Renders an executive preparation brief in terminal.

### 5. Document Adaptation (`apply`)
- **Inputs**: Targeted job ID.
- **Process**: Adapts the cover letter narrative and rewrites resume experience metrics to target alignment indicators.
- **Output**: Saved directly inside `"materials"` field inside the job state.

---

## 🗄️ Unified JSON State Schema (`ai_career_copilot_state.json`)

The state schema is strictly defined to prevent serialization errors. Below is the structured representation of the local JSON state:

```json
{
  "profile": {
    "name": "Alex Carter",
    "title": "Senior Frontend Developer",
    "email": "alex.carter@example.com",
    "summary": "Experienced engineer with a history of building high-performance SPAs and optimizing asset deliveries.",
    "skills": ["React", "TypeScript", "Node.js", "Express", "Tailwind", "PostgreSQL"],
    "values": ["Product Polish", "Technical Excellence", "Developer Velocity"]
  },
  "jobs": [
    {
      "id": "job-google",
      "company": "Google",
      "title": "Senior Frontend Engineer",
      "description": "Looking for React developer with robust skills in TypeScript, React, and performance optimizations.",
      "url": "https://careers.google.com/jobs/results/senior-frontend-engineer",
      "status": "Saved",
      "liveness": "Active",
      "score": 92,
      "fitAnalysis": {
        "score": 92,
        "matchingSkills": ["React", "TypeScript", "Node.js", "PostgreSQL"],
        "missingSkills": ["Next.js (App Router)"],
        "justification": "Alex is a strong performance match..."
      },
      "materials": {
        "coverLetter": "Dear Hiring Team at Google...\n\nI am writing to express my enthusiastic interest...",
        "tailoredBullets": [
          {
            "original": "Built modular web assets and improved PostgreSQL performance.",
            "optimized": "Refactored React asset load-paths and normalized index pipelines on PostgreSQL, slashing high-traffic interface latency by 40% to match scale requirements comparable to Google's engineering standard.",
            "intent": "Targets high-throughput optimization criteria outlined in the job description."
          }
        ]
      },
      "interviewQuestionsList": [
        {
          "id": "q1",
          "question": "How do you evaluate performance vs code clarity when managing database pipelines?",
          "answer": "",
          "difficulty": "Medium",
          "stage": "Behavioral",
          "isCustom": false,
          "notes": "Reference latency reductions."
        }
      ]
    }
  ],
  "recommendations": {
    "targetRole": "Senior Product Manager",
    "optimizedBullets": [],
    "skillGaps": []
  }
}
```

---

## 🧪 Verification & Testing Strategy

To guarantee regression-free code execution, AI Career Copilot comes equipped with dual validation suites under the `/tests` folder.

### Executing Tests
To run the full test runner script which tests both End-to-End flows and command-specific unit tests, execute:

```bash
bash tests/run_tests.sh
```

### 1. End-to-End Suite (`test_cli_e2e.py`)
- Emulates consecutive real-world user interactions.
- Verifies input files and parses sample resumes located in `samples/` directory (such as `data science_resume.pdf` or `sample_resume_1.pdf`).
- Ensures downstream tools parse real PDFs and transition state files appropriately.

### 2. Exhaustive Unit Suite (`test_cli_commands.py`)
- Isolates and exercises each distinct subcommand flag (`parse-resume`, `search`, `score`, `research`, `apply`, `track`, `report`, `liveness`, `analytics`, `clean`, `init`).
- Validates duplicate clean heuristics, normalization formatting, edge-cases (non-existent jobs, missing arguments), and local backups.
