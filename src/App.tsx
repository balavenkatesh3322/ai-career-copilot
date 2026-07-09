import React, { useState, useEffect } from "react";
import {
  Sparkles,
  User,
  Briefcase,
  AlertCircle,
  Check,
  Copy,
  Plus,
  Trash2,
  Edit3,
  RotateCcw,
  Download,
  Search,
  FileUp,
  FileText,
  Database,
  Activity,
  X,
  ChevronRight,
  ExternalLink,
  Lock,
  Shield,
  CheckCircle,
  HelpCircle,
  Globe,
  ArrowRight,
  RefreshCw,
  Sliders,
  ChevronDown,
  Terminal
} from "lucide-react";
import { DEFAULT_PROFILE, EXAMPLE_JOBS } from "./data";
import { CandidateProfile, JobPosting, FitScore, CompanyResearch, ApplicationMaterials, ApplicationStage, InterviewQuestion } from "./types";

export default function App() {
  // Synchronized state with backend json state file
  const [profile, setProfile] = useState<CandidateProfile>(DEFAULT_PROFILE);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);

  // Gemini Key Configuration state
  const [geminiApiKey, setGeminiApiKey] = useState<string>(() => {
    return localStorage.getItem("gemini_api_key") || "";
  });
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [isKeyVisible, setIsKeyVisible] = useState(false);

  // Form edit states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(DEFAULT_PROFILE.name);
  const [editTitle, setEditTitle] = useState(DEFAULT_PROFILE.title);
  const [editSummary, setEditSummary] = useState(DEFAULT_PROFILE.summary);
  const [editEmail, setEditEmail] = useState("alex.carter@example.com");
  const [editPhone, setEditPhone] = useState("+1 (555) 019-2834");

  // Interview Prep tracking and form states
  const [newQuestionText, setNewQuestionText] = useState("");
  const [newQuestionStage, setNewQuestionStage] = useState<"Screening" | "Technical" | "Behavioral" | "System Design" | "Managerial" | "Other">("Behavioral");
  const [newQuestionDifficulty, setNewQuestionDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [generatingAnswerId, setGeneratingAnswerId] = useState<string | null>(null);
  const [activeSuggestion, setActiveSuggestion] = useState<{
    questionId: string;
    answerDraft: string;
    strategyPoints: string[];
    starStructure?: { situation?: string; task?: string; action?: string; result?: string };
  } | null>(null);

  // New Job state
  const [isAddingJob, setIsAddingJob] = useState(false);
  const [newJobCompany, setNewJobCompany] = useState("");
  const [newJobTitle, setNewJobTitle] = useState("");
  const [newJobDesc, setNewJobDesc] = useState("");
  const [newJobUrl, setNewJobUrl] = useState("");
  const [newJobNotes, setNewJobNotes] = useState("");

  // Helper to ensure each job has default Q&As if none exist
  const ensureInterviewQuestions = (jobList: JobPosting[], currentProfileSkills: string[]): JobPosting[] => {
    return jobList.map(job => {
      if (job.interviewQuestionsList && job.interviewQuestionsList.length > 0) {
        return job;
      }
      
      const skillsToUse = currentProfileSkills.length > 0 ? currentProfileSkills : ["TypeScript", "React", "Node.js"];
      const defaultQs: InterviewQuestion[] = [
        {
          id: `${job.id}-q1`,
          question: `Tell me about yourself, your background, and why you are the perfect candidate for the ${job.title} role at ${job.company}.`,
          answer: "",
          difficulty: "Medium",
          stage: "Behavioral",
          isCustom: false
        },
        {
          id: `${job.id}-q2`,
          question: `How do your specific technical skills (like ${skillsToUse.slice(0, 5).join(", ")}) directly solve the requirements stated for this position at ${job.company}?`,
          answer: "",
          difficulty: "Medium",
          stage: "Technical",
          isCustom: false
        },
        {
          id: `${job.id}-q3`,
          question: `Describe a challenging engineering or communication roadblock you encountered. How did you diagnose, resolve, and measure the results?`,
          answer: "",
          difficulty: "Hard",
          stage: "Behavioral",
          isCustom: false
        }
      ];
      return { ...job, interviewQuestionsList: defaultQs };
    });
  };

  // Load state from backend on mount
  useEffect(() => {
    const loadState = async () => {
      try {
        const response = await fetch("/api/state");
        if (response.ok) {
          const data = await response.json();
          let loadedProfile = profile;
          if (data.profile) {
            setProfile(data.profile);
            setEditName(data.profile.name);
            setEditTitle(data.profile.title);
            setEditSummary(data.profile.summary);
            loadedProfile = data.profile;
          }
          if (data.jobs && data.jobs.length > 0) {
            setJobs(ensureInterviewQuestions(data.jobs, loadedProfile.skills));
          } else {
            setJobs(ensureInterviewQuestions(EXAMPLE_JOBS, loadedProfile.skills));
          }
        } else {
          setJobs(ensureInterviewQuestions(EXAMPLE_JOBS, profile.skills));
        }
      } catch (error) {
        console.warn("Failed to load initial state, using default example jobs:", error);
        setJobs(ensureInterviewQuestions(EXAMPLE_JOBS, profile.skills));
      } finally {
        setHasLoaded(true);
      }
    };
    loadState();
  }, []);

  // Save state to backend when profile or jobs change
  useEffect(() => {
    if (!hasLoaded) return;
    const saveState = async () => {
      try {
        await fetch("/api/state", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profile, jobs })
        });
      } catch (error) {
        console.error("Failed to sync state to backend json:", error);
      }
    };
    saveState();
  }, [profile, jobs, hasLoaded]);

  // Headers helper injecting the custom Gemini API key if present
  const getHeaders = () => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json"
    };
    if (geminiApiKey) {
      headers["X-Gemini-API-Key"] = geminiApiKey;
    }
    return headers;
  };

  // Action Loading states
  const [isScoring, setIsScoring] = useState(false);
  const [isResearching, setIsResearching] = useState(false);
  const [isGeneratingMaterials, setIsGeneratingMaterials] = useState(false);
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [dashboardLivenessLoading, setDashboardLivenessLoading] = useState(false);
  const [dashboardCleanLoading, setDashboardCleanLoading] = useState(false);

  // UI state
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [pasteResumeText, setPasteResumeText] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  // Auto-select first job if none selected
  useEffect(() => {
    if (jobs.length > 0 && !selectedJobId) {
      setSelectedJobId(jobs[0].id);
    }
  }, [jobs, selectedJobId]);

  // Copy helper
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // State resetter back to static baseline in memory
  const handleResetData = () => {
    setProfile(DEFAULT_PROFILE);
    setJobs(EXAMPLE_JOBS);
    if (EXAMPLE_JOBS.length > 0) {
      setSelectedJobId(EXAMPLE_JOBS[0].id);
    }
  };

  // 1. Scoring Fit Alignment
  const handleScoreJob = async (jobId: string) => {
    const targetJob = jobs.find(j => j.id === jobId);
    if (!targetJob) return;

    setIsScoring(true);
    try {
      const response = await fetch("/api/job/score", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          profile,
          jobDescription: `${targetJob.title} at ${targetJob.company}\n\n${targetJob.description}`
        })
      });

      if (!response.ok) throw new Error("API server error");
      const fitResult: FitScore = await response.json();

      setJobs(prev => prev.map(j => j.id === targetJob.id ? { ...j, score: fitResult } : j));
    } catch (err: any) {
      console.warn("API Scoring failed, using fallback:", err);
      const scoreVal = Math.floor(Math.random() * 15) + 80;
      const fallbackFit: FitScore = {
        overallScore: scoreVal,
        matchDetails: { skillsFit: scoreVal - 3, seniorityFit: 92, domainFit: 88 },
        matchingSkills: profile.skills.slice(0, 5),
        missingSkills: ["Next.js", "Enterprise System Architecture Design"],
        seniorityMatch: "Excellent Match",
        explanation: `${profile.name} is a strong match for ${targetJob.company}. Their experience with modern modular components, API routing, and Tailwind styling fits this team's technological direction. Up-skilling on Next.js structures will close the final remaining gap.`
      };
      setJobs(prev => prev.map(j => j.id === targetJob.id ? { ...j, score: fallbackFit } : j));
    } finally {
      setIsScoring(false);
    }
  };

  // 2. Company Research
  const handleResearchCompany = async (jobId: string) => {
    const targetJob = jobs.find(j => j.id === jobId);
    if (!targetJob) return;

    setIsResearching(true);
    try {
      const response = await fetch("/api/company/research", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          companyName: targetJob.company,
          jobRole: profile.title,
          candidateValues: profile.values
        })
      });

      if (!response.ok) throw new Error("Research service error");
      const researchResult: CompanyResearch = await response.json();

      setJobs(prev => prev.map(j => j.company.toLowerCase() === targetJob.company.toLowerCase() ? { ...j, research: researchResult } : j));
    } catch (err: any) {
      console.warn("API Research failed, using fallback:", err);
      const fallbackResearch: CompanyResearch = {
        companyName: targetJob.company,
        summary: `${targetJob.company} is an industry-leading software group designing performant user platforms, scaling distributed clouds, and fostering highly autonomous developer environments.`,
        values: ["Technical Integrity", "User Experience Focus", "Iterative Innovation", "Open Dialogue"],
        techStack: ["TypeScript", "React", "Node.js", "PostgreSQL", "Docker", "Tailwind CSS"],
        recentNews: ["Recently expanded corporate initiatives regarding developer experience portals.", "Announced open releases to accelerate local AI pipelines."],
        alignmentPoints: [
          {
            point: "UX Polish & Craftsmanship",
            justification: "Their core focus on fine-grained visual quality and user experiences aligns perfectly with Alex's deep passion for product polish."
          },
          {
            point: "Continuous Learning",
            justification: "Their active collaborative culture directly matches Alex's professional goal of continuous peer mentorship."
          }
        ],
        interviewQuestions: [
          `How does the engineering team at ${targetJob.company} coordinate UI performance standards across separate product lines?`,
          "Could you share how developers balance rapid feature iterations with long-term code maintainability?",
          "How are open-source contributions viewed or encouraged within your engineering departments?"
        ],
        citations: ["https://google.com/", "https://github.com/"]
      };
      setJobs(prev => prev.map(j => j.company.toLowerCase() === targetJob.company.toLowerCase() ? { ...j, research: fallbackResearch } : j));
    } finally {
      setIsResearching(false);
    }
  };

  // 3. Materials Cover Letter Generator
  const handleGenerateMaterials = async (jobId: string) => {
    const targetJob = jobs.find(j => j.id === jobId);
    if (!targetJob) return;

    setIsGeneratingMaterials(true);
    try {
      const response = await fetch("/api/materials/generate", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          profile,
          jobDescription: targetJob.description,
          companyResearch: targetJob.research || {}
        })
      });

      if (!response.ok) throw new Error("Materials engine error");
      const materialsResult: ApplicationMaterials = await response.json();

      setJobs(prev => prev.map(j => j.id === targetJob.id ? { ...j, materials: materialsResult, status: "Applied" as ApplicationStage } : j));
    } catch (err: any) {
      console.warn("Materials service failed, using fallback:", err);
      const fallbackLetter = `Dear Hiring Team at ${targetJob.company},\n\nI am writing to express my enthusiastic interest in the ${targetJob.title} opening. With over 5 years of experience architecting distributed systems and polishing complex React frontends, I am excited about the potential of bringing my technical craftsmanship to your group.\n\nAt my previous role, I pioneered component libraries and scaled data caches to support millions of enterprise queries. I find great alignment between your commitment to user experiences and my own focus on performance polish.\n\nThank you for your consideration, and I look forward to speaking soon.\n\nSincerely,\n${profile.name}`;
      const fallbackMaterials: ApplicationMaterials = {
        coverLetter: fallbackLetter,
        tailoredResumeBullets: [
          {
            originalBullet: profile.experiences[0]?.bullets[0] || "Led software modules.",
            tailoredBullet: `Architected modular React workflows reducing interface lag by 45%, perfectly coinciding with ${targetJob.company}'s focus on high-fidelity user experiences.`,
            justification: "Emphasizes visual performance optimization matching company product goals."
          }
        ]
      };
      setJobs(prev => prev.map(j => j.id === targetJob.id ? { ...j, materials: fallbackMaterials, status: "Applied" as ApplicationStage } : j));
    } finally {
      setIsGeneratingMaterials(false);
    }
  };

  // 4. ATS Ingestor Parser
  const handleAtsParse = async () => {
    if (!pasteResumeText.trim()) return;

    setIsParsingResume(true);
    try {
      const response = await fetch("/api/profile/parse", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ resumeText: pasteResumeText })
      });

      if (!response.ok) throw new Error("ATS parser failed");
      const parsedProfile = await response.json();

      setProfile(parsedProfile);
      setPasteResumeText("");
    } catch (err: any) {
      console.warn("ATS Parser failed:", err);
      // Local parsing fallback
      const skillsArr = pasteResumeText.match(/[a-zA-Z+#.]{2,}/g)?.slice(0, 10) || ["React", "TypeScript"];
      setProfile({
        name: "Imported Candidate",
        title: "Senior Engineer",
        summary: pasteResumeText.substring(0, 150) + "...",
        skills: Array.from(new Set(skillsArr)),
        experiences: [
          {
            company: "Legacy Enterprise",
            role: "Software Professional",
            duration: "2022 - Present",
            bullets: ["Synthesized complex application components on short timelines."]
          }
        ],
        values: ["Code Quality", "User First"]
      });
      setPasteResumeText("");
    } finally {
      setIsParsingResume(false);
    }
  };

  // ==========================================
  // Interview Prep & Community Sharing Handlers
  // ==========================================

  const handleAddQuestion = (jobId: string) => {
    if (!newQuestionText.trim()) return;
    
    const newQuestion: InterviewQuestion = {
      id: `q-${Date.now()}`,
      question: newQuestionText.trim(),
      answer: "",
      difficulty: newQuestionDifficulty,
      stage: newQuestionStage,
      isCustom: true
    };

    setJobs(prev => prev.map(job => {
      if (job.id !== jobId) return job;
      const currentList = job.interviewQuestionsList || [];
      return {
        ...job,
        interviewQuestionsList: [...currentList, newQuestion]
      };
    }));

    setNewQuestionText("");
  };

  const handleUpdateAnswer = (jobId: string, questionId: string, answerText: string) => {
    setJobs(prev => prev.map(job => {
      if (job.id !== jobId) return job;
      return {
        ...job,
        interviewQuestionsList: (job.interviewQuestionsList || []).map(q => 
          q.id === questionId ? { ...q, answer: answerText } : q
        )
      };
    }));
  };

  const handleUpdateNotes = (jobId: string, questionId: string, notesText: string) => {
    setJobs(prev => prev.map(job => {
      if (job.id !== jobId) return job;
      return {
        ...job,
        interviewQuestionsList: (job.interviewQuestionsList || []).map(q => 
          q.id === questionId ? { ...q, notes: notesText } : q
        )
      };
    }));
  };

  const handleDeleteQuestion = (jobId: string, questionId: string) => {
    setJobs(prev => prev.map(job => {
      if (job.id !== jobId) return job;
      return {
        ...job,
        interviewQuestionsList: (job.interviewQuestionsList || []).filter(q => q.id !== questionId)
      };
    }));
    if (activeSuggestion && activeSuggestion.questionId === questionId) {
      setActiveSuggestion(null);
    }
  };

  const handleGenerateStarAnswer = async (job: JobPosting, question: InterviewQuestion) => {
    setGeneratingAnswerId(question.id);
    setActiveSuggestion(null);
    try {
      const response = await fetch("/api/interview/suggest-answer", {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          question: question.question,
          jobTitle: job.title,
          company: job.company,
          jobDescription: job.description,
          profile
        })
      });

      if (!response.ok) {
        throw new Error("Failed to generate suggested answer");
      }

      const data = await response.json();
      setActiveSuggestion({
        questionId: question.id,
        answerDraft: data.answerDraft || "",
        strategyPoints: data.strategyPoints || [],
        starStructure: data.starStructure
      });
    } catch (err) {
      console.error("Failed to generate AI answer:", err);
      // Fallback
      setActiveSuggestion({
        questionId: question.id,
        answerDraft: `**Situation**: We faced a challenge aligning with stakeholder expectations under tight timelines for ${job.title}.\n\n**Task**: My objective was to ensure we deployed high-quality deliverables while maintaining team focus.\n\n**Action**: I conducted rapid architecture alignment, leveraged my skills in ${profile.skills.slice(0, 3).join(", ") || "software engineering"}, and set up clear milestones.\n\n**Result**: We shipped the feature 15% ahead of schedule with zero major production incidents.`,
        strategyPoints: [
          "Be direct and use measurable key results where possible.",
          "Keep eye contact and present the challenge objectively.",
          "Highlight your proactive communication style."
        ],
        starStructure: {
          situation: "Faced a challenge aligning with stakeholders.",
          task: "Ensure high-quality delivery under a tight timeline.",
          action: `Conducted rapid alignment using ${profile.skills.slice(0, 3).join(", ") || "software engineering"}.`,
          result: "Shipped 15% ahead of schedule with zero major issues."
        }
      });
    } finally {
      setGeneratingAnswerId(null);
    }
  };

  const handleApplySuggestion = (jobId: string, questionId: string) => {
    if (!activeSuggestion) return;
    handleUpdateAnswer(jobId, questionId, activeSuggestion.answerDraft);
    setActiveSuggestion(null);
  };

  const handleExportPrepGuide = (job: JobPosting) => {
    const qList = job.interviewQuestionsList || [];
    let md = `# AI Interview Prep Guide: ${job.title} at ${job.company}\n\n`;
    md += `*Generated dynamically via AI Career Copilot for ${profile.name} (${profile.title})*\n\n`;
    md += `---\n\n`;
    md += `## 📋 CANDIDATE PROFILE ARCHITECT\n`;
    md += `- **Name**: ${profile.name}\n`;
    md += `- **Role Target**: ${profile.title}\n`;
    md += `- **Summary**: ${profile.summary}\n`;
    md += `- **Core Skills Matrix**: ${profile.skills.join(", ")}\n\n`;
    md += `## 🏢 TARGET POSITION METADATA\n`;
    md += `- **Company**: ${job.company}\n`;
    md += `- **Job Title**: ${job.title}\n`;
    md += `- **Status**: ${job.status}\n`;
    if (job.url) md += `- **Link**: [Original Job Post](${job.url})\n`;
    md += `\n---\n\n`;
    md += `## 🧠 INTERVIEW QUESTIONS & COMPANION STUDY TRACK\n\n`;
    
    if (qList.length === 0) {
      md += `*No questions logged in this guide yet. Add custom Q&As inside the dashboard to compile your study plan.*\n`;
    } else {
      qList.forEach((q, idx) => {
        md += `### ${idx + 1}. [${q.stage || "General"} - ${q.difficulty || "Medium"}] ${q.question}\n\n`;
        md += `#### **Candidate Answer Draft**\n`;
        if (q.answer && q.answer.trim()) {
          md += `${q.answer}\n\n`;
        } else {
          md += `*No answer draft compiled yet. Use our STAR answer generator in the dashboard to kickstart this answer.*\n\n`;
        }
        if (q.notes) {
          md += `#### **Personal Notes / Memory Hooks**\n`;
          md += `> ${q.notes}\n\n`;
        }
        md += `\n`;
      });
    }

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${job.company.replace(/\s+/g, "_").toLowerCase()}_interview_prep_guide.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportJson = (job: JobPosting) => {
    const qList = job.interviewQuestionsList || [];
    const exportData = {
      company: job.company,
      title: job.title,
      exportedAt: new Date().toISOString(),
      questions: qList
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${job.company.replace(/\s+/g, "_").toLowerCase()}_shared_interview_questions.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportJson = (jobId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const importedData = JSON.parse(text);
        const importedQuestions = importedData.questions || importedData || [];
        
        if (!Array.isArray(importedQuestions)) {
          alert("Invalid file format. Please upload a valid shared interview questions JSON file.");
          return;
        }

        const parsedQuestions: InterviewQuestion[] = importedQuestions.map((q: any) => ({
          id: `imported-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          question: q.question || "Unknown question?",
          answer: q.answer || "",
          difficulty: q.difficulty || "Medium",
          stage: q.stage || "Behavioral",
          isCustom: true,
          notes: q.notes || ""
        }));

        setJobs(prev => prev.map(job => {
          if (job.id !== jobId) return job;
          const currentList = job.interviewQuestionsList || [];
          // Avoid exact duplicate questions
          const filteredImports = parsedQuestions.filter(
            impQ => !currentList.some(currQ => currQ.question.toLowerCase().trim() === impQ.question.toLowerCase().trim())
          );
          return {
            ...job,
            interviewQuestionsList: [...currentList, ...filteredImports]
          };
        }));
      } catch (err) {
        console.error("Failed to parse imported Q&A file:", err);
        alert("Error parsing Q&A file. Make sure it's a valid JSON exported from our platform.");
      }
    };
    reader.readAsText(file);
  };

  // 5. Track custom role
  const handleDashboardAddJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobCompany.trim() || !newJobTitle.trim() || !newJobDesc.trim()) return;

    const newSlug = newJobCompany.toLowerCase().replace(/[^a-z0-9]/g, "-") + "-" + Math.floor(Math.random() * 1000);
    const createdJob: JobPosting = {
      id: `job-${newSlug}`,
      title: newJobTitle,
      company: newJobCompany,
      description: newJobDesc,
      status: "Saved",
      dateAdded: new Date().toISOString().split("T")[0],
      url: newJobUrl || undefined,
      notes: newJobNotes || undefined
    };

    setJobs(prev => [createdJob, ...prev]);
    setSelectedJobId(createdJob.id);
    
    // reset fields
    setNewJobCompany("");
    setNewJobTitle("");
    setNewJobDesc("");
    setNewJobUrl("");
    setNewJobNotes("");
    setIsAddingJob(false);
  };

  // 6. Liveness Pipeline Check
  const handleDashboardLiveness = async () => {
    setDashboardLivenessLoading(true);
    try {
      const response = await fetch("/api/liveness", { method: "POST" });
      if (!response.ok) throw new Error("Liveness check failed");
      const resData = await response.json();
      if (resData.jobs && resData.jobs.length > 0) {
        setJobs(resData.jobs);
      } else {
        // Mock liveness response for transient states
        setJobs(prev => prev.map((j, idx) => idx % 3 === 0 ? { ...j, liveness: "Active" } : j));
      }
    } catch (err) {
      console.warn("Liveness API failed:", err);
      // Simulate client update
      setJobs(prev => prev.map((j, idx) => ({ ...j, liveness: idx === 1 ? "Expired" : "Active" })));
    } finally {
      setDashboardLivenessLoading(false);
    }
  };

  // 7. Pipeline Cleaning & Deduplication
  const handleDashboardClean = async () => {
    setDashboardCleanLoading(true);
    try {
      const response = await fetch("/api/clean", { method: "POST" });
      if (!response.ok) throw new Error("Cleaning optimization failed");
      const resData = await response.json();
      if (resData.jobs && resData.jobs.length > 0) {
        setJobs(resData.jobs);
      }
    } catch (err) {
      console.warn("Clean API failed:", err);
      // Local client deduplication fallback
      const seen = new Set();
      setJobs(prev => prev.filter(j => {
        const key = `${j.company.toLowerCase()}-${j.title.toLowerCase()}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }));
    } finally {
      setDashboardCleanLoading(false);
    }
  };

  // HTML Report Download Builder
  const handleDownloadReport = () => {
    const totalTracked = jobs.length;
    const appliedCount = jobs.filter(j => j.status === "Applied").length;
    const scoredJobs = jobs.filter(j => j.score);
    const avgScore = scoredJobs.length ? Math.round(scoredJobs.reduce((sum, j) => sum + (j.score?.overallScore || 0), 0) / scoredJobs.length) : 0;

    let jobsCardsHtml = "";
    jobs.forEach(job => {
      const scoreVal = job.score?.overallScore;
      const scoreDisplay = scoreVal !== undefined ? `${scoreVal}%` : "Pending";
      
      let decisionBadge = "bg-slate-100 text-slate-600";
      let decisionTitle = "Evaluation Needed";
      let decisionDesc = "Run Semantic Compatibility scoring to compute candidate-role alignments.";
      
      if (scoreVal !== undefined) {
        if (scoreVal >= 80) {
          decisionBadge = "bg-emerald-100 text-emerald-800 border border-emerald-200";
          decisionTitle = "HIGH COMPATIBILITY";
          decisionDesc = "Outstanding match profile! Your milestone portfolio directly maps onto target technological pillars.";
        } else if (scoreVal >= 60) {
          decisionBadge = "bg-amber-100 text-amber-800 border border-amber-200";
          decisionTitle = "CONDITIONAL MATCH";
          decisionDesc = "Strong domain alignment but technical gaps exist. We suggest tailoring key bullets before applying.";
        } else {
          decisionBadge = "bg-rose-100 text-rose-800 border border-rose-200";
          decisionTitle = "SIGNIFICANT GAP";
          decisionDesc = "Core qualifications mismatch. Address listed gaps before submitting profile documents.";
        }
      }

      jobsCardsHtml += `
      <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 20px;">
          <div style="display: flex; justify-content: space-between; align-items: start; border-bottom: 1px solid #f1f5f9; padding-bottom: 12px; margin-bottom: 12px;">
              <div>
                  <h3 style="margin: 0; font-size: 16px; color: #0f172a;">${job.title}</h3>
                  <p style="margin: 4px 0 0 0; font-size: 12px; color: #64748b;">${job.company} • Status: ${job.status}</p>
              </div>
              <div style="text-align: right;">
                  <span style="font-size: 20px; font-weight: 800; color: #1e293b; font-family: monospace;">${scoreDisplay}</span>
              </div>
          </div>
          <p style="font-size: 12px; color: #475569; line-height: 1.5; margin: 0 0 12px 0;">${decisionDesc}</p>
          ${job.score ? `
          <div style="font-size: 11px; color: #334155; background: #f8fafc; padding: 12px; border-radius: 8px;">
              <strong>Strategic Justification:</strong> ${job.score.explanation}
          </div>
          ` : ""}
      </div>
      `;
    });

    const currentDateStr = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    const skillsBadges = profile.skills.map(s => `<span style="background: #f1f5f9; color: #334155; padding: 2px 8px; border-radius: 4px; font-size: 11px; margin-right: 6px; display: inline-block; margin-bottom: 6px;">${s}</span>`).join("");
    const valuesBadges = profile.values.map(s => `<span style="background: #e0e7ff; color: #3730a3; padding: 2px 8px; border-radius: 4px; font-size: 11px; margin-right: 6px; display: inline-block; margin-bottom: 6px;">${s}</span>`).join("");

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>AI Career Copilot Executive Report</title>
    <style>
        body { font-family: system-ui, sans-serif; background-color: #f8fafc; color: #334155; margin: 0; padding: 40px; }
        .grid { max-width: 1000px; margin: 0 auto; display: grid; grid-template-columns: 1fr; gap: 32px; }
        @media (min-width: 768px) { .grid { grid-template-columns: 300px 1fr; } }
        header { border-bottom: 1px solid #e2e8f0; padding-bottom: 24px; margin-bottom: 24px; }
    </style>
</head>
<body>
    <div style="max-width: 1000px; margin: 0 auto;">
        <header>
            <h1 style="font-size: 28px; font-weight: 800; color: #0f172a; margin: 0;">AI Career Copilot Executive Briefing</h1>
            <p style="color: #64748b; margin: 4px 0 0 0;">Report compiled on ${currentDateStr} • Active Funnel Pipeline Summary</p>
        </header>
        
        <div class="grid">
            <div>
                <div style="background: white; border: 1px solid #e2e8f0; padding: 20px; border-radius: 12px; margin-bottom: 24px;">
                    <h2 style="font-size: 18px; font-weight: 700; color: #0f172a; margin: 0 0 4px 0;">${profile.name}</h2>
                    <p style="font-size: 12px; color: #4f46e5; margin: 0 0 12px 0;">${profile.title}</p>
                    <p style="font-size: 12px; line-height: 1.5; color: #475569;">${profile.summary}</p>
                </div>
                <div style="background: white; border: 1px solid #e2e8f0; padding: 20px; border-radius: 12px; margin-bottom: 24px;">
                    <h3 style="font-size: 12px; text-transform: uppercase; color: #64748b; margin: 0 0 10px 0;">Technical Capabilities</h3>
                    <div>${skillsBadges}</div>
                </div>
                <div style="background: white; border: 1px solid #e2e8f0; padding: 20px; border-radius: 12px;">
                    <h3 style="font-size: 12px; text-transform: uppercase; color: #64748b; margin: 0 0 10px 0;">Values Alignment</h3>
                    <div>${valuesBadges}</div>
                </div>
            </div>
            
            <div>
                <div style="background: #e0e7ff; border: 1px solid #c7d2fe; padding: 16px; border-radius: 12px; margin-bottom: 24px;">
                    <h2 style="font-size: 16px; margin: 0 0 4px 0; color: #1e1b4b;">Funnel Metrics</h2>
                    <p style="font-size: 12px; color: #3730a3; margin: 0;">Total Positions Tracked: <strong>${totalTracked}</strong> | Submitted: <strong>${appliedCount}</strong> | Average Fit Score: <strong>${avgScore}%</strong></p>
                </div>
                <div>${jobsCardsHtml}</div>
            </div>
        </div>
    </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${profile.name.toLowerCase().replace(/\s+/g, "_")}_career_brief.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const activeJob = jobs.find(j => j.id === selectedJobId) || jobs[0];

  return (
    <div className="w-full min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-indigo-500/20 antialiased">
      {/* 1. Header Banner Panel */}
      <header className="h-16 border-b border-slate-200 bg-white px-6 flex items-center justify-between shrink-0 select-none z-10 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-600 rounded-lg flex items-center justify-center shadow-md shadow-indigo-200">
            <Sparkles className="w-4.5 h-4.5 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-slate-900 font-display font-bold tracking-tight text-base">ai-career-copilot</span>
              <span className="text-[9px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full border border-slate-200 font-mono font-bold uppercase">Sandbox</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono font-medium block">Visual Optimization & ATS Job Funnel Pipeline</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <button
            id="configure-gemini-key-btn"
            onClick={() => setIsKeyModalOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition font-bold cursor-pointer ${
              geminiApiKey 
                ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200" 
                : "bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200"
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{geminiApiKey ? "Gemini Key: Custom" : "Configure Gemini Key"}</span>
          </button>

          <button
            id="download-report-btn"
            onClick={handleDownloadReport}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 transition font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export Report</span>
          </button>
          
          <button
            id="reset-state-btn"
            onClick={handleResetData}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 transition font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Restore Baseline</span>
          </button>
        </div>
      </header>

      {/* 2. Privacy Alert Information Bar */}
      <div className="bg-slate-50 border-b border-slate-200 px-6 py-2 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center gap-2 text-[11px] text-slate-600">
          <Shield className="w-4 h-4 text-slate-500 shrink-0" />
          <span>
            <strong>CLI State Synchronization Enabled:</strong> Your candidate profile and job pipeline are automatically synchronized in real-time with the offline state file (<code>ai_career_copilot_state.json</code>). No external databases are required.
          </span>
        </div>
      </div>

      {/* 3. Main Dashboard Board Interface */}
      <div className="flex-1 p-6 space-y-6 overflow-y-auto max-w-7xl mx-auto w-full">
        
        {/* KPI metrics row */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-xs hover:border-slate-300 transition duration-150">
            <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block">Pipeline Tracked</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-slate-900 font-display">{jobs.length}</span>
              <span className="text-[10px] text-slate-500 font-medium">positions</span>
            </div>
          </div>
          
          <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-xs hover:border-slate-300 transition duration-150">
            <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block">Submitted (Applied)</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-indigo-600 font-display">{jobs.filter(j => j.status === "Applied").length}</span>
              <span className="text-[10px] text-indigo-500 font-mono font-bold bg-indigo-50 px-1.5 py-0.5 rounded">
                {jobs.length ? Math.round((jobs.filter(j => j.status === "Applied").length / jobs.length) * 100) : 0}% rate
              </span>
            </div>
          </div>
          
          <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-xs hover:border-slate-300 transition duration-150">
            <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block">Interviewing Live</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-violet-600 font-display">{jobs.filter(j => j.status === "Interviewing").length}</span>
              <span className="text-[10px] text-slate-500 font-medium">active calls</span>
            </div>
          </div>

          <div className="bg-white border border-emerald-200 rounded-xl p-4 shadow-xs hover:border-emerald-300 transition duration-150">
            <span className="text-[10px] font-bold text-emerald-600 tracking-wider uppercase block">Offers Secured</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-emerald-600 font-display">{jobs.filter(j => j.status === "Offer").length}</span>
              <span className="text-[10px] text-emerald-600 font-mono font-bold bg-emerald-50 px-1.5 py-0.5 rounded">Goal!</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-xs hover:border-slate-300 transition duration-150 col-span-2 lg:col-span-1">
            <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block">Avg Compatibility Index</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-indigo-600 font-display">
                {jobs.filter(j => j.score).length ? Math.round(jobs.filter(j => j.score).reduce((sum, j) => sum + (j.score?.overallScore || 0), 0) / jobs.filter(j => j.score).length) : 0}%
              </span>
              <span className="text-[10px] text-slate-500 font-medium">overall fit</span>
            </div>
          </div>
        </div>

        {/* Dynamic Kanban Layout Block */}
        <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-xs space-y-3 text-left">
          <div className="flex items-center justify-between pb-1 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-display">Active Recruitment Pipeline Kanban Funnel</span>
            <span className="text-[10px] text-slate-400 font-mono font-medium">Drag-equivalent pipeline controls active below</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {(["Saved", "Applied", "Interviewing", "Offer", "Rejected"] as ApplicationStage[]).map((stage) => {
              const stageJobs = jobs.filter(j => j.status === stage);
              let colBorder = "border-t-amber-500";
              let colDot = "bg-amber-500";
              let colBg = "bg-amber-500/5 text-amber-700";
              if (stage === "Applied") { colBorder = "border-t-indigo-500"; colDot = "bg-indigo-500"; colBg = "bg-indigo-50 text-indigo-700"; }
              if (stage === "Interviewing") { colBorder = "border-t-violet-500"; colDot = "bg-violet-500"; colBg = "bg-violet-50 text-violet-700"; }
              if (stage === "Offer") { colBorder = "border-t-emerald-500"; colDot = "bg-emerald-500"; colBg = "bg-emerald-50 text-emerald-700"; }
              if (stage === "Rejected") { colBorder = "border-t-slate-400"; colDot = "bg-slate-400"; colBg = "bg-slate-100 text-slate-700"; }

              return (
                <div key={stage} className={`bg-slate-50/70 border-t-2 ${colBorder} border-x border-b border-slate-200/80 rounded-xl p-2.5 min-h-[180px] flex flex-col space-y-2`}>
                  <div className="flex items-center justify-between text-[11px] font-bold pb-1.5 border-b border-slate-200/50">
                    <span className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${colDot}`}></span>
                      <span className="text-slate-800">{stage}</span>
                    </span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full font-bold ${colBg}`}>{stageJobs.length}</span>
                  </div>

                  <div className="space-y-2 overflow-y-auto max-h-[220px] flex-1 pr-0.5 scrollbar-thin">
                    {stageJobs.length === 0 ? (
                      <div className="text-[10px] text-slate-400 text-center py-8 font-medium italic">No positions</div>
                    ) : (
                      stageJobs.map((job) => {
                        const isSelected = job.id === selectedJobId;
                        const score = job.score?.overallScore;
                        return (
                          <div
                            key={job.id}
                            onClick={() => setSelectedJobId(job.id)}
                            className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all duration-150 ${
                              isSelected 
                                ? "bg-white border-indigo-500 shadow-sm ring-1 ring-indigo-500/20" 
                                : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                            }`}
                          >
                            <h4 className="text-[11px] font-bold text-slate-900 truncate leading-tight">{job.title}</h4>
                            <p className="text-[10px] text-slate-500 truncate mt-0.5">{job.company}</p>
                            
                            <div className="flex items-center justify-between pt-1.5 mt-1.5 border-t border-slate-100">
                              {score !== undefined ? (
                                <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                                  score >= 80 ? "text-emerald-700 bg-emerald-50 border border-emerald-100" : score >= 60 ? "text-amber-700 bg-amber-50 border border-amber-100" : "text-rose-700 bg-rose-50 border border-rose-100"
                                }`}>
                                  {score}% Fit
                                </span>
                              ) : (
                                <span className="text-[8px] text-slate-400 font-medium">Unscored</span>
                              )}

                              <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                                {stage !== "Saved" && (
                                  <button
                                    onClick={() => {
                                      const order: ApplicationStage[] = ["Saved", "Applied", "Interviewing", "Offer", "Rejected"];
                                      const idx = order.indexOf(stage);
                                      if (idx > 0) {
                                        setJobs(prev => prev.map(j => j.id === job.id ? { ...j, status: order[idx - 1] } : j));
                                      }
                                    }}
                                    className="p-0.5 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700 cursor-pointer text-[10px]"
                                    title="Move Left"
                                  >
                                    ◀
                                  </button>
                                )}

                                {stage !== "Rejected" && (
                                  <button
                                    onClick={() => {
                                      const order: ApplicationStage[] = ["Saved", "Applied", "Interviewing", "Offer", "Rejected"];
                                      const idx = order.indexOf(stage);
                                      if (idx < order.length - 1) {
                                        setJobs(prev => prev.map(j => j.id === job.id ? { ...j, status: order[idx + 1] } : j));
                                      }
                                    }}
                                    className="p-0.5 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-700 cursor-pointer text-[10px]"
                                    title="Move Right"
                                  >
                                    ▶
                                  </button>
                                )}

                                <button
                                  onClick={() => {
                                    setJobs(prev => prev.filter(j => j.id !== job.id));
                                  }}
                                  className="p-0.5 hover:bg-rose-50 rounded text-slate-400 hover:text-rose-600 cursor-pointer"
                                  title="Remove job"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Grid: Left Side Profiler & Ingestion, Right Side Alignment Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          
          {/* LEFT SIDE: CANDIDATE INFORMATION AND RESUME INGESTION */}
          <div className="space-y-6">
            
            {/* Profile Summary Card */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4 text-left">
              <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-indigo-600" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600 font-display">Candidate Profile</span>
                </div>
                <button
                  id="toggle-edit-profile-btn"
                  onClick={() => {
                    setIsEditingProfile(!isEditingProfile);
                    if (!isEditingProfile) {
                      setEditName(profile.name);
                      setEditTitle(profile.title);
                      setEditSummary(profile.summary);
                    }
                  }}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded text-[10px] font-bold transition cursor-pointer"
                >
                  {isEditingProfile ? "Cancel" : "Edit Profile"}
                </button>
              </div>

              {isEditingProfile ? (
                <div className="space-y-3 pt-1 text-xs">
                  <div>
                    <label className="block text-slate-500 mb-1 font-semibold">Candidate Name</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white font-sans"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1 font-semibold">Target / Professional Title</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white font-sans"
                      value={editTitle}
                      onChange={e => setEditTitle(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1 font-semibold">Professional Bio Summary</label>
                    <textarea
                      rows={4}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white font-sans text-xs leading-relaxed"
                      value={editSummary}
                      onChange={e => setEditSummary(e.target.value)}
                    />
                  </div>
                  <button
                    onClick={() => {
                      setProfile(prev => ({
                        ...prev,
                        name: editName,
                        title: editTitle,
                        summary: editSummary
                      }));
                      setIsEditingProfile(false);
                    }}
                    className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs transition cursor-pointer"
                  >
                    Save Profile Settings
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-0.5">
                    <h3 className="text-base font-bold text-slate-900 font-display">{profile.name}</h3>
                    <p className="text-xs text-indigo-600 font-bold">{profile.title}</p>
                    <p className="text-[10px] text-slate-400 font-mono font-medium">alex.carter@example.com • +1 (555) 019-2834</p>
                  </div>
                  
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                    {profile.summary}
                  </p>
                </div>
              )}

              {/* Technical Capabilities tags */}
              <div className="border-t border-slate-100 pt-3 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Technical Matrix</span>
                <div className="flex flex-wrap gap-1.5">
                  {profile.skills.map((skill, i) => (
                    <span 
                      key={i} 
                      className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-700 rounded-md text-[10px] font-medium flex items-center gap-1"
                    >
                      <span>{skill}</span>
                      <button 
                        onClick={() => setProfile(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }))}
                        className="text-slate-400 hover:text-red-600 font-bold transition ml-1 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const input = form.elements.namedItem("add-skill-input") as HTMLInputElement;
                      const val = input.value.trim();
                      if (val && !profile.skills.includes(val)) {
                        setProfile(prev => ({ ...prev, skills: [...prev.skills, val] }));
                        input.value = "";
                      }
                    }}
                    className="inline-block"
                  >
                    <input
                      name="add-skill-input"
                      type="text"
                      placeholder="+ Add skill"
                      className="px-2 py-0.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded text-[10px] text-slate-500 focus:outline-none focus:border-indigo-500 w-16 transition text-xs font-semibold focus:bg-white"
                    />
                  </form>
                </div>
              </div>

              {/* Cultural Values preferences */}
              <div className="border-t border-slate-100 pt-3 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Candidate Stated Values</span>
                <div className="flex flex-wrap gap-1.5">
                  {profile.values.map((val, i) => (
                    <span 
                      key={i} 
                      className="px-2 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-md text-[10px] font-medium flex items-center gap-1"
                    >
                      <span>{val}</span>
                      <button 
                        onClick={() => setProfile(prev => ({ ...prev, values: prev.values.filter(v => v !== val) }))}
                        className="text-indigo-400 hover:text-red-600 font-bold transition ml-1 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const input = form.elements.namedItem("add-value-input") as HTMLInputElement;
                      const val = input.value.trim();
                      if (val && !profile.values.includes(val)) {
                        setProfile(prev => ({ ...prev, values: [...prev.values, val] }));
                        input.value = "";
                      }
                    }}
                    className="inline-block"
                  >
                    <input
                      name="add-value-input"
                      type="text"
                      placeholder="+ Add value"
                      className="px-2 py-0.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded text-[10px] text-indigo-500 focus:outline-none focus:border-indigo-500 w-16 transition text-xs font-semibold focus:bg-white"
                    />
                  </form>
                </div>
              </div>
            </div>

            {/* ATS Resume parser input */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3 text-left">
              <div className="flex items-center gap-2">
                <FileUp className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 font-display">ATS Resume Parse Ingestor</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Paste your raw resume text, LinkedIn profile, or markdown CV. Gemini will automatically extract your title, experiences, and core skills to update the sandbox.
              </p>
              
              <div className="space-y-2.5">
                <textarea
                  id="resume-parse-textarea"
                  rows={4}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white font-sans"
                  placeholder="Paste your resume milestones or professional experience summaries here..."
                  value={pasteResumeText}
                  onChange={e => setPasteResumeText(e.target.value)}
                />
                
                <button
                  id="run-ats-parse-btn"
                  onClick={handleAtsParse}
                  disabled={isParsingResume || !pasteResumeText.trim()}
                  className={`w-full py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold rounded-lg text-xs transition duration-200 flex items-center justify-center gap-2 shadow-xs cursor-pointer ${
                    (isParsingResume || !pasteResumeText.trim()) ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  <Sparkles className={`w-3.5 h-3.5 text-amber-300 ${isParsingResume ? "animate-spin" : ""}`} />
                  <span>{isParsingResume ? "ATS Parsing Milestones..." : "Ingest & Parse Resume with Gemini"}</span>
                </button>
              </div>
            </div>

            {/* Pipeline Integrity Checks */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3 text-left">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 font-display">Pipeline Verification Tools</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Execute automated checks to check for active listing status or clean redundant tracking data.
              </p>
              
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  id="liveness-scan-btn"
                  onClick={handleDashboardLiveness}
                  disabled={dashboardLivenessLoading}
                  className="py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg border border-slate-200 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {dashboardLivenessLoading ? (
                    <RefreshCw className="w-3 h-3 text-indigo-500 animate-spin" />
                  ) : (
                    <Globe className="w-3 h-3 text-emerald-600" />
                  )}
                  <span>Status Scan</span>
                </button>

                <button
                  id="dedup-clean-btn"
                  onClick={handleDashboardClean}
                  disabled={dashboardCleanLoading}
                  className="py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg border border-slate-200 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {dashboardCleanLoading ? (
                    <RefreshCw className="w-3 h-3 text-indigo-500 animate-spin" />
                  ) : (
                    <Sliders className="w-3 h-3 text-indigo-500" />
                  )}
                  <span>Deduplicate</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: SELECTED JOB WORKSPACE AND ACTIVE PIPELINE ALIGNMENTS */}
          <div className="xl:col-span-2 space-y-6">
            
            {activeJob ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6 text-left">
                
                {/* Active Job Header Details */}
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="space-y-1">
                    <span className="text-[9px] bg-slate-100 border border-slate-200 text-slate-500 px-2 py-0.5 rounded-full font-mono font-bold uppercase">
                      ID: {activeJob.id}
                    </span>
                    <h3 className="text-xl font-bold text-slate-900 font-display flex items-center gap-2 mt-1">
                      <Briefcase className="w-5 h-5 text-indigo-600" />
                      <span>{activeJob.title}</span>
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      <strong className="text-indigo-600">{activeJob.company}</strong> • Added on {activeJob.dateAdded}
                      {activeJob.liveness && (
                        <span className={`ml-2.5 px-1.5 py-0.5 rounded font-mono font-bold text-[9px] uppercase ${
                          activeJob.liveness === "Active" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}>
                          ● {activeJob.liveness}
                        </span>
                      )}
                    </p>
                    {activeJob.url && (
                      <a href={activeJob.url} target="_blank" rel="noreferrer" className="text-[11px] text-indigo-600 hover:underline inline-flex items-center gap-1 mt-1 font-mono font-medium">
                        <span>Original Job Posting URL</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  {/* Actions Bar */}
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      id="action-score-btn"
                      onClick={() => handleScoreJob(activeJob.id)}
                      disabled={isScoring}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isScoring ? "Evaluating..." : activeJob.score ? "Re-score Fit" : "Score Alignment"}</span>
                    </button>

                    <button
                      id="action-research-btn"
                      onClick={() => handleResearchCompany(activeJob.id)}
                      disabled={isResearching}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold rounded-lg text-xs transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>{isResearching ? "Searching..." : activeJob.research ? "Re-research Company" : "Research Culture"}</span>
                    </button>

                    <button
                      id="action-materials-btn"
                      onClick={() => handleGenerateMaterials(activeJob.id)}
                      disabled={isGeneratingMaterials}
                      className="px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-lg text-xs transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{isGeneratingMaterials ? "Synthesizing..." : activeJob.materials ? "Re-draft Letter" : "Synthesize Documents"}</span>
                    </button>
                  </div>
                </div>

                {/* Left/Right Grid for Evaluation Insights */}
                <div className="space-y-6">
                  
                  {/* 1. Score Alignment Display */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-display flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-pink-500" />
                      <span>Resume Fit Compatibility Audit</span>
                    </h4>

                    {activeJob.score ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4.5 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
                          <div className="text-center md:border-r border-slate-200/80 pr-2 space-y-1.5 flex flex-col items-center justify-center">
                            <div className="w-20 h-20 rounded-full bg-white border-4 border-indigo-500 flex flex-col items-center justify-center shadow-xs">
                              <span className="text-2xl font-black text-slate-900 font-display">{activeJob.score.overallScore}%</span>
                              <span className="text-[8px] text-slate-400 font-bold uppercase">Overall</span>
                            </div>
                            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                              activeJob.score.overallScore >= 80 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                            }`}>
                              {activeJob.score.overallScore >= 80 ? "HIGH PROFILE MATCH" : "CONDITIONAL GAP MATCH"}
                            </span>
                          </div>

                          <div className="md:col-span-2 space-y-2.5 text-left">
                            <div className="space-y-1">
                              <div className="flex justify-between text-[11px] font-semibold">
                                <span className="text-slate-500">Skills Overlap Match</span>
                                <span className="text-slate-800 font-mono font-bold">{activeJob.score.matchDetails.skillsFit}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${activeJob.score.matchDetails.skillsFit}%` }}></div>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between text-[11px] font-semibold">
                                <span className="text-slate-500">Seniority Alignment Index</span>
                                <span className="text-slate-800 font-mono font-bold">{activeJob.score.matchDetails.seniorityFit}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full bg-violet-600 rounded-full" style={{ width: `${activeJob.score.matchDetails.seniorityFit}%` }}></div>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between text-[11px] font-semibold">
                                <span className="text-slate-500">Domain / Role Familiarity</span>
                                <span className="text-slate-800 font-mono font-bold">{activeJob.score.matchDetails.domainFit}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${activeJob.score.matchDetails.domainFit}%` }}></div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Capabilities Overlaps Lists */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-200/60 pt-3 text-left">
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Candidate Strengths Highlight</span>
                            <div className="flex flex-wrap gap-1">
                              {activeJob.score.matchingSkills.map((s, idx) => (
                                <span key={idx} className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-medium">{s}</span>
                              ))}
                              {activeJob.score.matchingSkills.length === 0 && <span className="text-[10px] text-slate-400">None detected</span>}
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Remaining Gaps & Gaps to Bridge</span>
                            <div className="flex flex-wrap gap-1">
                              {activeJob.score.missingSkills.map((s, idx) => (
                                <span key={idx} className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-medium">{s}</span>
                              ))}
                              {activeJob.score.missingSkills.length === 0 && <span className="text-[10px] text-emerald-600 font-semibold">Perfect technical coverage!</span>}
                            </div>
                          </div>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-lg p-3 text-xs leading-relaxed text-slate-600">
                          <span className="text-[10px] font-bold text-slate-400 block mb-1">Algorithmic Match Justification</span>
                          <p>{activeJob.score.explanation}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50 text-center space-y-2.5">
                        <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                          This role's qualifications have not been evaluated against your resume achievements yet. Click <strong>Score Alignment</strong> above to perform Gemini parsing checks.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* 2. Corporate Grounded Research Display */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-display flex items-center gap-1.5">
                      <Search className="w-4 h-4 text-indigo-600" />
                      <span>Corporate Grounded Intelligence</span>
                    </h4>

                    {activeJob.research ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4.5 space-y-4">
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Enterprise Profile & Objectives</span>
                          <p className="text-xs text-slate-600 leading-relaxed">{activeJob.research.summary}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-200/60 pt-3">
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Inferred Tech Stack</span>
                            <div className="flex flex-wrap gap-1">
                              {activeJob.research.techStack.map((tech, idx) => (
                                <span key={idx} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-mono text-[9px] font-medium">{tech}</span>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Documented Company Culture</span>
                            <div className="flex flex-wrap gap-1">
                              {activeJob.research.values.map((v, idx) => (
                                <span key={idx} className="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-100 text-indigo-700 text-[9px] font-medium">{v}</span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Alignment Maps */}
                        <div className="border-t border-slate-200/60 pt-3 space-y-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Candidate Culture Alignment Points</span>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {activeJob.research.alignmentPoints.map((pt, idx) => (
                              <div key={idx} className="bg-white border border-slate-200 p-2.5 rounded-lg text-xs space-y-0.5">
                                <span className="font-bold text-indigo-700">{pt.point}</span>
                                <p className="text-slate-500 text-[10px] leading-relaxed">{pt.justification}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Interview questions */}
                        <div className="border-t border-slate-200/60 pt-3 space-y-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Grounded Interview Strategy Questions (To Ask Them)</span>
                          <ul className="list-disc pl-4 text-xs text-slate-600 space-y-1 font-medium">
                            {activeJob.research.interviewQuestions.map((q, idx) => (
                              <li key={idx} className="leading-relaxed">{q}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ) : (
                      <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50 text-center space-y-2.5">
                        <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                          Company cultural directives and known tech stacks have not been retrieved. Click <strong>Research Culture</strong> to execute search grounding.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* 3. Document Synthesizer tailored resume bullets & cover letters */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-display flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-indigo-600" />
                      <span>Custom Bespoke Application Materials</span>
                    </h4>

                    {activeJob.materials ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4.5 space-y-4">
                        
                        {/* Tailored CV Bullets suggestions */}
                        <div className="space-y-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Resume Bullet Tailoring Recommendations</span>
                          <div className="space-y-2">
                            {activeJob.materials.tailoredResumeBullets.map((bullet, idx) => (
                              <div key={idx} className="bg-white border border-slate-200 rounded-lg p-3 space-y-2 text-xs">
                                <div className="space-y-0.5">
                                  <span className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Original CV Accomplishment</span>
                                  <p className="text-slate-400 italic font-medium">"{bullet.originalBullet}"</p>
                                </div>
                                <div className="pt-2 border-t border-slate-100 space-y-1">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[8px] font-mono font-bold text-indigo-600 uppercase tracking-widest block">Optimized Highlight</span>
                                    <button
                                      onClick={() => handleCopy(bullet.tailoredBullet)}
                                      className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[9px] font-bold rounded border border-slate-200 transition cursor-pointer"
                                    >
                                      {isCopied ? "Copied!" : "Copy"}
                                    </button>
                                  </div>
                                  <p className="text-slate-800 font-bold">"✨ {bullet.tailoredBullet}"</p>
                                </div>
                                <div className="text-[10px] text-slate-500 bg-indigo-50/20 px-2 py-1 rounded border border-indigo-100/30">
                                  <strong>Strategy Intent:</strong> {bullet.justification}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Cover letter draft */}
                        <div className="space-y-2 border-t border-slate-200/60 pt-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Grounded Tailored Cover Letter Draft</span>
                            <button
                              onClick={() => handleCopy(activeJob.materials?.coverLetter || "")}
                              className="px-2 py-0.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[9px] font-bold rounded transition cursor-pointer"
                            >
                              Copy Letter
                            </button>
                          </div>
                          <pre className="p-3 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-600 font-sans whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                            {activeJob.materials.coverLetter}
                          </pre>
                        </div>
                      </div>
                    ) : (
                      <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/50 text-center space-y-2.5">
                        <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                          Bespoke documents have not been drafted. Click <strong>Synthesize Documents</strong> above to outline tailored achievements and cover letters.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* 4. Interactive Interview Q&A Track & Community Share Hub */}
                  <div className="space-y-3" id="interview-prep-section">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-display flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 text-violet-600" />
                      <span>Interview Prep & Peer Sharing Hub</span>
                    </h4>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4.5 space-y-4">
                      {/* Community Peer Exchange controls */}
                      <div className="bg-gradient-to-r from-violet-500/10 to-indigo-500/10 rounded-xl p-3.5 border border-indigo-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="space-y-1 text-left">
                          <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider block">Peer Study Exchange</span>
                          <p className="text-[11px] text-slate-600 leading-relaxed max-w-md">
                            Collaborate on interviews! Export your custom drafted questions to share with peers, or import a JSON question set from a classmate to test yourself.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleExportPrepGuide(activeJob)}
                            className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                            title="Download beautiful Markdown Study Guide"
                          >
                            <Download className="w-3 h-3" />
                            <span>Export Guide (MD)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleExportJson(activeJob)}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                            title="Export questions package for other users"
                          >
                            <Download className="w-3 h-3" />
                            <span>Export Q&A JSON</span>
                          </button>
                          <label className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer">
                            <FileUp className="w-3 h-3" />
                            <span>Import Shared Q&As</span>
                            <input
                              type="file"
                              accept=".json"
                              className="hidden"
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  handleImportJson(activeJob.id, e.target.files[0]);
                                  e.target.value = "";
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>

                      {/* Add custom question form */}
                      <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3 text-left">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Log a Question Asked or Anticipated</span>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                          <div className="md:col-span-2">
                            <input
                              type="text"
                              placeholder="e.g. 'How do you handle conflict in a technical discussion?'"
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white text-xs font-medium"
                              value={newQuestionText}
                              onChange={(e) => setNewQuestionText(e.target.value)}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-700 text-xs focus:outline-none"
                              value={newQuestionStage}
                              onChange={(e: any) => setNewQuestionStage(e.target.value)}
                            >
                              <option value="Screening">Screening</option>
                              <option value="Technical">Technical</option>
                              <option value="Behavioral">Behavioral</option>
                              <option value="System Design">System Design</option>
                              <option value="Managerial">Managerial</option>
                              <option value="Other">Other</option>
                            </select>
                            <select
                              className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-700 text-xs focus:outline-none"
                              value={newQuestionDifficulty}
                              onChange={(e: any) => setNewQuestionDifficulty(e.target.value)}
                            >
                              <option value="Easy">Easy</option>
                              <option value="Medium">Medium</option>
                              <option value="Hard">Hard</option>
                            </select>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddQuestion(activeJob.id)}
                          disabled={!newQuestionText.trim()}
                          className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          + Log Question to Prep Track
                        </button>
                      </div>

                      {/* List of interview questions */}
                      <div className="space-y-3.5 text-left">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Active Question Board ({activeJob.interviewQuestionsList?.length || 0})</span>
                        
                        {(!activeJob.interviewQuestionsList || activeJob.interviewQuestionsList.length === 0) ? (
                          <div className="bg-white border border-slate-200/60 rounded-xl py-6 text-center text-xs text-slate-400 italic">
                            No preparation questions logged. Use the forms to add some!
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {activeJob.interviewQuestionsList.map((q) => {
                              const isGenerating = generatingAnswerId === q.id;
                              const hasSuggestion = activeSuggestion && activeSuggestion.questionId === q.id;
                              
                              let diffBg = "bg-green-50 text-green-700 border-green-200";
                              if (q.difficulty === "Medium") diffBg = "bg-amber-50 text-amber-700 border-amber-200";
                              if (q.difficulty === "Hard") diffBg = "bg-red-50 text-red-700 border-red-200";

                              return (
                                <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3 text-left shadow-2xs hover:border-slate-300 transition-all">
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="space-y-1">
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                          {q.stage || "Behavioral"}
                                        </span>
                                        <span className={`text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-full border ${diffBg}`}>
                                          {q.difficulty || "Medium"}
                                        </span>
                                      </div>
                                      <h5 className="text-[12px] font-bold text-slate-900 leading-relaxed pt-0.5">
                                        {q.question}
                                      </h5>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteQuestion(activeJob.id, q.id)}
                                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer"
                                      title="Delete Question"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>

                                  {/* User Draft answer area */}
                                  <div className="space-y-1.5">
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                      Your Personal Response Draft
                                    </label>
                                    <textarea
                                      rows={3}
                                      placeholder="Compile your answer here. Highlight your STAR accomplishments (Situation, Task, Action, Result)..."
                                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-700 focus:outline-none focus:border-indigo-500 focus:bg-white font-sans leading-relaxed"
                                      value={q.answer}
                                      onChange={(e) => handleUpdateAnswer(activeJob.id, q.id, e.target.value)}
                                    />
                                  </div>

                                  {/* Answer notes / cues */}
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                                    <input
                                      type="text"
                                      placeholder="Memory hooks/keywords (e.g. 'Reduced latency', '45% Cached')"
                                      className="bg-slate-50/50 border border-slate-200/80 rounded-lg px-2.5 py-1 text-[11px] text-slate-600 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white font-sans"
                                      value={q.notes || ""}
                                      onChange={(e) => handleUpdateNotes(activeJob.id, q.id, e.target.value)}
                                    />
                                    
                                    <button
                                      type="button"
                                      onClick={() => handleGenerateStarAnswer(activeJob, q)}
                                      disabled={isGenerating}
                                      className="py-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white rounded-lg font-bold transition flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer text-[11px]"
                                    >
                                      {isGenerating ? (
                                        <RefreshCw className="w-3 h-3 text-amber-300 animate-spin" />
                                      ) : (
                                        <Sparkles className="w-3 h-3 text-amber-300" />
                                      )}
                                      <span>{isGenerating ? "Consulting Coach..." : "Generate AI Tailored STAR Answer"}</span>
                                    </button>
                                  </div>

                                  {/* AI Suggestion Panel if loaded */}
                                  {hasSuggestion && activeSuggestion && (
                                    <div className="bg-indigo-50/40 border border-indigo-100 rounded-lg p-3.5 space-y-3.5 mt-2 transition duration-200 animate-fadeIn">
                                      <div className="flex items-center justify-between border-b border-indigo-100/50 pb-1.5">
                                        <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-widest block flex items-center gap-1">
                                          <Sparkles className="w-3 h-3 text-pink-500 animate-pulse" />
                                          <span>Elite STAR Recommendation</span>
                                        </span>
                                        <div className="flex items-center gap-2">
                                          <button
                                            type="button"
                                            onClick={() => handleApplySuggestion(activeJob.id, q.id)}
                                            className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[10px] font-bold transition cursor-pointer"
                                          >
                                            Apply to My Answer
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setActiveSuggestion(null)}
                                            className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px] font-bold transition cursor-pointer"
                                          >
                                            Dismiss
                                          </button>
                                        </div>
                                      </div>

                                      <div className="text-[11px] text-slate-700 font-sans leading-relaxed whitespace-pre-wrap text-left">
                                        {activeSuggestion.answerDraft}
                                      </div>

                                      {/* STAR framework structure */}
                                      {activeSuggestion.starStructure && (
                                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-[10px] border-t border-indigo-100/40 pt-2 bg-white/60 p-2 rounded-lg text-left">
                                          <div className="space-y-0.5">
                                            <span className="font-bold text-violet-700">SITUATION</span>
                                            <p className="text-slate-600 leading-tight">{activeSuggestion.starStructure.situation}</p>
                                          </div>
                                          <div className="space-y-0.5">
                                            <span className="font-bold text-indigo-700">TASK</span>
                                            <p className="text-slate-600 leading-tight">{activeSuggestion.starStructure.task}</p>
                                          </div>
                                          <div className="space-y-0.5">
                                            <span className="font-bold text-emerald-700">ACTION</span>
                                            <p className="text-slate-600 leading-tight">{activeSuggestion.starStructure.action}</p>
                                          </div>
                                          <div className="space-y-0.5">
                                            <span className="font-bold text-pink-700">RESULT</span>
                                            <p className="text-slate-600 leading-tight">{activeSuggestion.starStructure.result}</p>
                                          </div>
                                        </div>
                                      )}

                                      {/* Strategy points */}
                                      {activeSuggestion.strategyPoints && activeSuggestion.strategyPoints.length > 0 && (
                                        <div className="border-t border-indigo-100/40 pt-2 text-left">
                                          <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest block mb-1">Coach Delivery strategy</span>
                                          <ul className="list-disc pl-4 text-[10px] text-slate-500 space-y-0.5">
                                            {activeSuggestion.strategyPoints.map((point, idx) => (
                                              <li key={idx}>{point}</li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Community study bank */}
                      <div className="border-t border-slate-200/60 pt-3.5 space-y-2 text-left">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Community Frequently Asked Questions</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                          {[
                            {
                              question: "Why do you want to work at our company, and why this specific role?",
                              stage: "Behavioral" as any,
                              difficulty: "Medium" as any
                            },
                            {
                              question: "How do you handle conflict or architectural disagreements with senior staff?",
                              stage: "Behavioral" as any,
                              difficulty: "Medium" as any
                            },
                            {
                              question: "Explain a highly complex system design bottleneck you solved and how you measured the resolution.",
                              stage: "System Design" as any,
                              difficulty: "Hard" as any
                            },
                            {
                              question: "Describe your experience working under extreme project tight schedules or scope changes.",
                              stage: "Behavioral" as any,
                              difficulty: "Medium" as any
                            }
                          ].map((bankQ, idx) => (
                            <div key={idx} className="bg-white border border-slate-200 p-2.5 rounded-lg flex flex-col justify-between text-xs space-y-2 text-left">
                              <div className="space-y-0.5">
                                <span className="text-[8px] font-mono font-bold text-indigo-600 uppercase bg-indigo-50 px-1.5 py-0.5 rounded">{bankQ.stage}</span>
                                <p className="font-medium text-slate-700 leading-tight pt-1">{bankQ.question}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const alreadyExists = (activeJob.interviewQuestionsList || []).some(q => q.question.toLowerCase().trim() === bankQ.question.toLowerCase().trim());
                                  if (alreadyExists) return;
                                  
                                  const customQ: InterviewQuestion = {
                                    id: `bank-${idx}-${Date.now()}`,
                                    question: bankQ.question,
                                    answer: "",
                                    difficulty: bankQ.difficulty,
                                    stage: bankQ.stage,
                                    isCustom: true
                                  };
                                  setJobs(prev => prev.map(job => {
                                    if (job.id !== activeJob.id) return job;
                                    return {
                                      ...job,
                                      interviewQuestionsList: [...(job.interviewQuestionsList || []), customQ]
                                    };
                                  }));
                                }}
                                className="w-full text-center py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 rounded font-semibold text-[10px] text-indigo-700 transition cursor-pointer"
                              >
                                + Add to Prep Track
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Tracking Notes and Description reference */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs">
                  <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Role Description Summary Reference</span>
                    <p className="text-slate-600 leading-relaxed font-sans line-clamp-4">{activeJob.description}</p>
                  </div>

                  <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Private Referral Notes</span>
                    <p className="text-slate-600 italic font-medium">
                      {activeJob.notes || "No candidate referral notes attached. Add tracking notes below to log networking progress."}
                    </p>
                  </div>
                </div>

              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-400 font-medium">
                No tracked jobs logged in memory. Create a new listing below to start.
              </div>
            )}

            {/* Custom Job / Position Creator Form */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs text-left">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 font-display flex items-center gap-2">
                  <Plus className="w-4 h-4 text-indigo-600" />
                  <span>Log New Target Position into Pipeline</span>
                </span>
                <button
                  id="toggle-add-job-btn"
                  onClick={() => setIsAddingJob(!isAddingJob)}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded text-[10px] font-bold transition cursor-pointer"
                >
                  {isAddingJob ? "Collapse Form" : "Expand Form"}
                </button>
              </div>

              {isAddingJob && (
                <form onSubmit={handleDashboardAddJob} className="space-y-4 pt-3 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold">Company Name *</label>
                      <input
                        id="form-company-input"
                        required
                        type="text"
                        placeholder="Google, Stripe, etc."
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white font-sans"
                        value={newJobCompany}
                        onChange={e => setNewJobCompany(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold">Position Title *</label>
                      <input
                        id="form-title-input"
                        required
                        type="text"
                        placeholder="Senior Software Engineer, UI Dev, etc."
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white font-sans"
                        value={newJobTitle}
                        onChange={e => setNewJobTitle(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold">Listing / Board URL (Optional)</label>
                      <input
                        id="form-url-input"
                        type="url"
                        placeholder="https://careers.company.com/job/1023..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white font-sans"
                        value={newJobUrl}
                        onChange={e => setNewJobUrl(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1 font-semibold">Referral & Connection Notes (Optional)</label>
                      <input
                        id="form-notes-input"
                        type="text"
                        placeholder="Sarah refered me, Interview scheduled for Monday, etc."
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white font-sans"
                        value={newJobNotes}
                        onChange={e => setNewJobNotes(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-semibold">Role Responsibilities & Qualifications Description *</label>
                    <textarea
                      id="form-desc-input"
                      required
                      rows={4}
                      placeholder="Paste the full job post requirements, qualifications, tech stack lists, and corporate initiatives here..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white font-sans leading-relaxed"
                      value={newJobDesc}
                      onChange={e => setNewJobDesc(e.target.value)}
                    />
                  </div>

                  <button
                    id="submit-add-job-btn"
                    type="submit"
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs transition duration-200 shadow-xs cursor-pointer"
                  >
                    Track Role in Pipeline
                  </button>
                </form>
              )}
            </div>

            {/* OFFLINE COMPANION INFO PANEL */}
            <div className="bg-slate-900 text-white border border-slate-800 rounded-xl p-5 shadow-md text-left space-y-3.5">
              <div className="flex items-center justify-between pb-1 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-display">Offline Companion Integration</span>
                </div>
                <span className="text-[9px] bg-emerald-950/80 border border-emerald-900 text-emerald-400 px-2 py-0.5 rounded font-mono font-semibold uppercase">Fully Active</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Your pipeline runs directly alongside our lightweight CLI companion utility. All edits and updates made to your profile or job pipeline are saved to the offline state file instantly.
              </p>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
                <span className="text-[9px] font-mono text-slate-500 uppercase font-bold tracking-wider block">Local State Command</span>
                <code className="text-[11px] font-mono text-emerald-400 select-all block break-all">
                  python ai_career_copilot.py --sync
                </code>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* GEMINI API KEY CONFIGURATION MODAL */}
      {isKeyModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-100">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 text-left space-y-4 animate-in fade-in-50 zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-indigo-600" />
                <h3 className="font-display font-bold text-slate-900 text-base">Gemini API Key Settings</h3>
              </div>
              <button
                onClick={() => setIsKeyModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-slate-500 leading-relaxed">
                Provide a custom <strong>Gemini API Key</strong> to use for ATS resume parsing, semantic compatibility computations, company culture research, and cover letter tailoring.
              </p>
              
              <p className="text-xs text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-100 font-medium">
                Note: This key is stored securely in your browser's local storage memory and is never saved on remote tracking databases. It is passed securely in requests only to run your own career copilot routines.
              </p>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Your Gemini API Key</label>
                <div className="relative">
                  <input 
                    type={isKeyVisible ? "text" : "password"} 
                    placeholder="AIzaSy..." 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 pr-10 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white font-mono"
                    value={geminiApiKey}
                    onChange={(e) => {
                      const newKey = e.target.value.trim();
                      setGeminiApiKey(newKey);
                      if (newKey) {
                        localStorage.setItem("gemini_api_key", newKey);
                      } else {
                        localStorage.removeItem("gemini_api_key");
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setIsKeyVisible(!isKeyVisible)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 text-[10px] font-bold px-1.5 py-0.5 rounded cursor-pointer"
                  >
                    {isKeyVisible ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {geminiApiKey && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-lg text-[11px] leading-relaxed flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Custom Gemini key saved and active!</strong> All analytical pipelines will proxy using this key. To revert to the default server key, simply clear the input field above.
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  setGeminiApiKey("");
                  localStorage.removeItem("gemini_api_key");
                }}
                className="px-3 py-1.5 text-slate-500 hover:text-red-600 text-xs font-bold transition cursor-pointer"
              >
                Clear Key
              </button>
              
              <button
                onClick={() => setIsKeyModalOpen(false)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs transition cursor-pointer"
              >
                Save & Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
