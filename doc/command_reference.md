# CLI Subcommand & API Reference

This reference catalog details every subcommand available within the **AI Career Copilot (aicc)** tool, along with practical examples and details on how to list candidate profiles and view scraped job details.

---

## 🔍 Displaying Discovered Jobs & Extracted Details

### Listing Discovered Roles
To inspect your candidate profile details, view your current active pipeline, or list all scraped roles, use the **`track`** command:

```bash
python ai_career_copilot.py track
```
- **What it does**: Renders an ASCII Kanban dashboard representing your tracked positions categorized by stage (`Saved`, `Applied`, `Interviewing`, etc.). It retrieves the candidate's name and details directly from the extracted profile inside `ai_career_copilot_state.json`.

### Displaying Scraped Job Details & Recommendations
To compile an interactive, beautiful HTML overview of all discovered positions, calculated fit scores, tailored materials, and career recommendations, run the **`report`** command:

```bash
python ai_career_copilot.py report --output report/my_career_report.html
```
- **What it does**: Exports your local state into a beautiful standalone executive HTML report file. Opening this file in any web browser gives you a fully interactive interface to explore every scraped job detail, skill match rating, and tailored application document.

---

## 🛠️ Complete Command Index

### 1. `demo`
Simulates a rapid end-to-end walkthrough of the tool's core capabilities.
```bash
python ai_career_copilot.py demo
```

### 2. `parse-resume`
Extracts and ingests details from a resume PDF or text block to build your candidate profile.
- **Ingesting a PDF file**:
  ```bash
  python ai_career_copilot.py parse-resume --file samples/sample_resume_1.pdf
  ```
- **Ingesting raw text**:
  ```bash
  python ai_career_copilot.py parse-resume --text "NAME: Jane Doe\nSKILLS: Go, Python"
  ```
- **Syncing from LinkedIn URL**:
  ```bash
  python ai_career_copilot.py parse-resume --linkedin "https://linkedin.com/in/testprofile"
  ```

### 3. `analyze-resume`
Analyzes an ingested resume's alignment index for a specific target role and highlights skill gaps.
```bash
python ai_career_copilot.py analyze-resume --file samples/sample_resume_1.pdf --role "React Developer"
```

### 4. `init`
An interactive prompt pipeline to construct or edit your candidate profile values.
```bash
python ai_career_copilot.py init
```

### 5. `search`
Queries and crawls live Career Board endpoints for open listings matching your target keywords.
```bash
python ai_career_copilot.py search --query "React Developer"
```

### 6. `score`
Computes a multi-dimensional semantic fit score between your profile and a specific crawled job item.
```bash
python ai_career_copilot.py score --id job-google
```

### 7. `research`
Gathers corporate core values, technical stack keywords, and compiles a grounded question brief for interviewer preparation.
```bash
python ai_career_copilot.py research Google
```

### 8. `apply`
Synthesizes custom tailored cover letters and resume achievement bullet transformations mapped to a targeted job specification.
```bash
python ai_career_copilot.py apply job-google
```

### 9. `liveness`
Queries the status of tracked job URLs to verify whether postings are active, expired, or filled.
```bash
python ai_career_copilot.py liveness
```

### 10. `analytics`
Prints key metrics regarding conversion rates and overall pipeline alignment scores.
```bash
python ai_career_copilot.py analytics
```

### 11. `clean`
Performs clean-up operations on the local database (deduplicating identical roles at the same company, and normalizing status fields).
- **Dry run analysis**:
  ```bash
  python ai_career_copilot.py clean --dry-run
  ```
- **Apply cleaning**:
  ```bash
  python ai_career_copilot.py clean
  ```
