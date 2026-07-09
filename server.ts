import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API Routes
// 1. Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// State API (for synchronization with python state file)
app.get("/api/state", (req, res) => {
  const stateFilePath = path.join(process.cwd(), "ai_career_copilot_state.json");
  try {
    if (fs.existsSync(stateFilePath)) {
      const data = fs.readFileSync(stateFilePath, "utf8");
      return res.json(JSON.parse(data));
    }
  } catch (error) {
    console.error("Error reading state file:", error);
  }
  return res.json({ profile: null, jobs: [] });
});

app.post("/api/state", (req, res) => {
  const stateFilePath = path.join(process.cwd(), "ai_career_copilot_state.json");
  try {
    const { profile, jobs } = req.body;
    const dataToSave = { profile, jobs };
    fs.writeFileSync(stateFilePath, JSON.stringify(dataToSave, null, 2), "utf8");
    return res.json({ success: true });
  } catch (error: any) {
    console.error("Error writing state file:", error);
    return res.status(500).json({ error: "Failed to write state file: " + error.message });
  }
});

// 2. Parse Profile / Resume
app.post("/api/profile/parse", async (req, res) => {
  try {
    const { resumeText } = req.body;
    if (!resumeText) {
      return res.status(400).json({ error: "No resume text provided" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Parse the following resume/candidate details and return a structured JSON profile:

${resumeText}`,
      config: {
        systemInstruction: "You are an expert ATS parser and recruiter. Extract the user's name, professional title, professional summary, core technical or professional skills, structured experience history (company, role, duration, achievements/bullets), and candidate personal values/professional preferences (e.g., remote-first, open-source focus, continuous learning). Ground everything in the provided text. Do not invent details.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["name", "title", "summary", "skills", "experiences", "values"],
          properties: {
            name: { type: Type.STRING, description: "Candidate's full name" },
            title: { type: Type.STRING, description: "Professional title, e.g. Senior Backend Engineer" },
            summary: { type: Type.STRING, description: "A high-level professional summary" },
            skills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of technical or professional skills"
            },
            experiences: {
              type: Type.ARRAY,
              description: "Structured professional experience list",
              items: {
                type: Type.OBJECT,
                required: ["company", "role", "duration", "bullets"],
                properties: {
                  company: { type: Type.STRING },
                  role: { type: Type.STRING },
                  duration: { type: Type.STRING, description: "Duration, e.g. Jan 2023 - Present" },
                  bullets: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Individual bullet points describing achievements"
                  }
                }
              }
            },
            values: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Personal or professional values, working preferences, or areas of interest"
            }
          }
        }
      }
    });

    const parsedProfile = JSON.parse(response.text?.trim() || "{}");
    res.json(parsedProfile);
  } catch (error: any) {
    console.error("Error parsing resume:", error);
    res.status(500).json({ error: error.message || "Failed to parse resume" });
  }
});

// 3. Fit Scorer
app.post("/api/job/score", async (req, res) => {
  try {
    const { profile, jobDescription } = req.body;
    if (!profile || !jobDescription) {
      return res.status(400).json({ error: "Missing profile or job description" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Compare the Candidate Profile below against the Job Description and return a structured fit score:

=== CANDIDATE PROFILE ===
${JSON.stringify(profile, null, 2)}

=== JOB DESCRIPTION ===
${jobDescription}`,
      config: {
        systemInstruction: "You are an elite talent matching algorithm. Compute an overall fit score (0 to 100), detailed fit percentages (skills, seniority, domain), identify exactly which skills from the profile match the job requirements, list the missing skills or gap areas, assess seniority alignment, and provide a clear, constructive explanation summarizing the fit.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["overallScore", "matchDetails", "matchingSkills", "missingSkills", "seniorityMatch", "explanation"],
          properties: {
            overallScore: { type: Type.INTEGER, description: "Overall compatibility score from 0 to 100" },
            matchDetails: {
              type: Type.OBJECT,
              required: ["skillsFit", "seniorityFit", "domainFit"],
              properties: {
                skillsFit: { type: Type.INTEGER, description: "Skills compatibility score 0-100" },
                seniorityFit: { type: Type.INTEGER, description: "Seniority level compatibility 0-100" },
                domainFit: { type: Type.INTEGER, description: "Domain/industry alignment 0-100" }
              }
            },
            matchingSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Skills the candidate has that match requirements in the job description"
            },
            missingSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Key skills or technologies mentioned in the job description that the candidate is missing"
            },
            seniorityMatch: {
              type: Type.STRING,
              description: "Brief analysis of seniority fit, e.g. Perfect match, Overqualified, Underqualified"
            },
            explanation: {
              type: Type.STRING,
              description: "A detailed 2-3 paragraph breakdown justifying the score and recommending the next action"
            }
          }
        }
      }
    });

    const scoreResults = JSON.parse(response.text?.trim() || "{}");
    res.json(scoreResults);
  } catch (error: any) {
    console.error("Error scoring job:", error);
    res.status(500).json({ error: error.message || "Failed to score job fit" });
  }
});

// 4. Company Research & Values Alignment (Grounding via Google Search)
app.post("/api/company/research", async (req, res) => {
  try {
    const { companyName, jobRole, candidateValues } = req.body;
    if (!companyName) {
      return res.status(400).json({ error: "Company name is required" });
    }

    const prompt = `Research the company "${companyName}" for a prospective "${jobRole || "Software Engineer"}" role. Identify their core mission, public values, tech stack clues, and recent news/milestones. Map these against the candidate's core values: ${JSON.stringify(candidateValues || [])}. Provide citations (URLs) from the search results.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "You are an elite corporate intelligence researcher. Perform real-time search grounding to extract deep company culture, mission, tech stack, and news about the specified company. Synthesize 3-5 alignment points between the company's culture and the candidate's values, and draft 3 highly relevant interview questions for the candidate to ask them to prove depth and values alignment.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["companyName", "summary", "values", "techStack", "recentNews", "alignmentPoints", "interviewQuestions", "citations"],
          properties: {
            companyName: { type: Type.STRING },
            summary: { type: Type.STRING, description: "A high-level summary of who the company is and what they do" },
            values: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Identified core values, cultural tenets, or engineering practices"
            },
            techStack: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Identified technologies, languages, or tools they use"
            },
            recentNews: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Recent notable events, funding rounds, product launches, or achievements with dates/years if found"
            },
            alignmentPoints: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["point", "justification"],
                properties: {
                  point: { type: Type.STRING, description: "The cultural element or shared value" },
                  justification: { type: Type.STRING, description: "Grounded justification mapping their values/news to the candidate's values" }
                }
              },
              description: "3-5 key alignment points proving candidate compatibility"
            },
            interviewQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 highly tailored questions for the candidate to ask during an interview"
            },
            citations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Web URLs used as citations in the research"
            }
          }
        }
      }
    });

    // Extract raw citations from groundingMetadata
    const parsedData = JSON.parse(response.text?.trim() || "{}");
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (groundingChunks && Array.isArray(groundingChunks)) {
      const urls = groundingChunks
        .map((chunk) => chunk.web?.uri)
        .filter((uri): uri is string => typeof uri === "string");
      parsedData.citations = Array.from(new Set([...(parsedData.citations || []), ...urls]));
    }

    res.json(parsedData);
  } catch (error: any) {
    console.error("Error conducting company research:", error);
    res.status(500).json({ error: error.message || "Failed to research company" });
  }
});

// 5. Material Generation: Tailored Resume & Cover Letter
app.post("/api/materials/generate", async (req, res) => {
  try {
    const { profile, jobDescription, companyResearch } = req.body;
    if (!profile || !jobDescription) {
      return res.status(400).json({ error: "Missing profile or job description" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Generate a tailored cover letter and optimized resume bullet suggestions.

=== CANDIDATE PROFILE ===
${JSON.stringify(profile, null, 2)}

=== JOB DESCRIPTION ===
${jobDescription}

=== COMPANY RESEARCH BRIEF ===
${JSON.stringify(companyResearch || {}, null, 2)}`,
      config: {
        systemInstruction: "You are a professional executive resume writer and career coach. Draft a compelling, personalized cover letter that highlights why the candidate fits, drawing directly from company alignment brief and candidate experiences. Also, suggest revisions for 3-5 existing resume bullets to emphasize relevant keywords and achievements (strictly grounding achievements in facts, never inventing experience). Make sure every claim is verified against the profile.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["tailoredResumeBullets", "coverLetter"],
          properties: {
            tailoredResumeBullets: {
              type: Type.ARRAY,
              description: "Suggestions to re-word or tailor specific resume achievements to match job terms",
              items: {
                type: Type.OBJECT,
                required: ["originalBullet", "tailoredBullet", "justification"],
                properties: {
                  originalBullet: { type: Type.STRING },
                  tailoredBullet: { type: Type.STRING },
                  justification: { type: Type.STRING, description: "Why this rephrasing targets the job requirements better" }
                }
              }
            },
            coverLetter: {
              type: Type.STRING,
              description: "Complete tailored cover letter draft in Markdown format"
            }
          }
        }
      }
    });

    const materials = JSON.parse(response.text?.trim() || "{}");
    res.json(materials);
  } catch (error: any) {
    console.error("Error generating materials:", error);
    res.status(500).json({ error: error.message || "Failed to generate materials" });
  }
});

// Vite Middleware & Static Serving Setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] running on http://localhost:${PORT} (${process.env.NODE_ENV || "development"} mode)`);
  });
}

startServer();
