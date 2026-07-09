export interface Experience {
  company: string;
  role: string;
  duration: string;
  bullets: string[];
}

export interface CandidateProfile {
  name: string;
  title: string;
  summary: string;
  skills: string[];
  experiences: Experience[];
  values: string[];
}

export interface MatchDetails {
  skillsFit: number;
  seniorityFit: number;
  domainFit: number;
}

export interface FitScore {
  overallScore: number;
  matchDetails: MatchDetails;
  matchingSkills: string[];
  missingSkills: string[];
  seniorityMatch: string;
  explanation: string;
}

export interface AlignmentPoint {
  point: string;
  justification: string;
}

export interface CompanyResearch {
  companyName: string;
  summary: string;
  values: string[];
  techStack: string[];
  recentNews: string[];
  alignmentPoints: AlignmentPoint[];
  interviewQuestions: string[];
  citations: string[];
}

export interface TailoredBullet {
  originalBullet: string;
  tailoredBullet: string;
  justification: string;
}

export interface ApplicationMaterials {
  tailoredResumeBullets: TailoredBullet[];
  coverLetter: string;
}

export type ApplicationStage = "Saved" | "Applied" | "Interviewing" | "Offer" | "Rejected";

export interface InterviewQuestion {
  id: string;
  question: string;
  answer: string;
  difficulty?: "Easy" | "Medium" | "Hard";
  stage?: "Screening" | "Technical" | "Behavioral" | "System Design" | "Managerial" | "Other";
  isCustom?: boolean;
  notes?: string;
}

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  description: string;
  status: ApplicationStage;
  dateAdded: string;
  url?: string;
  notes?: string;
  score?: FitScore;
  research?: CompanyResearch;
  materials?: ApplicationMaterials;
  interviewQuestionsList?: InterviewQuestion[];
}
