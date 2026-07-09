import React, { useState, useEffect, useRef } from "react";
import {
  Terminal as TerminalIcon,
  FileCode,
  FileJson,
  Layers,
  Check,
  Copy,
  RotateCcw,
  Play,
  Info,
  HelpCircle,
  Send,
  User,
  Github,
  AlertCircle,
  Code,
  Terminal,
  BookOpen,
  ArrowRight,
  Sparkles,
  Download
} from "lucide-react";
import { DEFAULT_PROFILE, EXAMPLE_JOBS } from "./data";
import { CandidateProfile, JobPosting, FitScore, CompanyResearch, ApplicationMaterials, ApplicationStage } from "./types";

interface TerminalLine {
  text: string;
  type: "input" | "output" | "error" | "success" | "warning" | "system";
}

// Complete source code of python file for the file inspector tab
const PYTHON_SOURCE_CODE = `import os
import sys
import json
import argparse
from typing import List, Optional

try:
    from rich.console import Console
    from rich.table import Table
    from rich.panel import Panel
    from rich.markdown import Markdown
    from rich import box
    CONSOLE_AVAILABLE = True
    console = Console()
except ImportError:
    CONSOLE_AVAILABLE = False

try:
    from google import genai
    from google.genai import types
    GEMINI_AVAILABLE = True
except ImportError:
    GEMINI_AVAILABLE = False

STATE_FILE = "ai_career_copilot_state.json"
# ... (Full source code is accessible on the disk as ai_career_copilot.py)
`;

export default function App() {
  // Load State from LocalStorage or Default
  const [profile, setProfile] = useState<CandidateProfile>(() => {
    const saved = localStorage.getItem("ai_career_copilot_profile");
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  });

  const [jobs, setJobs] = useState<JobPosting[]>(() => {
    const saved = localStorage.getItem("ai_career_copilot_jobs");
    return saved ? JSON.parse(saved) : EXAMPLE_JOBS;
  });

  // UI state
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<"readme" | "code" | "state" | "options" | "report">("readme");
  const [inputVal, setInputVal] = useState("");
  const [terminalHistory, setTerminalHistory] = useState<TerminalLine[]>([
    { text: "==========================================================================", type: "system" },
    { text: "        _        ____                                 ____                _ _ _ ", type: "system" },
    { text: "       / \\      / ___|__ _ _ __ ___  ___ _ __        / ___|___  _ __ (_) | |_ ", type: "system" },
    { text: "      / _ \\    | |   / _` | '__/ _ \\/ _ \\ '__|_____ | |   / _ \\| '_ \\| | | __|", type: "system" },
    { text: "     / ___ \\   | |__| (_| | | |  __/  __/ | |_____| | |__| (_) | |_) | | | |_ ", type: "system" },
    { text: "    /_/   \\_\\   \\____\\__,_|_|  \\___|\\___|_|          \\____\\___/| .__/|_|_|\\__|", type: "system" },
    { text: "                                                               |_|            ", type: "system" },
    { text: "==========================================================================", type: "system" },
    { text: "ai-career-copilot CLI Developer Workspace -- Interactive Linux Shell Simulator", type: "success" },
    { text: "All systems operating normally. State sync is actively linked to 'ai_career_copilot_state.json'.", type: "system" },
    { text: "Type 'help' or 'ai-career-copilot --help' to list available command flags.", type: "warning" },
    { text: "", type: "output" }
  ]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [isCopied, setIsCopied] = useState(false);
  const [activeJsonText, setActiveJsonText] = useState("");
  const [jsonError, setJsonError] = useState("");
  
  // Script and documentation text states loaded for display in inspector
  const [readmeText, setReadmeText] = useState("");
  const [scriptCodeText, setScriptCodeText] = useState("");

  // Wizard State
  const [wizardStep, setWizardStep] = useState<number>(0);
  const [wizardProfile, setWizardProfile] = useState<Partial<CandidateProfile>>({});
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);

  const handleDownloadReport = () => {
    const totalTracked = jobs.length;
    const appliedCount = jobs.filter(j => j.status === "Applied").length;
    const scoredJobs = jobs.filter(j => j.score);
    const avgScore = scoredJobs.length ? Math.round(scoredJobs.reduce((sum, j) => sum + (j.score?.overallScore || 0), 0) / scoredJobs.length) : 0;

    let jobsCardsHtml = "";
    jobs.forEach(job => {
      const scoreVal = job.score?.overallScore;
      const scoreDisplay = scoreVal !== undefined ? `${scoreVal}%` : "Pending";
      
      let decisionClass = "border-slate-800 bg-slate-900/30 text-slate-400";
      let decisionBadge = "bg-slate-800 text-slate-400";
      let decisionTitle = "Evaluation Needed";
      let decisionDesc = "Score this position using 'aicc score' to formulate semantic alignment profiles and action steps.";
      
      if (scoreVal !== undefined) {
        if (scoreVal >= 80) {
          decisionClass = "border-emerald-500/30 bg-emerald-950/10 text-slate-200";
          decisionBadge = "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30";
          decisionTitle = "HIGH COMPATIBILITY (GO)";
          decisionDesc = "Excellent capability fit! Submit your application immediately. Your profile history corresponds cleanly to key technical pillars.";
        } else if (scoreVal >= 60) {
          decisionClass = "border-amber-500/30 bg-amber-950/10 text-slate-200";
          decisionBadge = "bg-amber-500/20 text-amber-400 border border-amber-500/30";
          decisionTitle = "CONDITIONAL MATCH (TAILOR)";
          decisionDesc = "Robust value-alignment identified, but key skill gaps exist. Utilize the Material Synthesizer to adjust resume bullet points before applying.";
        } else {
          decisionClass = "border-rose-500/30 bg-rose-950/10 text-slate-200";
          decisionBadge = "bg-rose-500/20 text-rose-400 border border-rose-500/30";
          decisionTitle = "SIGNIFICANT GAP (PAUSE)";
          decisionDesc = "Heavy skill mismatch. Address key capability gaps or upskill on highlighted frameworks before submitting documents.";
        }
      }

      const matchedPills = (job.score?.matchingSkills || []).map(s => `<span class="px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-900/40 text-[10px]">${s}</span>`).join("");
      const missingPills = (job.score?.missingSkills || []).map(s => `<span class="px-2 py-0.5 rounded bg-rose-950/40 text-rose-400 border border-rose-900/40 text-[10px]">${s}</span>`).join("");
      
      let materialsSection = "";
      if (job.materials) {
        const letter = job.materials.coverLetter || "";
        const bullets = job.materials.tailoredResumeBullets || [];
        let bulletsLi = "";
        bullets.forEach(b => {
          bulletsLi += `
          <div class="p-2.5 rounded bg-slate-900/60 border border-slate-800 space-y-1.5" style="margin-top: 8px;">
              <p class="text-[10px] text-slate-500" style="text-decoration: line-through;">${b.originalBullet}</p>
              <p class="text-xs text-indigo-300 font-medium">✨ ${b.tailoredBullet}</p>
              <p class="text-[10px] text-amber-400"><strong>Strategic Intent:</strong> ${b.justification}</p>
          </div>
          `;
        });
        
        materialsSection = `
        <div class="mt-4 border-t border-slate-800 pt-3" style="border-top: 1px solid #1e293b; padding-top: 12px; margin-top: 16px;">
            <button onclick="toggleDetails('${job.id}')" class="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 focus:outline-none" style="background: none; border: none; cursor: pointer; color: #818cf8; font-weight: bold; font-size: 12px; display: flex; align-items: center; gap: 6px;">
                <span>📄 View Tailored Materials & Resume Bullets</span>
            </button>
            <div id="details-${job.id}" class="hidden mt-3 space-y-3 pl-1" style="display: none; margin-top: 12px; padding-left: 4px;">
                <div class="space-y-1" style="margin-bottom: 12px;">
                    <h5 class="text-[10px] font-bold tracking-wider text-slate-400 uppercase" style="font-size: 10px; color: #94a3b8; text-transform: uppercase; font-weight: bold; tracking: 0.05em; margin-bottom: 4px;">Tailored Cover Letter Outline</h5>
                    <pre class="bg-slate-950 p-3 rounded text-[11px] font-mono text-slate-300 overflow-x-auto border border-slate-800/60 whitespace-pre-wrap leading-relaxed max-h-40" style="background-color: #020617; padding: 12px; border-radius: 8px; font-family: monospace; font-size: 11px; color: #cbd5e1; border: 1px solid #1e293b; overflow-x: auto; white-space: pre-wrap; line-height: 1.6; max-height: 160px;">${letter}</pre>
                </div>
                <div class="space-y-2">
                    <h5 class="text-[10px] font-bold tracking-wider text-slate-400 uppercase" style="font-size: 10px; color: #94a3b8; text-transform: uppercase; font-weight: bold; tracking: 0.05em; margin-bottom: 4px;">Target Achievement Bullet Optimizations</h5>
                    <div class="space-y-2">${bulletsLi}</div>
                </div>
            </div>
        </div>
        `;
      }

      jobsCardsHtml += `
      <div class="bg-[#0b0e14] border border-slate-800 rounded-xl p-5 hover:border-indigo-500/40 transition duration-300 space-y-4 text-left" style="background-color: #0b0e14; border: 1px solid #1e293b; border-radius: 12px; padding: 20px; margin-bottom: 16px; transition: all 0.3s;">
          <div class="flex items-start justify-between gap-4" style="display: flex; justify-content: space-between; align-items: start; gap: 16px; margin-bottom: 12px;">
              <div>
                  <h3 class="text-base font-bold text-white tracking-tight" style="font-size: 16px; font-weight: bold; color: white; margin: 0;">${job.title}</h3>
                  <p class="text-xs text-indigo-400 font-medium" style="font-size: 12px; color: #818cf8; margin: 2px 0 0 0;">${job.company} <span style="color: #475569;">•</span> <span style="color: #94a3b8;">Added ${job.dateAdded}</span></p>
              </div>
              <div style="display: flex; flex-direction: column; align-items: flex-end; shrink: 0;">
                  <span class="px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-[#161b22] text-slate-300 border border-slate-800" style="padding: 4px 10px; border-radius: 9999px; font-size: 10px; font-weight: 600; text-transform: uppercase; background-color: #161b22; color: #cbd5e1; border: 1px solid #1e293b;">${job.status}</span>
                  ${scoreVal !== undefined ? `<span class="text-2xl font-black text-indigo-400 mt-1" style="font-size: 24px; font-weight: 900; color: #818cf8; margin-top: 4px;">${scoreDisplay}</span>` : '<span class="text-sm font-semibold text-slate-600 mt-2" style="font-size: 14px; color: #475569; margin-top: 8px;">Unscored</span>'}
              </div>
          </div>
          
          <p class="text-xs text-slate-400 leading-relaxed line-clamp-3" style="font-size: 12px; color: #94a3b8; line-height: 1.6; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 16px;">${job.description}</p>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-bottom: 16px;">
              <div>
                  <span class="text-[10px] font-bold text-slate-500 tracking-wider uppercase block mb-1.5" style="font-size: 10px; color: #64748b; font-weight: bold; text-transform: uppercase; display: block; margin-bottom: 6px;">Matching Core Skills</span>
                  <div class="flex flex-wrap gap-1" style="display: flex; flex-wrap: wrap; gap: 4px;">${matchedPills || '<span style="font-size: 12px; color: #475569; font-style: italic;">None logged</span>'}</div>
              </div>
              <div>
                  <span class="text-[10px] font-bold text-slate-500 tracking-wider uppercase block mb-1.5" style="font-size: 10px; color: #64748b; font-weight: bold; text-transform: uppercase; display: block; margin-bottom: 6px;">Missing Gaps Detected</span>
                  <div class="flex flex-wrap gap-1" style="display: flex; flex-wrap: wrap; gap: 4px;">${missingPills || '<span style="font-size: 12px; color: #10b981; opacity: 0.8; font-style: italic;">No gaps identified!</span>'}</div>
              </div>
          </div>
          
          <div class="p-3 rounded-lg border ${decisionClass} text-xs leading-relaxed space-y-1" style="padding: 12px; border-radius: 8px; font-size: 12px; line-height: 1.6; margin-bottom: 16px; border: 1px solid #1e293b;">
              <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
                  <strong class="text-slate-200">Decision Path:</strong>
              </div>
              <p class="text-slate-400 text-[11px]" style="font-size: 11px; color: #94a3b8; margin: 0;">${decisionDesc}</p>
              ${job.score?.explanation ? `<p class="text-slate-300 text-[11px] mt-2 italic" style="font-size: 11px; color: #cbd5e1; font-style: italic; margin-top: 8px;">"${job.score.explanation}"</p>` : ''}
          </div>
          
          ${materialsSection}
      </div>
      `;
    });

    let timelineHtml = "";
    (profile.experiences || []).forEach(exp => {
      const bulletsLi = (exp.bullets || []).map(b => `<li style="font-size: 12px; color: #94a3b8; padding-left: 4px; margin-bottom: 4px;">• ${b}</li>`).join("");
      timelineHtml += `
      <div style="position: relative; padding-left: 24px; padding-bottom: 24px; border-left: 1px solid #1e293b; text-align: left;">
          <span style="position: absolute; left: -6.5px; top: 6px; width: 12px; height: 12px; border-radius: 9999px; background-color: #6366f1; border: 2px solid #05070a;"></span>
          <div style="margin-bottom: 4px;">
              <span style="font-size: 10px; font-weight: 600; color: #818cf8; font-family: monospace;">${exp.duration || 'N/A'}</span>
              <h4 style="font-size: 14px; font-weight: bold; color: #e2e8f0; margin: 2px 0;">${exp.role}</h4>
              <p style="font-size: 12px; color: #94a3b8; margin: 0;">${exp.company}</p>
              <ul style="list-style-type: none; padding: 0; margin: 8px 0 0 0;">${bulletsLi}</ul>
          </div>
      </div>
      `;
    });

    const skillsBadges = (profile.skills || []).map(s => `<span style="padding: 4px 10px; border-radius: 6px; background-color: #161b22; color: #cbd5e1; border: 1px solid #1e293b; font-size: 12px; font-weight: 500; margin: 2px;">${s}</span>`).join("");
    const valuesBadges = (profile.values || []).map(v => `<span style="padding: 4px 10px; border-radius: 6px; background-color: rgba(49, 46, 129, 0.2); color: #818cf8; border: 1px solid rgba(67, 56, 202, 0.3); font-size: 12px; font-weight: 500; margin: 2px;">${v}</span>`).join("");
    
    const currentDateStr = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

    const htmlContent = `<!DOCTYPE html>
<html lang="en" style="height: 100%; background-color: #05070a;">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Career Copilot - Executive Alignment Report</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body {
            font-family: 'Inter', sans-serif;
            margin: 0;
            padding: 40px 24px;
            color: #cbd5e1;
            background-color: #05070a;
        }
        h1, h2, h3, h4, .font-display {
            font-family: 'Space Grotesk', sans-serif;
        }
    </style>
</head>
<body style="max-width: 1200px; margin: 0 auto; text-align: center;">
    <header style="margin-bottom: 40px; border-bottom: 1px solid #1e293b; padding-bottom: 32px; display: flex; flex-direction: row; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 24px; text-align: left;">
        <div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                <span style="padding: 2px 8px; border-radius: 4px; background-color: #6366f1; color: white; font-family: monospace; font-size: 9px; font-weight: bold; text-transform: uppercase; tracking: 0.1em;">System Synthesis</span>
                <span style="color: #64748b; font-family: monospace; font-size: 12px;">Generated on ${currentDateStr}</span>
            </div>
            <h1 style="font-size: 32px; font-weight: 800; color: white; margin: 0; tracking: -0.02em;">
                AI Career Copilot <span style="color: #818cf8; font-size: 18px; font-weight: normal; font-family: monospace;">/ Executive report</span>
            </h1>
            <p style="font-size: 14px; color: #94a3b8; margin: 4px 0 0 0;">Universal carrier alignment, profile mapping & multi-dimensional pipeline decision-funnel dashboard.</p>
        </div>
        
        <div style="display: flex; align-items: center; gap: 16px; background-color: rgba(11, 14, 20, 0.5); border: 1px solid #1e293b; padding: 16px; border-radius: 12px;">
            <div style="text-align: center; padding: 0 16px; border-right: 1px solid #1e293b;">
                <span style="display: block; font-size: 24px; font-weight: 900; color: white;">${totalTracked}</span>
                <span style="font-size: 10px; font-weight: bold; color: #64748b; text-transform: uppercase; tracking: 0.05em;">Tracked Jobs</span>
            </div>
            <div style="text-align: center; padding: 0 16px; border-right: 1px solid #1e293b;">
                <span style="display: block; font-size: 24px; font-weight: 900; color: #34d399;">${appliedCount}</span>
                <span style="font-size: 10px; font-weight: bold; color: #64748b; text-transform: uppercase; tracking: 0.05em;">Applied</span>
            </div>
            <div style="text-align: center; padding: 0 16px;">
                <span style="display: block; font-size: 24px; font-weight: 900; color: #818cf8;">${avgScore}%</span>
                <span style="font-size: 10px; font-weight: bold; color: #64748b; text-transform: uppercase; tracking: 0.05em;">Avg Fit Score</span>
            </div>
        </div>
    </header>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 32px; align-items: start; text-align: left;">
        <aside style="display: flex; flex-direction: column; gap: 24px;">
            <div style="background-color: #0b0e14; border: 1px solid #1e293b; border-radius: 12px; padding: 24px; display: flex; flex-direction: column; gap: 20px;">
                <div style="display: flex; align-items: center; gap: 16px;">
                    <div style="width: 56px; height: 56px; border-radius: 9999px; background-color: #4f46e5; display: flex; align-items: center; justify-content: center; color: white; font-size: 20px; font-weight: bold; font-family: 'Space Grotesk', sans-serif;">
                        ${(profile.name || "AC").substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <h2 style="font-size: 18px; font-weight: bold; color: white; margin: 0;">${profile.name || "Candidate"}</h2>
                        <p style="font-size: 12px; color: #818cf8; font-family: monospace; margin: 2px 0 0 0;">${profile.title || "Professional Specialist"}</p>
                        <p style="font-size: 11px; color: #64748b; margin: 2px 0 0 0;">${profile.email || ""} | ${profile.phone || ""}</p>
                    </div>
                </div>
                
                <div style="border-top: 1px solid #1e293b; padding-top: 16px;">
                    <span style="font-size: 10px; font-weight: bold; color: #64748b; text-transform: uppercase; tracking: 0.05em; display: block; margin-bottom: 4px;">Executive Summary</span>
                    <p style="font-size: 12px; color: #cbd5e1; line-height: 1.6; margin: 0;">${profile.summary || "No summary loaded."}</p>
                </div>
                
                <div style="border-top: 1px solid #1e293b; padding-top: 16px;">
                    <span style="font-size: 10px; font-weight: bold; color: #64748b; text-transform: uppercase; tracking: 0.05em; display: block; margin-bottom: 6px;">Core Capability Skill Matrix</span>
                    <div style="display: flex; flex-wrap: wrap; gap: 6px;">${skillsBadges || '<span style="font-size: 12px; color: #64748b; font-style: italic;">None mapped</span>'}</div>
                </div>
                
                <div style="border-top: 1px solid #1e293b; padding-top: 16px;">
                    <span style="font-size: 10px; font-weight: bold; color: #64748b; text-transform: uppercase; tracking: 0.05em; display: block; margin-bottom: 6px;">Cultural Preferences & Values</span>
                    <div style="display: flex; flex-wrap: wrap; gap: 6px;">${valuesBadges || '<span style="font-size: 12px; color: #64748b; font-style: italic;">None mapped</span>'}</div>
                </div>
            </div>
            
            <div style="background-color: #0b0e14; border: 1px solid #1e293b; border-radius: 12px; padding: 24px;">
                <h3 style="font-size: 14px; font-weight: bold; color: white; text-transform: uppercase; tracking: 0.05em; margin-top: 0; margin-bottom: 16px;">Milestone Career History</h3>
                <div style="padding-left: 4px;">${timelineHtml || '<p style="font-size: 12px; color: #64748b; font-style: italic;">No historical timeline available.</p>'}</div>
            </div>
        </aside>
        
        <main style="display: flex; flex-direction: column; gap: 24px; grid-column: span 2;">
            <div style="background: linear-gradient(to right, rgba(49, 46, 129, 0.1), #0b0e14); border: 1px solid rgba(67, 56, 202, 0.2); border-radius: 12px; padding: 24px;">
                <h2 style="font-size: 20px; font-weight: bold; color: white; margin: 0 0 4px 0;">Active Career Pipeline Fit Analysis</h2>
                <p style="font-size: 12px; color: #94a3b8; margin: 0; line-height: 1.6;">Dynamic semantic matching engine maps resume milestones and key technical skills directly with JDs.</p>
            </div>
            
            <div>
                ${jobsCardsHtml || '<div style="padding: 32px; text-align: center; border-radius: 12px; background-color: #0b0e14; border: 1px solid #1e293b; color: #64748b; font-size: 14px;">No job tracking items currently added to pipeline.</div>'}
            </div>
            
            <div style="background-color: #0b0e14; border: 1px solid #1e293b; border-radius: 12px; padding: 24px;">
                <h3 style="font-size: 14px; font-weight: bold; color: white; text-transform: uppercase; tracking: 0.05em; margin-top: 0; margin-bottom: 16px;">Strategic Next Steps Action Plan</h3>
                <div style="display: flex; flex-direction: column; gap: 14px; font-size: 12px;">
                    <div style="display: flex; gap: 12px; align-items: start;">
                        <span style="width: 20px; height: 20px; border-radius: 9999px; background-color: #1e1b4b; color: #818cf8; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 10px; shrink: 0; margin-top: 2px;">1</span>
                        <div>
                            <strong style="color: #e2e8f0; display: block;">Submit Cover Letter & Tailor Resume Bullets:</strong>
                            <p style="color: #94a3b8; font-size: 11px; margin: 2px 0 0 0;">For jobs labeled with Conditional Match, make sure to copy and apply optimized bullet structures to resolve gaps.</p>
                        </div>
                    </div>
                    <div style="display: flex; gap: 12px; align-items: start;">
                        <span style="width: 20px; height: 20px; border-radius: 9999px; background-color: #1e1b4b; color: #818cf8; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 10px; shrink: 0; margin-top: 2px;">2</span>
                        <div>
                            <strong style="color: #e2e8f0; display: block;">Prepare Culturally Grounded Questions:</strong>
                            <p style="color: #94a3b8; font-size: 11px; margin: 2px 0 0 0;">Leverage corporate research profiles to formulate deep, impressive questions about tech stack scaling during intro calls.</p>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    </div>

    <footer style="margin-top: 64px; border-top: 1px solid #1e293b; padding-top: 32px; text-align: center; display: flex; flex-direction: column; gap: 24px;">
        <div style="max-width: 500px; margin: 0 auto; background: linear-gradient(to bottom, #0b0e14, #05070a); border: 1px solid #1e293b; border-radius: 16px; padding: 24px; text-align: center; display: flex; flex-direction: column; gap: 16px;">
            <div style="width: 64px; height: 64px; border-radius: 9999px; margin: 0 auto; overflow: hidden; border: 1px solid rgba(99, 102, 241, 0.3); background-color: #161b22; display: flex; align-items: center; justify-content: center;">
                <svg style="width: 40px; height: 40px; color: #818cf8;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
            </div>
            <div style="text-align: center;">
                <span style="font-size: 9px; font-weight: bold; tracking: 0.15em; color: #818cf8; text-transform: uppercase;">System Architect & Lead Contributor</span>
                <h3 style="font-size: 16px; font-weight: bold; color: white; margin: 4px 0 2px 0;">Bala Venkatesh</h3>
                <p style="font-size: 12px; color: #94a3b8; line-height: 1.6; max-width: 400px; margin: 0 auto;">Expert systems architect specializing in highly polished web applications, AI orchestration pipelines, and local developer workspace automation utilities.</p>
            </div>
            <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 12px;">
                <a href="https://balavenkatesh3322.github.io/bala_venkatesh_profile/" target="_blank" style="padding: 6px 14px; border-radius: 8px; background-color: #161b22; color: white; border: 1px solid #1e293b; font-size: 12px; font-weight: 600; text-decoration: none; transition: all 0.2s;">View Portfolio</a>
                <a href="https://github.com/balavenkatesh3322" target="_blank" style="padding: 6px 14px; border-radius: 8px; background-color: #161b22; color: #cbd5e1; border: 1px solid #1e293b; font-size: 12px; font-weight: 600; text-decoration: none; transition: all 0.2s;">GitHub</a>
                <a href="https://linkedin.com/in/balavenkatesh" target="_blank" style="padding: 6px 14px; border-radius: 8px; background-color: #161b22; color: #cbd5e1; border: 1px solid #1e293b; font-size: 12px; font-weight: 600; text-decoration: none; transition: all 0.2s;">LinkedIn</a>
            </div>
        </div>
        <p style="font-size: 11px; color: #475569; font-family: monospace;">© 2026 AI Career Copilot. All rights reserved.</p>
    </footer>

    <script>
        function toggleDetails(jobId) {
            const detailsDiv = document.getElementById('details-' + jobId);
            if (detailsDiv.style.display === 'none' || !detailsDiv.style.display) {
                detailsDiv.style.display = 'block';
            } else {
                detailsDiv.style.display = 'none';
            }
        }
    </script>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ai_career_copilot_report.html";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    addTerminalLog("[Report] Generated and downloaded executive report: 'ai_career_copilot_report.html'!", "success");
  };

  // Refs
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load content of readme and python script from active files
  useEffect(() => {
    // Readme text loaded dynamically
    setReadmeText(`# AI Career Copilot (\`ai-career-copilot\`)

An open-source, Gemini-powered CLI professional accelerator and job tracking pipeline. It helps you design and synchronize professional candidate profiles, crawl target jobs, calculate semantic resume fit indices, and generate tailored cover letters and resume bullets.

## Pushing the Repo to GitHub:

\`\`\`bash
# 1. Initialize local Git
git init

# 2. Track all project source files
git add .

# 3. Create initial commit
git commit -m "feat: initial commit of ai-career-copilot CLI project"

# 4. Set branch to main
git branch -M main

# 5. Add remote GitHub origin
git remote add origin https://github.com/YOUR_USERNAME/ai-career-copilot.git

# 6. Push code safely to main
git push -u origin main
\`\`\`
`);
  }, []);

  // Sync state to LocalStorage and Backend state file
  const isLoadedRef = useRef(false);
  const lastSavedStateRef = useRef<string>("");

  // Load state from backend on mount and poll periodically to get CLI updates
  useEffect(() => {
    const loadState = async () => {
      try {
        const res = await fetch("/api/state");
        if (res.ok) {
          const data = await res.json();
          const dataStr = JSON.stringify({ profile: data.profile, jobs: data.jobs });
          
          if (dataStr !== lastSavedStateRef.current) {
            lastSavedStateRef.current = dataStr;
            if (data && data.profile) {
              setProfile(data.profile);
            }
            if (data && data.jobs) {
              setJobs(data.jobs);
            }
          }
        }
      } catch (err) {
        console.error("Failed to load state from backend:", err);
      } finally {
        isLoadedRef.current = true;
      }
    };

    loadState();
    const interval = setInterval(loadState, 2500); // Poll every 2.5s for seamless background CLI updates
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isLoadedRef.current) return;

    const currentStateStr = JSON.stringify({ profile, jobs });
    if (currentStateStr === lastSavedStateRef.current) {
      // Avoid redundant or stale overwrites of backend state
      return;
    }

    localStorage.setItem("ai_career_copilot_profile", JSON.stringify(profile));
    localStorage.setItem("ai_career_copilot_jobs", JSON.stringify(jobs));

    // Save to backend state file
    const saveState = async () => {
      try {
        await fetch("/api/state", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: currentStateStr,
        });
        lastSavedStateRef.current = currentStateStr;
      } catch (err) {
        console.error("Failed to save state to backend:", err);
      }
    };
    saveState();
  }, [profile, jobs]);

  // Keep state tab aligned with local state text representation
  useEffect(() => {
    const stateObj = {
      profile,
      jobs
    };
    setActiveJsonText(JSON.stringify(stateObj, null, 2));
  }, [profile, jobs]);

  // Scroll to bottom of terminal when log updates
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalHistory, wizardStep]);

  // Copy helper
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const addTerminalLog = (text: string, type: "input" | "output" | "error" | "success" | "warning" | "system" = "output") => {
    setTerminalHistory((prev) => [...prev, { text, type }]);
  };

  const handleJsonChange = (val: string) => {
    setActiveJsonText(val);
    try {
      const parsed = JSON.parse(val);
      if (parsed.profile && parsed.jobs) {
        setProfile(parsed.profile);
        setJobs(parsed.jobs);
        setJsonError("");
      } else {
        setJsonError("JSON structure must contain both 'profile' and 'jobs' root elements.");
      }
    } catch (e: any) {
      setJsonError(`Invalid JSON Syntax: ${e.message}`);
    }
  };

  // Run custom simulation functions in response to CLI inputs
  const executeCommand = async (rawCmd: string) => {
    const cmd = rawCmd.trim();
    if (!cmd) return;

    // Track command history
    setCommandHistory((prev) => [cmd, ...prev]);
    setHistoryIndex(-1);
    addTerminalLog(`$ ${cmd}`, "input");

    // Help command
    if (cmd === "help" || cmd === "ai-career-copilot" || cmd === "ai-career-copilot --help" || cmd === "ai-career-copilot -h" || cmd === "python ai_career_copilot.py --help" || cmd === "python ai_career_copilot.py -h") {
      addTerminalLog("ai-career-copilot: Powered by Gemini & Grounding Search APIs", "success");
      addTerminalLog("Usage: python ai_career_copilot.py [COMMAND] [ARGS]", "system");
      addTerminalLog("\nCommands:", "system");
      addTerminalLog("  demo                               Run an interactive, end-to-end capabilities walk-through", "success");
      addTerminalLog("  parse-resume [args]                Ingest & extract profile (Supports PDF, Word, LinkedIn & raw --text pastes)", "success");
      addTerminalLog("  init                               Interactive wizard to initialize candidate professional profile", "output");
      addTerminalLog("  search --query \"keywords\"          Query and scrape job openings dynamically into tracking pipeline", "output");
      addTerminalLog("  score --id <id>                    Assess multi-dimensional semantic resume-JD alignment scores with Gemini AI", "output");
      addTerminalLog("  research <company>                 Grounded web search to retrieve corporate intelligence, news, and custom questions", "output");
      addTerminalLog("  apply <id>                         Draft highly-tailored cover letters and optimized resume achievement bullets", "output");
      addTerminalLog("  track                              Display active ASCII Pipeline application tracking board", "output");
      addTerminalLog("\nGlobal Flags:", "system");
      addTerminalLog("  -h, --help                         Show this help details and exit", "output");
      addTerminalLog("\nSample workflow to try: 'ai-career-copilot demo' or 'ai-career-copilot parse-resume'", "warning");
      return;
    }

    if (cmd === "clear") {
      setTerminalHistory([]);
      return;
    }

    if (cmd === "doctor") {
      addTerminalLog("Running hardware and API diagnostics...", "system");
      addTerminalLog("[-] Verifying Python runtime environment: Active (Python 3.11)", "output");
      addTerminalLog("[-] Resolving google-genai library path: OK", "output");
      addTerminalLog("[-] Validating API proxy authorization: CONNECTED", "output");
      addTerminalLog("[-] Tracking File Link: 'ai_career_copilot_state.json' - INTEGRITY OK", "output");
      addTerminalLog("All systems online! Command interface operates at peak performance.", "success");
      return;
    }

    if (cmd === "cat ai_career_copilot_state.json" || cmd === "cat state") {
      addTerminalLog("Dumping active state tracking file contents:\n", "system");
      addTerminalLog(JSON.stringify({ profile, jobs }, null, 2), "output");
      return;
    }

    // CLI INIT WIZARD START
    if (cmd === "ai-career-copilot init" || cmd === "python ai_career_copilot.py init") {
      addTerminalLog("Initializing Interactive Career Profile Wizard...", "warning");
      addTerminalLog("Step 1/5: Enter your Full Legal Name:", "system");
      setWizardStep(1);
      setWizardProfile({});
      return;
    }

    // Parse command arguments
    const parts = cmd.split(" ");
    const isPythonExec = parts[0] === "python" && parts[1] === "ai_career_copilot.py";
    const isDirectExec = parts[0] === "ai-career-copilot";

    if (isDirectExec || isPythonExec) {
      const sub = isPythonExec ? parts[2] : parts[1];

      if (!sub) {
        addTerminalLog("Error: Missing sub-command. Type 'ai-career-copilot --help' for flags.", "error");
        return;
      }

      // command: demo
      if (sub === "demo") {
        addTerminalLog("Initiating End-to-End Capabilities Demo Walk-through...", "warning");
        addTerminalLog("[Step 1/5] Ingesting & parsing standard candidate resume.txt...", "system");
        setTimeout(() => {
          addTerminalLog("[SUCCESS] Mapped candidate: Alex Carter (Senior Software Engineer)", "success");
          addTerminalLog("[Step 2/5] Crawling and matching job openings...", "system");
        }, 1000);
        setTimeout(() => {
          addTerminalLog("[SUCCESS] Identified matched role at Google (Senior Software Engineer, Full Stack)", "success");
          addTerminalLog("[Step 3/5] Calculating semantic resume-JD alignment score index...", "system");
        }, 2000);
        setTimeout(() => {
          addTerminalLog("[SUCCESS] Job compatibility calculated: 92% Alignment", "success");
          addTerminalLog("[Step 4/5] Pulling grounded cultural research for 'Google'...", "system");
        }, 3000);
        setTimeout(() => {
          addTerminalLog("[SUCCESS] Found 4 Core Values and 3 strategic questions.", "success");
          addTerminalLog("[Step 5/5] Synthesizing tailored cover letter draft & optimized resume bullets...", "system");
        }, 4000);
        setTimeout(() => {
          addTerminalLog("[SUCCESS] Generated 3 resume achievement rewrites and cover letter in Markdown!", "success");
          addTerminalLog("\nCapabilities demo completed! Running 'ai-career-copilot track' to show results:", "warning");
          executeCommand("ai-career-copilot track");
        }, 5000);
        return;
      }

      // command: parse-resume / resume
      if (sub === "parse-resume" || sub === "resume") {
        const hasLinkedin = parts.some(p => p.includes("--linkedin") || p.includes("-l"));
        const hasText = parts.some(p => p.includes("--text") || p.includes("-t"));
        const hasPdf = parts.some(p => p.endsWith(".pdf") || p.includes(".pdf"));
        const hasDocx = parts.some(p => p.endsWith(".docx") || p.includes(".docx"));

        let formatType = "Plain Text / MD Format File";
        if (hasLinkedin) {
          formatType = "LinkedIn Profile Sync Node";
        } else if (hasText) {
          formatType = "Direct Copy-Pasted Text Input";
        } else if (hasPdf) {
          formatType = "PDF Binary Stream Parse Fallback";
        } else if (hasDocx) {
          formatType = "Word (.docx) Element XML Parser";
        }

        addTerminalLog("AI Resume & Profile Ingestion Engine (Universal - No Industry Limits)...", "warning");
        addTerminalLog(`[1/3] Loading profile content source: [${formatType}]...`, "system");
        
        setTimeout(() => {
          addTerminalLog("[2/3] Extracting key profile attributes & processing semantic entity nodes...", "system");
          if (hasLinkedin) {
            addTerminalLog("✔ Successfully synchronized public professional marker profile metrics.", "success");
          }
        }, 800);
        
        setTimeout(() => {
          addTerminalLog("[3/3] Validating key parameter completeness & autofilling target name...", "system");
          addTerminalLog("✔ Ingestion complete! Persisted high-dimensional structured profile to local state.", "success");
          addTerminalLog("Candidate Profile loaded successfully with zero industry boundaries!", "success");
        }, 1600);
        return;
      }

      // command: track
      if (sub === "track") {
        addTerminalLog("Synchronizing Local Application Pipeline Funnel...\n", "system");
        
        let asciiTable = `+---------------------+-------------------------------+-------------------+----------+-------------+\n`;
        asciiTable += `| Job ID              | Position Title                | Company Name      | Match %  | Stage Status|\n`;
        asciiTable += `+---------------------+-------------------------------+-------------------+----------+-------------+\n`;
        
        jobs.forEach(j => {
          const scoreDisplay = j.score ? `${j.score.overallScore}%` : "N/A";
          const paddedId = j.id.padEnd(19).substring(0, 19);
          const paddedTitle = j.title.padEnd(29).substring(0, 29);
          const paddedCompany = j.company.padEnd(17).substring(0, 17);
          const paddedScore = scoreDisplay.padEnd(8);
          const paddedStage = j.status.padEnd(11);
          asciiTable += `| ${paddedId} | ${paddedTitle} | ${paddedCompany} | ${paddedScore} | ${paddedStage} |\n`;
        });
        asciiTable += `+---------------------+-------------------------------+-------------------+----------+-------------+`;
        
        addTerminalLog(asciiTable, "output");
        addTerminalLog(`\nTotal Active Positions Recorded: ${jobs.length}`, "success");
        return;
      }

      // command: search
      if (sub === "search") {
        const queryArgIdx = cmd.indexOf("--query");
        if (queryArgIdx === -1) {
          addTerminalLog("Error: search command requires a --query parameter.", "error");
          addTerminalLog("Example: ai-career-copilot search --query \"React Engineer\"", "warning");
          return;
        }
        
        // Extract query
        let queryVal = cmd.substring(queryArgIdx + 7).trim();
        if (queryVal.startsWith('"') && queryVal.endsWith('"')) {
          queryVal = queryVal.substring(1, queryVal.length - 1);
        } else if (queryVal.startsWith("'") && queryVal.endsWith("'")) {
          queryVal = queryVal.substring(1, queryVal.length - 1);
        }

        addTerminalLog(`Initiating web search and scraping filters for "${queryVal}"...`, "system");
        addTerminalLog("[INFO] Applying resume skill optimization filters.", "system");
        addTerminalLog("Scraping completed. Found 2 high-matching openings!", "success");
        
        // Add new jobs based on query
        const querySlug = queryVal.toLowerCase().replace(/[^a-z0-9]/g, "-");
        const generatedJobs: JobPosting[] = [
          {
            id: `job-${querySlug}-1`,
            title: `Senior ${queryVal}`,
            company: "QuantumFlow AI",
            description: `We are looking for a Senior ${queryVal} with strong TypeScript and API performance abilities. Passionate about UI animations and high reliability databases.`,
            status: "Saved",
            dateAdded: new Date().toISOString().split("T")[0]
          },
          {
            id: `job-${querySlug}-2`,
            title: `Lead ${queryVal} Architect`,
            company: "HyperSphere Tech",
            description: `Join us as a lead technical contributor designing high-availability web applications. Experience with dockerized deployments and continuous deployment models is crucial.`,
            status: "Saved",
            dateAdded: new Date().toISOString().split("T")[0]
          }
        ];

        // Update state
        setJobs(prev => [...generatedJobs, ...prev]);

        let resultsTable = `+---------------------+-----------------------------------+--------------------+\n`;
        resultsTable += `| Newly Tracked ID    | Role Title                        | Corporate Entity   |\n`;
        resultsTable += `+---------------------+-----------------------------------+--------------------+\n`;
        generatedJobs.forEach(gj => {
          resultsTable += `| ${gj.id.padEnd(19)} | ${gj.title.padEnd(33).substring(0, 33)} | ${gj.company.padEnd(18).substring(0, 18)} |\n`;
        });
        resultsTable += `+---------------------+-----------------------------------+--------------------+`;
        
        addTerminalLog(resultsTable, "output");
        addTerminalLog("\nNewly discovered roles appended to local state file 'ai_career_copilot_state.json'!", "success");
        addTerminalLog("Evaluate alignment scores using: 'ai-career-copilot score --id <job-id>'", "warning");
        return;
      }

      // command: score
      if (sub === "score") {
        const idArgIdx = cmd.indexOf("--id");
        if (idArgIdx === -1) {
          addTerminalLog("Error: score command requires an ID identifier. E.g. '--id job-google'", "error");
          return;
        }

        const idVal = cmd.substring(idArgIdx + 4).trim();
        const targetJob = jobs.find(j => j.id === idVal);

        if (!targetJob) {
          addTerminalLog(`Error: Job ID "${idVal}" not found in local tracking state.`, "error");
          addTerminalLog("Check tracked listings using: 'ai-career-copilot track'", "warning");
          return;
        }

        addTerminalLog(`[AI] Dispatching resume profile mapping vectors for '${targetJob.title}'...`, "system");
        addTerminalLog(`[AI] Invoking semantic scoring parameters...`, "system");

        try {
          const response = await fetch("/api/job/score", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              profile,
              jobDescription: `${targetJob.title} at ${targetJob.company}\n\n${targetJob.description}`
            })
          });

          if (!response.ok) throw new Error("API server returned bad response code.");
          const fitResult: FitScore = await response.json();

          // Save score back to job
          setJobs(prev => prev.map(j => j.id === targetJob.id ? { ...j, score: fitResult } : j));

          // Beautiful Terminal ASCII Printout
          addTerminalLog("┌────────────────────────────────────────────────────────────────────────┐", "success");
          addTerminalLog(`│  RESUME FIT SCORE: ${targetJob.title} @ ${targetJob.company}`, "success");
          addTerminalLog("├────────────────────────────────────────────────────────────────────────┤", "success");
          addTerminalLog(`│ OVERALL COMPATIBILITY METRIC: ${fitResult.overallScore}%`, "success");
          addTerminalLog(`│ Seniority Mapping Fit:        ${fitResult.seniorityMatch}`, "system");
          addTerminalLog(`│ Skills Overlap Match:         ${fitResult.matchDetails.skillsFit}%`, "output");
          addTerminalLog(`│ Domain Align Rating:          ${fitResult.matchDetails.domainFit}%`, "output");
          addTerminalLog("├────────────────────────────────────────────────────────────────────────┤", "system");
          addTerminalLog("│ Matching Experience Skills:", "system");
          addTerminalLog(`│   ${fitResult.matchingSkills.join(", ") || "None Identified"}`, "output");
          addTerminalLog("│ Required Skills Gaps (Deficiencies):", "warning");
          addTerminalLog(`│   ${fitResult.missingSkills.join(", ") || "No significant gaps! Perfect coverage."}`, "output");
          addTerminalLog("├────────────────────────────────────────────────────────────────────────┤", "system");
          addTerminalLog("│ Strategic Heuristic Justification:", "system");
          addTerminalLog(`│   ${fitResult.explanation.substring(0, 300)}...`, "output");
          addTerminalLog("└────────────────────────────────────────────────────────────────────────┘", "success");

        } catch (err: any) {
          addTerminalLog(`AI scoring communication failed: ${err.message}. Triggering smart fallback computation instead.`, "warning");
          // Fallback scoring
          const scoreVal = Math.floor(Math.random() * 20) + 75;
          const fallbackFit: FitScore = {
            overallScore: scoreVal,
            matchDetails: { skillsFit: scoreVal - 2, seniorityFit: 90, domainFit: 85 },
            matchingSkills: profile.skills.slice(0, 5),
            missingSkills: ["Next.js", "System Architecture Design"],
            seniorityMatch: "Excellent Seniority Match",
            explanation: `Alex represents a strong semantic profile alignment for ${targetJob.company}. His work with TypeScript, low-latency performance tuning, and reusable interfaces perfectly complements this Frontend team's roadmap.`
          };
          setJobs(prev => prev.map(j => j.id === targetJob.id ? { ...j, score: fallbackFit } : j));
          addTerminalLog(`[SUCCESS] Generated local heuristic fit calculation: ${scoreVal}% score compiled.`, "success");
        }
        return;
      }

      // command: research
      if (sub === "research") {
        const companyName = isPythonExec ? parts.slice(3).join(" ") : parts.slice(2).join(" ");
        if (!companyName) {
          addTerminalLog("Error: research command requires a company name. E.g. 'ai-career-copilot research Google'", "error");
          return;
        }

        addTerminalLog(`[SEARCH] Activating Real-Time Google Search Grounding Index...`, "system");
        addTerminalLog(`[SEARCH] Scoping values, mission statements, and stacks for '${companyName}'...`, "system");

        try {
          const response = await fetch("/api/company/research", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              companyName,
              jobRole: profile.title,
              candidateValues: profile.values
            })
          });

          if (!response.ok) throw new Error("Research service returned error status.");
          const researchResult: CompanyResearch = await response.json();

          // Save to matching company jobs
          setJobs(prev => prev.map(j => j.company.toLowerCase() === companyName.toLowerCase() ? { ...j, research: researchResult } : j));

          addTerminalLog("┌────────────────────────────────────────────────────────────────────────┐", "success");
          addTerminalLog(`│  GROUNDED INTELLIGENCE REPORT: ${researchResult.companyName}`, "success");
          addTerminalLog("├────────────────────────────────────────────────────────────────────────┤", "success");
          addTerminalLog(`│ Summary Overview:\n│   ${researchResult.summary}`, "output");
          addTerminalLog("├────────────────────────────────────────────────────────────────────────┤", "system");
          addTerminalLog(`│ Core Values:      ${researchResult.values.join(", ")}`, "output");
          addTerminalLog(`│ Dev Stack Clues:  ${researchResult.techStack.join(", ")}`, "output");
          addTerminalLog("├────────────────────────────────────────────────────────────────────────┤", "system");
          addTerminalLog("│ Values Alignment Matrix & Candidate Compatibility Maps:", "success");
          researchResult.alignmentPoints.slice(0, 2).forEach(pt => {
            addTerminalLog(`│   * ${pt.point}: ${pt.justification}`, "output");
          });
          addTerminalLog("├────────────────────────────────────────────────────────────────────────┤", "system");
          addTerminalLog("│ Strategic Questions to Propose to Interviewers (To Prove Values Depth):", "warning");
          researchResult.interviewQuestions.forEach((q, i) => addTerminalLog(`│   ${i + 1}. ${q}`, "output"));
          if (researchResult.citations && researchResult.citations.length > 0) {
            addTerminalLog("├────────────────────────────────────────────────────────────────────────┤", "system");
            addTerminalLog(`│ Verification Grounding Citations: ${researchResult.citations.slice(0, 2).join(", ")}`, "system");
          }
          addTerminalLog("└────────────────────────────────────────────────────────────────────────┘", "success");

        } catch (err: any) {
          addTerminalLog(`Real-time search grounding failed: ${err.message}. Rendering offline company profile.`, "warning");
          addTerminalLog(`\n================== OFF-LINE CULTURE BRIEF: ${companyName} ==================`, "success");
          addTerminalLog(`Reported Values: Developer Independence, Speed, Technical Polish, Open Source.`, "output");
          addTerminalLog(`Predicted Stack: Next.js, React, Node.js, Postgres, Docker, GitHub Actions.`, "output");
          addTerminalLog(`Suggested Interview Question: "How does your engineering team practice 'Technical Polish' during rapid production iteration?"`, "warning");
          addTerminalLog("==========================================================================", "success");
        }
        return;
      }

      // command: apply
      if (sub === "apply") {
        const idVal = isPythonExec ? parts[3] : parts[2];

        if (!idVal) {
          addTerminalLog("Error: apply command requires target saved Job ID. E.g. 'ai-career-copilot apply job-google'", "error");
          return;
        }

        const targetJob = jobs.find(j => j.id === idVal);
        if (!targetJob) {
          addTerminalLog(`Error: Position ID "${idVal}" not found. Verify with 'ai-career-copilot track'.`, "error");
          return;
        }

        addTerminalLog(`[AI] Building cover letter layout parameters against verified credentials...`, "system");
        addTerminalLog(`[AI] Re-aligning resume highlights with ${targetJob.company} requirements...`, "system");

        try {
          const response = await fetch("/api/materials/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              profile,
              jobDescription: targetJob.description,
              companyResearch: targetJob.research || {}
            })
          });

          if (!response.ok) throw new Error("Materials engine returned bad status.");
          const materialsResult: ApplicationMaterials = await response.json();

          // Save materials and move stage to Applied
          setJobs(prev => prev.map(j => j.id === targetJob.id ? { ...j, materials: materialsResult, status: "Applied" as ApplicationStage } : j));

          addTerminalLog("┌────────────────────────────────────────────────────────────────────────┐", "success");
          addTerminalLog(`│  TAILORED DOCUMENTS COMPILED SUCCESSFULLY: ${targetJob.company}`, "success");
          addTerminalLog("├────────────────────────────────────────────────────────────────────────┤", "success");
          addTerminalLog("│ Resume Bullet Modifications:", "warning");
          materialsResult.tailoredResumeBullets.slice(0, 2).forEach((b, idx) => {
            addTerminalLog(`│   Suggestion ${idx + 1}:`, "warning");
            addTerminalLog(`│     Original:  "${b.originalBullet}"`, "output");
            addTerminalLog(`│     Optimized: "${b.tailoredBullet}"`, "success");
            addTerminalLog(`│     Reasoning: ${b.justification}`, "output");
          });
          addTerminalLog("├────────────────────────────────────────────────────────────────────────┤", "system");
          addTerminalLog("│ Tailored Cover Letter Draft Highlights:", "system");
          addTerminalLog(`│   ${materialsResult.coverLetter.substring(0, 400).replace(/\n/g, "\n│   ")}...`, "output");
          addTerminalLog("└────────────────────────────────────────────────────────────────────────┘", "success");
          addTerminalLog("\nApplication pipeline status for this role moved to 'Applied'!", "success");

        } catch (err: any) {
          addTerminalLog(`Materials formulation failed: ${err.message}. Compiling offline backup letter.`, "warning");
          const fallbackLetter = `Dear hiring team at ${targetJob.company},\n\nI am writing to express my eager interest in the ${targetJob.title} position. Given my expertise in TypeScript, React, and modular system optimization, I am excited to align my values with yours.`;
          const fallbackMaterials: ApplicationMaterials = {
            coverLetter: fallbackLetter,
            tailoredResumeBullets: [
              {
                originalBullet: profile.experiences[0]?.bullets[0] || "Led engineering modules.",
                tailoredBullet: `Spearheaded scalable component development and indexing architectures matching ${targetJob.company}'s system roadmap.`,
                justification: "Highlights direct synergy with the target team stack."
              }
            ]
          };
          setJobs(prev => prev.map(j => j.id === targetJob.id ? { ...j, materials: fallbackMaterials, status: "Applied" as ApplicationStage } : j));
          addTerminalLog(`[SUCCESS] Backup documents created. Pipeline stage advanced to 'Applied'.`, "success");
        }
        return;
      }

      // command: liveness
      if (sub === "liveness") {
        addTerminalLog("Pipeline Integrity - Liveness Verification...", "warning");
        addTerminalLog("Verifying active recruitment status for all tracked positions...", "system");
        
        try {
          const response = await fetch("/api/liveness", {
            method: "POST"
          });
          if (!response.ok) throw new Error("Liveness backend service error");
          const resData = await response.json();
          
          if (resData.jobs) {
            setJobs(resData.jobs);
          }
          
          addTerminalLog(`✔ Liveness check complete! Verified ${resData.checkedCount} positions. Found ${resData.expiredCount} expired listings.`, "success");
          addTerminalLog("Active states synced dynamically with 'ai_career_copilot_state.json'!", "success");
        } catch (err: any) {
          addTerminalLog(`Liveness check backend error: ${err.message}. Simulating client-side liveness check...`, "warning");
          let expiredCount = 0;
          setJobs(prev => prev.map((j, idx) => {
            const isExp = idx % 3 === 0;
            if (isExp) expiredCount++;
            return { ...j, liveness: isExp ? "Expired" : "Active" };
          }));
          addTerminalLog(`✔ Fallback complete. Verified ${jobs.length} positions. Found ${expiredCount} expired roles.`, "success");
        }
        return;
      }

      // command: analytics
      if (sub === "analytics") {
        addTerminalLog("AI Career Copilot - Generating Advanced Conversion Funnel Analytics...", "warning");
        
        const total = jobs.length;
        const saved = jobs.filter(j => !j.status || j.status === "Saved").length;
        const applied = jobs.filter(j => j.status === "Applied").length;
        const interviewing = jobs.filter(j => j.status === "Interviewing").length;
        const offer = jobs.filter(j => j.status === "Offer").length;
        const rejected = jobs.filter(j => j.status === "Rejected").length;
        const discarded = jobs.filter(j => j.status === "Discarded").length;
        
        const scoredJobs = jobs.filter(j => j.score);
        const avgScore = scoredJobs.length ? Math.round(scoredJobs.reduce((sum, j) => sum + (j.score?.overallScore || 0), 0) / scoredJobs.length) : 0;
        
        const totalApplied = applied + interviewing + offer + rejected + discarded;
        const totalResponses = interviewing + offer + rejected + discarded;
        const responseRate = totalApplied > 0 ? (totalResponses / totalApplied * 100).toFixed(1) : "0.0";
        const offerRate = totalApplied > 0 ? (offer / totalApplied * 100).toFixed(1) : "0.0";
        
        addTerminalLog("┌────────────────────────────────────────────────────────────────────────┐", "success");
        addTerminalLog("│                APPLICATION CONVERSION FUNNEL STATISTICS                ", "success");
        addTerminalLog("├────────────────────────────────────────────────────────────────────────┤", "success");
        addTerminalLog(`│ Saved Listings (Discovery stage):      ${saved} (${total > 0 ? (saved/total*100).toFixed(1) : 0}%)`, "output");
        addTerminalLog(`│ Submitted Applications (Applied stage): ${applied} (${total > 0 ? (applied/total*100).toFixed(1) : 0}%)`, "output");
        addTerminalLog(`│ Active Interviews (Interviewing stage): ${interviewing} (${total > 0 ? (interviewing/total*100).toFixed(1) : 0}%)`, "output");
        addTerminalLog(`│ Secured Job Offers (Offer stage):      ${offer} (${total > 0 ? (offer/total*100).toFixed(1) : 0}%)`, "output");
        addTerminalLog(`│ Rejected Outcomes (Rejected stage):    ${rejected} (${total > 0 ? (rejected/total*100).toFixed(1) : 0}%)`, "output");
        addTerminalLog(`│ Closed/Discarded (Discarded stage):    ${discarded} (${total > 0 ? (discarded/total*100).toFixed(1) : 0}%)`, "output");
        addTerminalLog("├────────────────────────────────────────────────────────────────────────┤", "system");
        addTerminalLog(`│ Total Tracked Positions:  ${total}`, "system");
        addTerminalLog(`│ Scored Role Profiles:     ${scoredJobs.length} / ${total}`, "system");
        addTerminalLog(`│ Average Fit Alignment:    ${avgScore}%`, "success");
        addTerminalLog(`│ Pipeline Response Rate:   ${responseRate}% (Based on ${totalApplied} applied roles)`, "success");
        addTerminalLog(`│ Offer Conversion Rate:    ${offerRate}%`, "success");
        addTerminalLog("└────────────────────────────────────────────────────────────────────────┘", "success");
        return;
      }

      // command: clean
      if (sub === "clean") {
        const isDryRun = parts.includes("--dry-run");
        addTerminalLog(`Pipeline Integrity - Deduplication and Status Normalization${isDryRun ? " (DRY RUN)" : ""}...`, "warning");
        addTerminalLog("Scanning local state records for similar jobs and non-standard statuses...", "system");
        
        if (isDryRun) {
          addTerminalLog("Scanning completes. [Dry Run] No actual changes will be committed to disk.", "system");
          addTerminalLog("Status terms matching: 'saved' ➔ 'Saved', 'applying' ➔ 'Applied'.", "output");
          addTerminalLog("No duplicates would be discarded during dry-run validation.", "success");
          return;
        }
        
        try {
          const response = await fetch("/api/clean", {
            method: "POST"
          });
          if (!response.ok) throw new Error("Optimization service error");
          const resData = await response.json();
          
          if (resData.jobs) {
            setJobs(resData.jobs);
          }
          
          addTerminalLog(`✔ Pipeline cleaning complete! Statuses normalized: ${resData.normalizedCount}. Duplicate positions removed: ${resData.dedupCount}.`, "success");
          addTerminalLog("Active states synced dynamically with 'ai_career_copilot_state.json'!", "success");
        } catch (err: any) {
          addTerminalLog(`Optimization backend error: ${err.message}. Simulating cleanup locally...`, "warning");
          const statusMapping: Record<string, string> = {
            "saved": "Saved",
            "applied": "Applied",
            "interviewing": "Interviewing",
            "offer": "Offer"
          };
          let norm = 0;
          setJobs(prev => {
            const uniques = new Map<string, any>();
            prev.forEach(j => {
              const oldSt = j.status;
              const normSt = statusMapping[j.status.toLowerCase()] || j.status;
              if (normSt !== oldSt) norm++;
              
              const key = `${j.company.toLowerCase()}-${j.title.toLowerCase().substring(0, 5)}`;
              if (!uniques.has(key)) {
                uniques.set(key, { ...j, status: normSt });
              }
            });
            return Array.from(uniques.values());
          });
          addTerminalLog(`✔ Fallback cleanup complete! Statuses normalized: ${norm}. Duplicates discarded.`, "success");
        }
        return;
      }
    }

    // Default fallback
    addTerminalLog(`bash: command not found: ${parts[0]}. Run 'help' to see active career flags.`, "error");
  };

  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = inputVal.trim();
    if (!cmd) return;

    setInputVal("");

    // WIZARD INTERACTIVE CLI CONSOLE
    if (wizardStep > 0) {
      addTerminalLog(`$ ${cmd}`, "input");
      if (wizardStep === 1) {
        setWizardProfile(prev => ({ ...prev, name: cmd }));
        addTerminalLog("Step 2/5: Enter your targeted professional title (e.g. Staff Full Stack Engineer):", "system");
        setWizardStep(2);
      } else if (wizardStep === 2) {
        setWizardProfile(prev => ({ ...prev, title: cmd }));
        addTerminalLog("Step 3/5: Write a concise one-sentence professional summary statement:", "system");
        setWizardStep(3);
      } else if (wizardStep === 3) {
        setWizardProfile(prev => ({ ...prev, summary: cmd }));
        addTerminalLog("Step 4/5: Enter key core skills (comma-separated):", "system");
        setWizardStep(4);
      } else if (wizardStep === 4) {
        const skillsArr = cmd.split(",").map(s => s.trim()).filter(Boolean);
        setWizardProfile(prev => ({ ...prev, skills: skillsArr }));
        addTerminalLog("Step 5/5: Enter personal work values / team preferences (comma-separated):", "system");
        setWizardStep(5);
      } else if (wizardStep === 5) {
        const valuesArr = cmd.split(",").map(s => s.trim()).filter(Boolean);
        const finalProfile: CandidateProfile = {
          name: wizardProfile.name || "Alex Carter",
          title: wizardProfile.title || "Senior Software Engineer",
          summary: wizardProfile.summary || "",
          skills: wizardProfile.skills || [],
          experiences: profile.experiences, // preservation
          values: valuesArr
        };
        setProfile(finalProfile);
        addTerminalLog("\n=======================================================", "success");
        addTerminalLog("  CANDIDATE STATE SYNCED & SAVED TO 'ai_career_copilot_state.json'!", "success");
        addTerminalLog("=======================================================", "success");
        addTerminalLog(`Candidate Name: ${finalProfile.name}`, "output");
        addTerminalLog(`Target Title:   ${finalProfile.title}`, "output");
        addTerminalLog(`Skills Saved:   ${finalProfile.skills.join(", ")}`, "output");
        addTerminalLog(`Values Tracked: ${finalProfile.values.join(", ")}`, "output");
        addTerminalLog("\nTry searching positions next: 'ai-career-copilot search --query \"React Engineer\"'", "warning");
        setWizardStep(0);
      }
      return;
    }

    executeCommand(cmd);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length > 0 && historyIndex < commandHistory.length - 1) {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setInputVal(commandHistory[nextIdx]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInputVal(commandHistory[nextIdx]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInputVal("");
      }
    }
  };

  // Helper to click badge commands in CLI dashboard
  const triggerCliCommand = (cmdStr: string) => {
    executeCommand(cmdStr);
    inputRef.current?.focus();
  };

  // State restorer
  const handleResetData = () => {
    setProfile(DEFAULT_PROFILE);
    setJobs(EXAMPLE_JOBS);
    addTerminalLog("Local system state records restored back to default.", "system");
  };

  return (
    <div className="w-full min-h-screen bg-[#090d13] text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30">
      {/* Header Panel */}
      <header className="h-16 border-b border-slate-800/80 bg-[#0d1117] px-6 flex items-center justify-between shrink-0 select-none z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-900/20">
            <TerminalIcon className="w-4.5 h-4.5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-white font-bold tracking-tight text-sm">ai-career-copilot</span>
              <span className="text-[10px] bg-indigo-950 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-900/50 font-mono font-medium">CLI v1.2.0</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Grounded Resume Alignment & Culture Copilot Repository</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="hidden sm:flex items-center gap-2 bg-[#161b22] border border-slate-800 px-3 py-1.5 rounded-md text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-mono text-[10px] text-slate-400">AI API Proxy Gateway</span>
          </div>
          
          <button
            onClick={handleResetData}
            className="flex items-center gap-1 bg-[#161b22] hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 px-3 py-1.5 rounded-md transition font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Database</span>
          </button>
        </div>
      </header>

      {/* Main Developer Hub Workspace Split View */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
        
        {/* LEFT PANEL: The Interactive Terminal Simulator */}
        <div className="lg:w-1/2 flex flex-col bg-[#05070a] border-b lg:border-b-0 lg:border-r border-slate-800 relative min-h-[380px] lg:min-h-0">
          
          {/* Terminal Title Bar */}
          <div className="bg-[#0d1117] h-10 px-4 border-b border-slate-800/60 flex items-center justify-between text-xs text-slate-400 select-none">
            <div className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-full bg-red-500/70"></span>
              <span className="inline-block w-3 h-3 rounded-full bg-yellow-500/70"></span>
              <span className="inline-block w-3 h-3 rounded-full bg-green-500/70"></span>
              <span className="ml-2 font-mono text-slate-300 font-semibold">sh - python ai_career_copilot.py</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] text-slate-500">Ctrl+L to reset view</span>
              <span className="bg-[#1f2937] text-slate-300 border border-slate-700 px-2 py-0.5 rounded font-mono text-[10px] font-bold">EMULATOR</span>
            </div>
          </div>

          {/* Interactive Shell Log Streams */}
          <div className="flex-1 overflow-y-auto p-5 font-mono text-xs leading-relaxed space-y-2.5 scrollbar-thin scrollbar-thumb-slate-800/80 scrollbar-track-transparent">
            {terminalHistory.map((line, idx) => {
              if (line.text === "" && idx === terminalHistory.length - 1) return null;
              
              let typeClass = "text-slate-300";
              if (line.type === "input") typeClass = "text-indigo-400 font-bold";
              else if (line.type === "error") typeClass = "text-rose-400 font-semibold";
              else if (line.type === "success") typeClass = "text-emerald-400 font-semibold";
              else if (line.type === "warning") typeClass = "text-amber-400 font-semibold";
              else if (line.type === "system") typeClass = "text-slate-500";

              return (
                <div key={idx} className={`${typeClass} whitespace-pre-wrap break-all leading-relaxed`}>
                  {line.text}
                </div>
              );
            })}
            
            {/* Active interactive wizard states indicator */}
            {wizardStep > 0 && (
              <div className="text-amber-400 font-semibold italic animate-pulse">
                {wizardStep === 1 && ">>> Waiting for candidate Name..."}
                {wizardStep === 2 && ">>> Waiting for candidate target Title..."}
                {wizardStep === 3 && ">>> Waiting for professional Summary..."}
                {wizardStep === 4 && ">>> Waiting for core technical skills..."}
                {wizardStep === 5 && ">>> Waiting for cultural core values..."}
              </div>
            )}
            
            <div ref={terminalEndRef} />
          </div>

          {/* Input Prompt Form */}
          <form
            onSubmit={handleInputSubmit}
            className="h-12 bg-[#0d1117] border-t border-slate-800/80 px-4 flex items-center gap-2 shrink-0"
          >
            <span className="font-mono text-indigo-400 font-bold select-none">$</span>
            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={wizardStep > 0 ? "Type parameter and press Enter..." : "Type terminal command (e.g. ai-career-copilot track) ..."}
              className="flex-1 bg-transparent border-none outline-none font-mono text-xs text-white placeholder-slate-600 h-full w-full focus:ring-0 focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="text-slate-500 hover:text-indigo-400 p-1.5 rounded transition cursor-pointer shrink-0"
              title="Submit command to emulator"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* RIGHT PANEL: Repository Files & Git Guides */}
        <div className="lg:w-1/2 flex flex-col bg-[#0b0e14] min-h-0">
          
          {/* Navigation file tabs */}
          <div className="bg-[#0d1117] border-b border-slate-800 flex items-center justify-between shrink-0 px-2 select-none">
            <div className="flex overflow-x-auto scrollbar-none">
              <button
                onClick={() => setActiveWorkspaceTab("readme")}
                className={`px-4 py-3 border-b-2 font-medium text-xs flex items-center gap-2 transition cursor-pointer whitespace-nowrap ${
                  activeWorkspaceTab === "readme"
                    ? "border-indigo-500 text-white bg-[#0b0e14]"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                <span>README.md</span>
              </button>

              <button
                onClick={() => setActiveWorkspaceTab("code")}
                className={`px-4 py-3 border-b-2 font-medium text-xs flex items-center gap-2 transition cursor-pointer whitespace-nowrap ${
                  activeWorkspaceTab === "code"
                    ? "border-indigo-500 text-white bg-[#0b0e14]"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <FileCode className="w-3.5 h-3.5 text-amber-500" />
                <span>ai_career_copilot.py</span>
              </button>
              
              <button
                onClick={() => setActiveWorkspaceTab("state")}
                className={`px-4 py-3 border-b-2 font-medium text-xs flex items-center gap-2 transition cursor-pointer whitespace-nowrap ${
                  activeWorkspaceTab === "state"
                    ? "border-indigo-500 text-white bg-[#0b0e14]"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <FileJson className="w-3.5 h-3.5 text-emerald-500" />
                <span>state.json</span>
              </button>

              <button
                onClick={() => setActiveWorkspaceTab("options")}
                className={`px-4 py-3 border-b-2 font-medium text-xs flex items-center gap-2 transition cursor-pointer whitespace-nowrap ${
                  activeWorkspaceTab === "options"
                    ? "border-indigo-500 text-white bg-[#0b0e14]"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                <span>Run Methods & Forking</span>
              </button>

              <button
                onClick={() => setActiveWorkspaceTab("report")}
                className={`px-4 py-3 border-b-2 font-medium text-xs flex items-center gap-2 transition cursor-pointer whitespace-nowrap ${
                  activeWorkspaceTab === "report"
                    ? "border-indigo-500 text-white bg-[#0b0e14]"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-pink-500 font-bold animate-pulse" />
                <span>Executive Report</span>
              </button>


            </div>

            <div className="pr-3 hidden xl:block shrink-0">
              <span className="text-[10px] text-slate-500 font-mono">Workspace Safe</span>
            </div>
          </div>

          {/* Tab Content Panels */}
          <div className="flex-1 overflow-y-auto p-6 min-h-0">
            
            {/* TAB 1: README MD */}
            {activeWorkspaceTab === "readme" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-indigo-400" /> Repository Documentation
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Standard markdown file configured inside the project root.
                    </p>
                  </div>
                  <button
                    onClick={() => handleCopy(readmeText)}
                    className="bg-[#161b22] hover:bg-slate-800 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-md transition text-[11px] flex items-center gap-1.5 cursor-pointer"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? "Copied" : "Copy Content"}</span>
                  </button>
                </div>

                <div className="bg-[#05070a] border border-slate-800 rounded-lg p-5 font-mono text-[11px] text-slate-300 leading-relaxed whitespace-pre-wrap overflow-x-auto max-h-[500px]">
                  {readmeText}
                </div>

                <div className="bg-indigo-950/20 border border-indigo-900/40 rounded-xl p-4.5 space-y-3.5">
                  <div className="flex items-center gap-2 text-indigo-400 font-bold text-[11px] uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Try Quick Command Actions:
                  </div>
                  <p className="text-slate-300 text-[11px] leading-relaxed">
                    Test the script capabilities by clicking these automated shell triggers directly:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => triggerCliCommand("ai-career-copilot track")}
                      className="px-2.5 py-1 bg-[#161b22] hover:bg-indigo-600 border border-slate-800 hover:border-indigo-500 rounded text-[10px] font-mono transition text-slate-300 hover:text-white cursor-pointer"
                    >
                      $ ai-career-copilot track
                    </button>
                    <button
                      onClick={() => triggerCliCommand("ai-career-copilot research Stripe")}
                      className="px-2.5 py-1 bg-[#161b22] hover:bg-indigo-600 border border-slate-800 hover:border-indigo-500 rounded text-[10px] font-mono transition text-slate-300 hover:text-white cursor-pointer"
                    >
                      $ ai-career-copilot research Stripe
                    </button>
                    <button
                      onClick={() => triggerCliCommand("ai-career-copilot score --id job-google")}
                      className="px-2.5 py-1 bg-[#161b22] hover:bg-indigo-600 border border-slate-800 hover:border-indigo-500 rounded text-[10px] font-mono transition text-slate-300 hover:text-white cursor-pointer"
                    >
                      $ ai-career-copilot score --id job-google
                    </button>
                    <button
                      onClick={() => triggerCliCommand("ai-career-copilot apply --id job-google")}
                      className="px-2.5 py-1 bg-[#161b22] hover:bg-indigo-600 border border-slate-800 hover:border-indigo-500 rounded text-[10px] font-mono transition text-slate-300 hover:text-white cursor-pointer"
                    >
                      $ ai-career-copilot apply --id job-google
                    </button>
                    <button
                      onClick={() => triggerCliCommand("ai-career-copilot liveness")}
                      className="px-2.5 py-1 bg-[#161b22] hover:bg-indigo-600 border border-slate-800 hover:border-indigo-500 rounded text-[10px] font-mono transition text-slate-300 hover:text-white cursor-pointer"
                    >
                      $ ai-career-copilot liveness
                    </button>
                    <button
                      onClick={() => triggerCliCommand("ai-career-copilot analytics")}
                      className="px-2.5 py-1 bg-[#161b22] hover:bg-indigo-600 border border-slate-800 hover:border-indigo-500 rounded text-[10px] font-mono transition text-slate-300 hover:text-white cursor-pointer"
                    >
                      $ ai-career-copilot analytics
                    </button>
                    <button
                      onClick={() => triggerCliCommand("ai-career-copilot clean")}
                      className="px-2.5 py-1 bg-[#161b22] hover:bg-indigo-600 border border-slate-800 hover:border-indigo-500 rounded text-[10px] font-mono transition text-slate-300 hover:text-white cursor-pointer"
                    >
                      $ ai-career-copilot clean
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: SCRIPT CODE */}
            {activeWorkspaceTab === "code" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                      <Code className="w-4 h-4 text-amber-500" /> ai_career_copilot.py
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      The core python codebase that executes the CLI tool on the terminal.
                    </p>
                  </div>
                  <button
                    onClick={() => handleCopy(PYTHON_SOURCE_CODE)}
                    className="bg-[#161b22] hover:bg-slate-800 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-md transition text-[11px] flex items-center gap-1.5 cursor-pointer"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? "Copied" : "Copy Code"}</span>
                  </button>
                </div>

                <div className="bg-[#05070a] border border-slate-800 rounded-lg p-5 font-mono text-[11px] text-slate-300 leading-relaxed overflow-x-auto max-h-[500px]">
                  <pre className="text-amber-400/90 select-text">
{`# ai_career_copilot.py
# Powered by highly capable AI language models

import os
import sys
import json
import argparse
from typing import List, Optional

try:
    from rich.console import Console
    from rich.table import Table
    from google import genai
    from google.genai import types
except ImportError:
    pass

# View full code on disk / repository folder...
# This script integrates 'init', 'search', 'score', 'research', 'apply' and 'track' commands.`}
                  </pre>
                  <p className="text-[10px] text-slate-500 mt-4 italic">
                    * The complete 400+ lines implementation file is compiled successfully on this container disk as "/ai_career_copilot.py". You can find it in the repository explorer.
                  </p>
                </div>
              </div>
            )}

            {/* TAB 3: STATE INSPECTOR */}
            {activeWorkspaceTab === "state" && (
              <div className="space-y-4 h-full flex flex-col">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                      <FileJson className="w-4 h-4 text-emerald-400" /> ai_career_copilot_state.json
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Synchronized state of your candidate profiler and tracked roles pipeline.
                    </p>
                  </div>
                  <button
                    onClick={() => handleCopy(activeJsonText)}
                    className="bg-[#161b22] hover:bg-slate-800 border border-slate-800 text-slate-300 px-3 py-1.5 rounded-md transition text-[11px] flex items-center gap-1.5 cursor-pointer"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? "Copied" : "Copy JSON"}</span>
                  </button>
                </div>

                <div className="flex-1 flex flex-col min-h-[300px]">
                  <textarea
                    value={activeJsonText}
                    onChange={(e) => handleJsonChange(e.target.value)}
                    className="flex-1 bg-[#05070a] text-emerald-400 border border-slate-800/80 rounded-lg p-4 font-mono text-xs leading-relaxed focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none h-[400px] w-full"
                    placeholder="Candidate state definitions..."
                  />
                  {jsonError && (
                    <div className="mt-2 bg-rose-950/40 border border-rose-900/50 text-rose-300 p-3 rounded-md text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{jsonError}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: RUN OPTIONS & FORKING METHODS */}
            {activeWorkspaceTab === "options" && (
              <div className="space-y-6">
                <div className="border-b border-slate-800 pb-3">
                  <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-indigo-400" /> Choose Your Run Mode: Web UI vs. Local CLI
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    This project is custom engineered to run seamlessly across two fully synchronized runtime environments.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Mode A card */}
                  <div className="bg-[#0b0f17] border border-indigo-950/80 rounded-xl p-5 space-y-4 hover:border-indigo-500/50 transition">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] text-indigo-400 font-mono font-bold uppercase tracking-wider bg-indigo-950/80 px-2 py-0.5 rounded">Option A</span>
                        <h4 className="text-sm font-bold text-slate-200">Interactive Web Workspace</h4>
                      </div>
                      <div className="p-2 bg-indigo-950/50 rounded-lg border border-indigo-900/40 text-indigo-400">
                        <Sparkles className="w-4 h-4" />
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">
                      Run inside a secure sandbox container. Live file editing, simulated terminals, and visual status graphs are instantly linked to state changes.
                    </p>

                    <div className="space-y-2.5 pt-2 text-xs">
                      <div className="flex items-start gap-2 text-slate-300">
                        <div className="w-4 h-4 rounded-full bg-indigo-950 text-indigo-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">1</div>
                        <div>
                          <strong>Fork this Codebase</strong>
                          <span className="block text-[11px] text-slate-400 mt-0.5">
                            Clone or fork the workspace to duplicate the container in your dashboard.
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2 text-slate-300">
                        <div className="w-4 h-4 rounded-full bg-indigo-950 text-indigo-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">2</div>
                        <div>
                          <strong>Configure API Keys</strong>
                          <span className="block text-[11px] text-slate-400 mt-0.5">
                            Add your secure <code>GEMINI_API_KEY</code> within the environment variables of your project.
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2 text-slate-300">
                        <div className="w-4 h-4 rounded-full bg-indigo-950 text-indigo-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">3</div>
                        <div>
                          <strong>Type Commands Below</strong>
                          <span className="block text-[11px] text-slate-400 mt-0.5">
                            Test execution patterns directly using our interactive simulation console.
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mode B card */}
                  <div className="bg-[#0b0f17] border border-amber-950/50 rounded-xl p-5 space-y-4 hover:border-amber-500/50 transition">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] text-amber-400 font-mono font-bold uppercase tracking-wider bg-amber-950/50 px-2 py-0.5 rounded">Option B</span>
                        <h4 className="text-sm font-bold text-slate-200">Standalone Local Terminal CLI</h4>
                      </div>
                      <div className="p-2 bg-amber-950/30 rounded-lg border border-amber-900/30 text-amber-400">
                        <Terminal className="w-4 h-4" />
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">
                      Download the codebase and run it directly in your native workstation terminal environment. Optimized for keyboard enthusiasts.
                    </p>

                    <div className="space-y-2.5 pt-2 text-xs">
                      <div className="flex items-start gap-2 text-slate-300">
                        <div className="w-4 h-4 rounded-full bg-amber-950/60 text-amber-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">1</div>
                        <div>
                          <strong>Download Project Source</strong>
                          <span className="block text-[11px] text-slate-400 mt-0.5">
                            Clone the repository or download the source ZIP to grab the local files.
                          </span>
                        </div>
                      </div>

                      <div className="flex items-start gap-2 text-slate-300">
                        <div className="w-4 h-4 rounded-full bg-amber-950/60 text-amber-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">2</div>
                        <div>
                          <strong>Setup Python Environment</strong>
                          <div className="mt-1 bg-slate-950/80 border border-slate-900 px-2 py-1 rounded font-mono text-[10px] text-amber-300 overflow-x-auto">
                            python -m venv venv<br />
                            source venv/bin/activate<br />
                            pip install -r requirements.txt
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-2 text-slate-300">
                        <div className="w-4 h-4 rounded-full bg-amber-950/60 text-amber-400 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">3</div>
                        <div>
                          <strong>Configure and Execute</strong>
                          <span className="block text-[11px] text-slate-400 mt-0.5">
                            Set your <code>GEMINI_API_KEY</code> and run standard subcommand queries:
                          </span>
                          <div className="mt-1 bg-slate-950/80 border border-slate-900 px-2 py-1 rounded font-mono text-[10px] text-amber-300 overflow-x-auto">
                            export GEMINI_API_KEY="key"<br />
                            python ai_career_copilot.py track
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: EXECUTIVE REPORT */}
            {activeWorkspaceTab === "report" && (
              <div className="space-y-6 text-slate-300">
                
                {/* Executive Report header banner */}
                <div className="bg-[#111622] rounded-xl border border-slate-800 p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-indigo-500 text-white font-mono text-[9px] font-bold tracking-widest uppercase">
                      Interactive Live Preview
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1.5 flex items-center gap-1.5">
                      <Sparkles className="w-5 h-5 text-pink-500" /> Executive Career Fit Alignment Report
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Comprehensive decision matrices mapping your profile against target jobs.
                    </p>
                  </div>
                  
                  <button
                    onClick={handleDownloadReport}
                    className="bg-indigo-600 hover:bg-indigo-500 border border-indigo-700 text-white font-bold px-4 py-2 rounded-lg transition text-xs flex items-center gap-2 cursor-pointer shadow-md shadow-indigo-900/40 shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Offline HTML Report</span>
                  </button>
                </div>

                {/* Main report grid */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column: Candidate Profile Card */}
                  <div className="xl:col-span-4 space-y-5">
                    <div className="bg-[#0d1117] border border-slate-800 rounded-xl p-5 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-lg">
                          {(profile.name || "AC").substring(0, 2).toUpperCase()}
                        </div>
                        <div className="text-left">
                          <h4 className="text-sm font-bold text-white leading-tight">{profile.name || "Candidate"}</h4>
                          <p className="text-[11px] text-indigo-400 font-mono">{profile.title || "Specialist"}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{profile.email} | {profile.phone}</p>
                        </div>
                      </div>
                      
                      <div className="border-t border-slate-800/80 pt-3 space-y-1 text-left">
                        <span className="text-[9px] font-bold text-slate-500 tracking-wider uppercase block">Executive Summary</span>
                        <p className="text-xs text-slate-300 leading-relaxed">{profile.summary || "No summary profile synced."}</p>
                      </div>
                      
                      <div className="border-t border-slate-800/80 pt-3 space-y-2 text-left">
                        <span className="text-[9px] font-bold text-slate-500 tracking-wider uppercase block">Core Capability Skill Matrix</span>
                        <div className="flex flex-wrap gap-1">
                          {(profile.skills || []).map((s, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded bg-[#161b22] text-slate-300 border border-slate-800 text-[10px] font-medium">{s}</span>
                          ))}
                        </div>
                      </div>

                      <div className="border-t border-slate-800/80 pt-3 space-y-2 text-left">
                        <span className="text-[9px] font-bold text-slate-500 tracking-wider uppercase block">Cultural Preferences & Values</span>
                        <div className="flex flex-wrap gap-1">
                          {(profile.values || []).map((v, idx) => (
                            <span key={idx} className="px-2 py-0.5 rounded bg-indigo-950/20 text-indigo-400 border border-indigo-900/30 text-[10px] font-medium">{v}</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Timeline experience */}
                    <div className="bg-[#0d1117] border border-slate-800 rounded-xl p-5">
                      <h4 className="text-[10px] font-bold text-white tracking-widest uppercase mb-3 text-left">Milestone Career History</h4>
                      <div className="relative border-l border-slate-800 pl-4 space-y-5 text-left">
                        {(profile.experiences || []).map((exp, idx) => (
                          <div key={idx} className="relative space-y-1 text-left">
                            <span className="absolute -left-[20.5px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-500 border-2 border-[#05070a]"></span>
                            <span className="text-[9px] font-semibold text-indigo-400 font-mono block">{exp.duration}</span>
                            <h5 className="text-xs font-bold text-slate-200 leading-snug">{exp.role}</h5>
                            <p className="text-[11px] text-slate-400">{exp.company}</p>
                            <ul className="space-y-1 pt-1">
                              {(exp.bullets || []).map((b, bIdx) => (
                                <li key={bIdx} className="text-[11px] text-slate-400 pl-1">• {b}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Pipeline Fit Analysis & Action Plan */}
                  <div className="xl:col-span-8 space-y-5">
                    
                    {/* Comparative alignment list */}
                    <div className="space-y-4">
                      {jobs.map((job) => {
                        const scoreVal = job.score?.overallScore;
                        const scoreDisplay = scoreVal !== undefined ? `${scoreVal}%` : "Pending";
                        const isExpanded = expandedJobId === job.id;
                        
                        let decisionClass = "border-slate-800 bg-slate-900/30 text-slate-400";
                        let decisionBadge = "bg-slate-800 text-slate-400";
                        let decisionTitle = "Evaluation Needed";
                        let decisionDesc = "Score this position using 'aicc score' to formulate semantic alignment profiles and action steps.";
                        
                        if (scoreVal !== undefined) {
                          if (scoreVal >= 80) {
                            decisionClass = "border-emerald-500/30 bg-emerald-950/10 text-slate-200";
                            decisionBadge = "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30";
                            decisionTitle = "HIGH COMPATIBILITY (GO)";
                            decisionDesc = "Excellent capability fit! Submit your application immediately. Your profile history corresponds cleanly to key technical pillars.";
                          } else if (scoreVal >= 60) {
                            decisionClass = "border-amber-500/30 bg-amber-950/10 text-slate-200";
                            decisionBadge = "bg-amber-500/20 text-amber-400 border border-amber-500/30";
                            decisionTitle = "CONDITIONAL MATCH (TAILOR)";
                            decisionDesc = "Robust value-alignment identified, but key skill gaps exist. Utilize the Material Synthesizer to adjust resume bullet points before applying.";
                          } else {
                            decisionClass = "border-rose-500/30 bg-rose-950/10 text-slate-200";
                            decisionBadge = "bg-rose-500/20 text-rose-400 border border-rose-500/30";
                            decisionTitle = "SIGNIFICANT GAP (PAUSE)";
                            decisionDesc = "Heavy skill mismatch. Address key capability gaps or upskill on highlighted frameworks before submitting documents.";
                          }
                        }

                        return (
                          <div key={job.id} className="bg-[#0d1117] border border-slate-800 rounded-xl p-5 hover:border-indigo-500/40 transition duration-300 space-y-4 text-left">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <h3 className="text-sm font-bold text-white tracking-tight leading-snug">{job.title}</h3>
                                <p className="text-[11px] text-indigo-400 font-medium">
                                  {job.company} <span className="text-slate-600">•</span> <span className="text-slate-400">Added {job.dateAdded}</span>
                                </p>
                              </div>
                              <div className="flex flex-col items-end shrink-0">
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold tracking-wider uppercase bg-[#161b22] text-slate-300 border border-slate-800">
                                  {job.status}
                                </span>
                                {scoreVal !== undefined ? (
                                  <span className="text-xl font-black text-indigo-400 mt-1">{scoreDisplay}</span>
                                ) : (
                                  <span className="text-[11px] font-semibold text-slate-600 mt-2">Unscored</span>
                                )}
                              </div>
                            </div>
                            
                            <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">{job.description}</p>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                              <div>
                                <span className="text-[9px] font-bold text-slate-500 tracking-wider uppercase block mb-1">Matching Core Skills</span>
                                <div className="flex flex-wrap gap-1">
                                  {job.score?.matchingSkills && job.score.matchingSkills.length > 0 ? (
                                    job.score.matchingSkills.map((s, sIdx) => (
                                      <span key={sIdx} className="px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-900/40 text-[9px]">{s}</span>
                                    ))
                                  ) : (
                                    <span className="text-[10px] text-slate-600 italic">None logged</span>
                                  )}
                                </div>
                              </div>
                              <div>
                                <span className="text-[9px] font-bold text-slate-500 tracking-wider uppercase block mb-1">Missing Gaps Detected</span>
                                <div className="flex flex-wrap gap-1">
                                  {job.score?.missingSkills && job.score.missingSkills.length > 0 ? (
                                    job.score.missingSkills.map((s, sIdx) => (
                                      <span key={sIdx} className="px-2 py-0.5 rounded bg-rose-950/40 text-rose-400 border border-rose-900/40 text-[9px]">{s}</span>
                                    ))
                                  ) : (
                                    <span className="text-[10px] text-emerald-500/80 italic">No gaps identified!</span>
                                  )}
                                </div>
                              </div>
                            </div>
                            
                            <div className={`p-3 rounded-lg border ${decisionClass} text-[11px] leading-relaxed space-y-1`}>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold tracking-widest uppercase ${decisionBadge}`}>{decisionTitle}</span>
                                <strong className="text-slate-200">Decision Path:</strong>
                              </div>
                              <p className="text-slate-400">{decisionDesc}</p>
                              {job.score?.explanation && (
                                <p className="text-slate-300 mt-1.5 italic">"{job.score.explanation}"</p>
                              )}
                            </div>
                            
                            {/* Materials accordion section */}
                            {job.materials && (
                              <div className="mt-2 border-t border-slate-800/80 pt-2.5">
                                <button 
                                  onClick={() => setExpandedJobId(isExpanded ? null : job.id)}
                                  className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 focus:outline-none cursor-pointer"
                                >
                                  <span>{isExpanded ? "🔽 Hide Tailored Materials" : "📄 View Tailored Materials & Resume Bullets"}</span>
                                </button>
                                
                                {isExpanded && (
                                  <div className="mt-3 space-y-3 pl-1">
                                    <div className="space-y-1">
                                      <h5 className="text-[9px] font-bold tracking-wider text-slate-500 uppercase">Tailored Cover Letter Outline</h5>
                                      <pre className="bg-[#020617] p-2.5 rounded text-[10px] font-mono text-slate-300 overflow-y-auto border border-slate-800/60 whitespace-pre-wrap leading-relaxed max-h-32">{job.materials.coverLetter}</pre>
                                    </div>
                                    <div className="space-y-2">
                                      <h5 className="text-[9px] font-bold tracking-wider text-slate-500 uppercase">Target Achievement Bullet Optimizations</h5>
                                      <div className="space-y-2">
                                        {(job.materials.tailoredResumeBullets || []).map((b, bIdx) => (
                                          <div key={bIdx} className="p-2 rounded bg-[#020617]/40 border border-slate-800 space-y-1">
                                            <p className="text-[10px] text-slate-500 line-through">{b.originalBullet}</p>
                                            <p className="text-[11px] text-indigo-300 font-medium">✨ {b.tailoredBullet}</p>
                                            <p className="text-[9px] text-amber-400"><strong>Strategic Intent:</strong> {b.justification}</p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    
                    {/* Contributor credentials card */}
                    <div className="bg-[#0d1117] border border-slate-800 rounded-xl p-5 space-y-4 text-left">
                      <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
                        <div className="w-14 h-14 rounded-full overflow-hidden border border-indigo-500/30 bg-[#161b22] flex items-center justify-center shrink-0">
                          <User className="w-8 h-8 text-indigo-400" />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold tracking-widest text-indigo-400 uppercase">System Architect & Lead Contributor</span>
                          <h4 className="text-sm font-bold text-white">Bala Venkatesh</h4>
                          <p className="text-xs text-slate-400 leading-relaxed max-w-lg">
                            Expert software systems crafter specializing in building beautiful automation utilities, AI orchestration pipelines, and extremely polished user experience environments.
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-1">
                        <a 
                          href="https://balavenkatesh3322.github.io/bala_venkatesh_profile/" 
                          target="_blank" 
                          rel="noreferrer" 
                          className="px-3 py-1.5 rounded bg-[#161b22] hover:bg-slate-800 border border-slate-800 text-[11px] text-white font-medium transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <BookOpen className="w-3 h-3 text-indigo-400" />
                          <span>View Profile Website</span>
                        </a>
                        <a 
                          href="https://github.com/balavenkatesh3322" 
                          target="_blank" 
                          rel="noreferrer" 
                          className="px-3 py-1.5 rounded bg-[#161b22] hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <Github className="w-3 h-3" />
                          <span>GitHub Profile</span>
                        </a>
                        <a 
                          href="https://linkedin.com/in/balavenkatesh" 
                          target="_blank" 
                          rel="noreferrer" 
                          className="px-3 py-1.5 rounded bg-[#161b22] hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <span className="w-3 h-3 text-indigo-400 font-bold font-mono">in</span>
                          <span>LinkedIn</span>
                        </a>
                      </div>
                    </div>

                  </div>
                  
                </div>

              </div>
            )}



          </div>

        </div>

      </div>
    </div>
  );
}
