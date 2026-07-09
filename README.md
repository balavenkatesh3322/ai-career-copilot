<div align="center">

# 🚀 AI Career Copilot (`aicc`)

[![GitHub stars](https://img.shields.io/github/stars/balavenkatesh3322/ai-career-copilot?style=for-the-badge&color=818cf8&labelColor=1e1b4b)](https://github.com/balavenkatesh3322/ai-career-copilot/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/balavenkatesh3322/ai-career-copilot?style=for-the-badge&color=34d399&labelColor=111827)](https://github.com/balavenkatesh3322/ai-career-copilot/network/members)
[![GitHub license](https://img.shields.io/github/license/balavenkatesh3322/ai-career-copilot?style=for-the-badge&color=f43f5e&labelColor=111827)](https://github.com/balavenkatesh3322/ai-career-copilot/blob/main/LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-indigo?style=for-the-badge&logo=github&color=6366f1&labelColor=111827)](https://github.com/balavenkatesh3322/ai-career-copilot/pulls)

<img src="assets/images/banner.png" alt="AI Career Copilot Premium Banner" width="100%" style="border-radius: 12px; margin: 20px 0; border: 1px solid #1e293b;" referrerPolicy="no-referrer" />

### **The Ultimate Open-Source AI-Powered Career Accelerator & Intelligent Funnel Tracker**
*Supercharge your job application pipeline. Parse resumes, crawl positions, score compatibility, ground corporate culture research, and synthesize tailored application materials instantly.*

[Report Bug](https://github.com/balavenkatesh3322/ai-career-copilot/issues) • [Request Feature](https://github.com/balavenkatesh3322/ai-career-copilot/issues)

</div>

---

## 🎯 Why AI Career Copilot?

Modern job hunting is a numbers game, but submitting generic applications leads to silence. **AI Career Copilot (`aicc`)** is an offline-first, dual-interface (CLI + Web UI) career intelligence suite designed to treat your job search like an enterprise sales pipeline. 

By mapping your actual professional achievements directly to live job descriptions using advanced LLM reasoning, `aicc` transforms your application-to-interview ratio overnight.

---

## 🌟 Core Features & Modules

Below is the complete matrix of features available across the `aicc` intelligence system:

| Feature Category | Feature Name | Description | CLI Command | Web Dashboard Support |
| :--- | :--- | :--- | :--- | :---: |
| **Profile Ingestion** | 📄 **Universal Resume Parser** | Parse PDF, DOCX, Markdown, or raw text into a clean local candidate schema. | `parse-resume` | Yes (Upload drag-and-drop) |
| **Profile Ingestion** | 🔗 **LinkedIn Profile Sync** | Fetch profile summaries and histories using public handles. | `parse-resume --linkedin` | Yes (URL input field) |
| **Analysis** | ⚡ **Strategic Career Gap Scan** | Run high-fidelity compatibility scans, highlight gaps, and suggest courses. | `analyze-resume` | Yes (Interactive feedback) |
| **Discovery** | 🔍 **Grounded Job Crawling** | Query live roles matching preferences across configured sectors. | `search` | Yes (Visual cards list) |
| **Evaluation** | 🎯 **Semantic Alignment Scoring** | Multi-dimensional alignment evaluation with standard A-F letter grading. | `score` | Yes (Score gauge) |
| **Research** | 🌐 **Corporate Intelligence Research** | Deep company value scans and AI-formulated smart interviewer Q&A. | `research` | Yes (Smart prep module) |
| **Synthesis** | 📝 **Material Synthesizer** | Tailor cover letters and high-impact resume bullet points instantly. | `apply` | Yes (Copy-paste utility) |
| **Management** | 📊 **Funnel State Tracker** | Organize jobs under Saved, Applied, Interviewing, Offer, Rejected, etc. | `track` | Yes (Drag-and-drop Kanban) |
| **Reporting** | 📋 **Executive Decision Reports** | Synthesize complete offline-ready decision reports in HTML or PDF formats. | `report` | Yes (Download HTML) |
| **Integrity** | 🔍 **Active Liveness Verification** | Check live URL endpoints for closed/expired listings dynamically. | `liveness` | Yes (Status check button) |
| **Integrity** | 🧼 **Deduplication & Normalizer** | Normalize state terms and remove duplicate listings via text similarity. | `clean` | Yes (Cleanup button) |
| **Integrity** | 📈 **Multi-Dimensional Analytics** | Render deep visual funnel analytics and conversion rates. | `analytics` | Yes (Conversion breakdown) |

---

## 🎮 Dual Usage Models (Choose Your Tab Environment)

To support diverse workflows, **AI Career Copilot** provides both a visual visual hub and an advanced keyboard-centric CLI utility. Expand the option below that fits your workflow:

<blockquote>
  <h3>💡 Interactive Mode Tabs (Click to expand setup instructions)</h3>

  <details>
    <summary><b>🌐 Option A: Interactive Web UI Dashboard Setup</b></summary>
    <br />
    <p>The interactive web dashboard is perfect for real-time visualization, drag-and-drop pipeline tracking, and rapid document editing.</p>
    
    ```bash
    # 1. Install project dependencies
    npm install
    
    # 2. Run the Express-Vite backend-frontend proxy server
    npm run dev
    ```
    <p>Once started, navigate to <b>http://localhost:3000</b> in your browser. You will gain access to:
    <ul>
      <li><b>Universal Parser Tool</b>: Instant resume ingestion & LinkedIn link loading.</li>
      <li><b>Interactive Kanban Board</b>: Visual pipeline tracker syncing live with <code>ai_career_copilot_state.json</code>.</li>
      <li><b>Integrity Panel</b>: Run <code>Liveness Check</code>, <code>Funnel Analytics</code>, and <code>Database Cleaning</code> at the click of a button!</li>
      <li><b>Interactive Terminal Emulator</b>: Input and verify commands inside a simulated command line.</li>
    </ul>
    </p>
  </details>

  <details>
    <summary><b>💻 Option B: Standalone Terminal CLI Setup (Direct PyPI Install)</b></summary>
    <br />
    <p>A keyboard-centric terminal package written in Python that installs directly from PyPI. No manual git cloning or local script compilation is required.</p>
    
    ```bash
    # Install the package directly from PyPI
    pip install ai-career-copilot
    
    # Verify the installation was successful
    aicc --help
    ```
    <p>This instantly registers the global commands <code>aicc</code> and <code>ai-career-copilot</code> inside your terminal shell environment.</p>
  </details>
</blockquote>

---

## ⚡ CLI Command Guide (Choose Your Command Tab)

Learn how to utilize each of the `aicc` utility commands below. Expand a command tab to see syntax, options, and sample output.

<blockquote>
  <h3>🛠️ Subcommand Options (Click to expand command specifications)</h3>

  <details>
    <summary><b>🎬 <code>aicc demo</code> — Interactive Simulation Workflow</b></summary>
    <br />
    <p>Instantly simulates an end-to-end user story (profiling ➔ crawling ➔ scoring ➔ corporate research ➔ asset tailoring).</p>
    
    ```bash
    aicc demo
    ```
  </details>

  <details>
    <summary><b>📄 <code>aicc parse-resume</code> — Multi-Format Profile Ingestion</b></summary>
    <br />
    <p>Ingests and converts career parameters from various file types or synchronized LinkedIn profiles into the local database.</p>
    
    ```bash
    # Ingest a PDF resume
    aicc parse-resume --file path/to/resume.pdf
    
    # Sync from a LinkedIn Handle
    aicc parse-resume --linkedin https://linkedin.com/in/username
    
    # Ingest raw text directly
    aicc parse-resume --text "Name: Alex Carter \n Skills: Python, TypeScript"
    ```
  </details>

  <details>
    <summary><b>⚡ <code>aicc analyze-resume</code> — Strategic Career Gap Analysis</b></summary>
    <br />
    <p>Validates an ingested profile against a target role, formulating feedback panels showing matching competencies, key skill gaps, course recommendations, and resume improvements.</p>
    
    ```bash
    aicc analyze-resume --file resume.pdf --role "Senior ML Engineer"
    ```
  </details>

  <details>
    <summary><b>🔍 <code>aicc search</code> — Intelligent Job Opportunity Discovery</b></summary>
    <br />
    <p>Crawls and discovers active positions matching your configured preferences and titles, appending them automatically to your inbox.</p>
    
    ```bash
    aicc search --query "Staff Frontend Engineer"
    ```
  </details>

  <details>
    <summary><b>🎯 <code>aicc score</code> — Multi-Dimensional Alignment Scorer</b></summary>
    <br />
    <p>Calculates a granular, weighted percentage match scoring of your profile relative to a tracked job ID, breaking details into letter grades (A-F).</p>
    
    ```bash
    aicc score --id job-google
    ```
  </details>

  <details>
    <summary><b>🌐 <code>aicc research</code> — Corporate Grounded Research</b></summary>
    <br />
    <p>Utilizes search grounding to scan recent corporate announcements, identify cultural matching points, and write custom interviewer questions.</p>
    
    ```bash
    aicc research Google
    ```
  </details>

  <details>
    <summary><b>📝 <code>aicc apply</code> — Material tailoring Synthesizer</b></summary>
    <br />
    <p>Automates drafting target cover letters and dynamic resume achievement bullets styled for the parsed job description.</p>
    
    ```bash
    aicc apply job-google
    ```
  </details>

  <details>
    <summary><b>📊 <code>aicc track</code> — Local Pipeline Terminal Board</b></summary>
    <br />
    <p>Draws a highly structured ASCII Kanban-style matrix tracking all active roles and statuses.</p>
    
    ```bash
    aicc track
    ```
  </details>

  <details>
    <summary><b>📋 <code>aicc report</code> — Executive Decision Maker HTML Report</b></summary>
    <br />
    <p>Synthesizes full job alignment data into an offline-ready executive HTML/PDF file to assist with choice prioritization.</p>
    
    ```bash
    aicc report --output executive_choice_report.html
    ```
  </details>

  <details>
    <summary><b>🔄 <code>aicc liveness</code> — Active Recruitment Verification [NEW]</b></summary>
    <br />
    <p>Automatically scans tracked listings, requests their source URLs, and cross-references active application endpoints to flags closed/expired postings.</p>
    
    ```bash
    aicc liveness
    ```
  </details>

  <details>
    <summary><b>📈 <code>aicc analytics</code> — conversion Funnel Metrics [NEW]</b></summary>
    <br />
    <p>Aggregates tracked application states to visualize stages, response rates, overall average profile fit scores, and offers.</p>
    
    ```bash
    aicc analytics
    ```
  </details>

  <details>
    <summary><b>🧼 <code>aicc clean</code> — Status Normalizer & Deduplication [NEW]</b></summary>
    <br />
    <p>Normalizes status aliases (e.g. <i>"applying"</i> ➔ <i>"Applied"</i>) and executes smart title overlap checks to discard redundant position listings from your state file.</p>
    
    ```bash
    # Scan duplicates and clean them
    aicc clean
    
    # Run a dry-run check without committing changes to disk
    aicc clean --dry-run
    ```
  </details>
</blockquote>

---

## 🔄 End-to-End Core Workflow: How It Works Step-by-Step

AI Career Copilot acts as an intelligent career sales pipeline. Each terminal command or Web UI interaction modifies or queries the local offline database (`ai_career_copilot_state.json`) in a structured, sequential pipeline:

```text
┌─────────────────────────────────────────────────────────────────────────────────┐
│                                                                                 │
│                          AI CAREER COPILOT FLOW PIPELINE                        │
│                                                                                 │
│   1. PROFILE INGESTION         2. JOB CRAWLING/DISCOVERY    3. SEMANTIC SCORING │
│   ┌────────────────────────┐   ┌────────────────────────┐   ┌─────────────────┐ │
│   │ aicc parse-resume      │──>│ aicc search            │──>│ aicc score      │ │
│   │ Ingests Resume PDF/Text│   │ Scrapes live matching  │   │ Computes multi- │ │
│   │ & LinkedIn profiles    │   │ jobs from portal URLs  │   │ dim alignment   │ │
│   └────────────────────────┘   └────────────────────────┘   └────────┬────────┘ │
│                                                                      │          │
│                                                                      ▼          │
│   6. REPORTING & TRACKING      5. MATERIAL TAILORING        4. CULTURE RESEARCH │
│   ┌────────────────────────┐   ┌────────────────────────┐   ┌─────────────────┐ │
│   │ aicc report & track    │<──│ aicc apply             │<──│ aicc research   │ │
│   │ Generates decision HTML│   │ Customizes cover letter│   │ Conducts deep   │ │
│   │ report + Kanban status │   │ & resume achievements  │   │ corporate prep  │ │
│   └────────────────────────┘   └────────────────────────┘   └─────────────────┘ │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### 📋 Walkthrough Steps

#### **Step 1: Resume Ingestion (`parse-resume`)**
*   **Action**: Ingest your resume to seed your core candidate profile.
*   **CLI Command**:
    ```bash
    aicc parse-resume --file samples/sample_resume_1.pdf
    ```
*   **What happens under the hood**: The PDF/text is parsed. The system structures the data (Candidate Name, Title, Summary, Skills, Experiences, Values) and saves it under the `"profile"` key in `ai_career_copilot_state.json`.

#### **Step 2: Aligned Job Discovery (`search`)**
*   **Action**: Crawl and discover new jobs based on target roles.
*   **CLI Command**:
    ```bash
    aicc search --query "React Developer"
    ```
*   **What happens under the hood**: The system searches career endpoints for matching listings, grabs position details, and records them in the `"jobs"` array within the state file as `Saved` listings with unique IDs (e.g., `job-google`).

#### **Step 3: Multi-Dimensional Alignment Scoring (`score`)**
*   **Action**: Score your resume's compatibility against a discovered job description.
*   **CLI Command**:
    ```bash
    aicc score --id job-google
    ```
*   **What happens under the hood**: Evaluates compatibility, outputs an overall fit percentage, grades skill matching/gaps, and provides a clear strategic justification. The scored details are merged directly into that specific job item in the database.

#### **Step 4: Corporate Value Grounded Research (`research`)**
*   **Action**: Deep dive into corporate values to prep for conversations.
*   **CLI Command**:
    ```bash
    aicc research Google
    ```
*   **What happens under the hood**: Fetches public cultural signals, core tech stacks, and values for the company, then formulates deep, custom interviewer questions highlighting candidate alignment.

#### **Step 5: Document Synthesis (`apply`)**
*   **Action**: Tailor application materials for specific high-scoring target roles.
*   **CLI Command**:
    ```bash
    aicc apply job-google
    ```
*   **What happens under the hood**: Synthesizes a custom-tailored cover letter and transforms resume bullet achievements to match company terminology. This output is stored directly under the target job's `"materials"` key and printed to console.

#### **Step 6: Reporting & Funnel Management (`track` & `report`)**
*   **Action**: Visualize your application funnel and export beautiful offline-ready HTML reports.
*   **CLI Commands**:
    ```bash
    # View visual terminal Kanban board
    aicc track
    
    # Generate visual executive HTML report
    aicc report --output report/my_career_report.html
    ```
*   **What happens under the hood**: `track` prints an ASCII-styled table of current applications. `report` synthesizes an elegant, interactive executive-ready HTML dashboard containing alignment statistics, recommendations, and tailored files.

---

## 🗄️ Offline-First Local Data Format

All profile records and application statuses are stored safely on your system inside a single JSON tracking database: `ai_career_copilot_state.json`.

```json
{
  "profile": {
    "name": "Alex Carter",
    "title": "Senior Software Engineer",
    "summary": "Experienced full-stack developer specializing in scalable React applications...",
    "skills": ["TypeScript", "React", "Node.js", "Express", "PostgreSQL"],
    "experiences": [],
    "values": ["Continuous Learning", "Product Polish"]
  },
  "jobs": []
}
```
*This local database is fully compatible and synchronizes in real-time between your CLI operations and the Web Dashboard emulator!*

---

## 🗺️ Engineering Roadmap

- [ ] **Advanced LLM-Powered Web Scraping & Crawling**:
  - [ ] **Crawl4AI Integration**: Leverage [Crawl4AI](https://github.com/unclecode/crawl4AI) for high-performance, asynchronous, and markdown-optimized web crawling of company career portals.
  - [ ] **ScrapeGraphAI Integration**: Integrate [ScrapeGraphAI](https://github.com/ScrapeGraphAI/Scrapegraph-ai) for multi-agent, schema-driven scraping pipelines that dynamically parse and structure JS-heavy, complex job listing platforms into standard JSON.
  - [ ] **Anti-Detection Stealth Headers**: Integrate proxy rotation and stealth headful/headless agents to bypass anti-scraping blockades on complex enterprise talent portals.
- [ ] **Autonomous Cold Outreach & Referral Networker (Business Value)**:
  - [ ] **Hiring Persona Finder**: Automatically search and map matching hiring managers, technical leads, and alumni on LinkedIn for saved positions.
  - [ ] **Hyper-Customized Icebreakers**: Generate hyper-tailored, context-aware connection requests and warm cold emails citing mutual interests, recent company news, and target role alignments.
- [ ] **Smart Interview Simulator & Live Prep Module**:
  - [ ] **Interactive Audio Mock Interview**: Simulates dynamic tech/behavioral mock interviews tailored to analyzed skill gaps and company-grounded culture.
  - [ ] **AI Evaluation Matrix**: Provide immediate, granular feedback on answering structures (STAR method), technical soundness, and confidence indicators.
- [ ] **Multi-Profile & Context-Aware Matchmaking**:
  - [ ] **Dynamic Resume Vault**: Store and manage multiple resume branches (e.g., Backend, ML/AI, Tech Lead).
  - [ ] **Auto-Select Optimizer**: Let the engine evaluate the target role and recommend/utilize the highest-converting resume variant automatically.
- [ ] **Secure Local Auto-Apply Engine**:
  - [ ] **Autonomous Form Filler**: Provide secure browser-automation agents to auto-fill multi-page Greenhouse, Lever, and Workday applications using encrypted local profile states.
- [ ] **OpenAI & Claude Native Integrations**:
  - [ ] Configurable `.env` support for GPT-4o, GPT-4o-mini, and Claude-3-5-Sonnet to select specialized reasoning engines.
- [ ] **Local LLM Models (Fully Air-Gapped)**:
  - [ ] Support local, zero-cost semantic profiling via Ollama-served `llama3`, `mistral`, and `gemma2` models on device.
- [ ] **Browser Extension Companion**:
  - [ ] Direct browser parsing to scrape, evaluate, and score positions instantly in one click from active browser tabs.

---

## 🤝 Contributing & Community Power

We are growing rapidly and love open-source contributions! Whether you are looking to fix bugs, optimize prompts, extend LLM integrations, or polish our Web UI, your contributions are welcome.

### How to Contribute:
1. **Fork** the repository.
2. **Create a branch** for your feature: `git checkout -b feature/amazing-new-capability`
3. **Commit** your changes: `git commit -m 'feat: add amazing new compatibility engine'`
4. **Push** to the branch: `git push origin feature/amazing-new-capability`
5. **Open a Pull Request**!

*Don't forget to **Star** ⭐ and **Fork** 🍴 this repository to help show support for open-source career automation!*

---

## 👥 Lead Contributors & Authors

The `ai-career-copilot` initiative is maintained and crafted by an elite circle of automation and system architects.

### 👤 Bala Venkatesh — Lead Systems Architect & Principal Engineer
Bala is an expert software craftsman specializing in building high-fidelity developer automation toolkits, intelligent pipeline orchestrators, and highly responsive user-interface environments.

*   🌐 **Portfolio Website:** [Bala Venkatesh Profile](https://balavenkatesh3322.github.io/bala_venkatesh_profile/)
*   🐙 **GitHub:** [@balavenkatesh3322](https://github.com/balavenkatesh3322)
*   💼 **LinkedIn:** [Bala Venkatesh on LinkedIn](https://www.linkedin.com/in/bala-venkatesh-67964247/)

---

<div align="center">
  <p>© 2026 AI Career Copilot. Released under the MIT License.</p>
</div>
