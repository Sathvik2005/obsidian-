export enum DomainType {
  TECHNICAL = "TECHNICAL",
  MORTGAGE = "MORTGAGE",
  BEHAVIORAL = "BEHAVIORAL"
}

export enum PersonaSynthetics {
  MORTGAGE_MANAGER = "Mortgage Manager",
  COMPLIANCE_SUPERVISOR = "Mortgage Compliance Supervisor",
  RISK_ANALYST = "Mortgage Risk Analyst",
  TECHNICAL_LEAD = "Technical Engineering Lead",
  DEVOPS_ARCHITECT = "DevOps Architect",
  HR_SPECIALIST = "HR Behavioral Specialist"
}

export interface JobOpening {
  id: string;
  title: string;
  department: string;
  description: string;
  skills: string[];
  experienceLevel: string;
  duration: number; // in mins
  persona: PersonaSynthetics;
  domain: DomainType;
  rules: string;
  createdAt: string;
}

export interface InterviewSession {
  id: string;
  jobId: string;
  candidateName: string;
  candidateEmail: string;
  candidateId: string; // ID: #4492-AX etc.
  status: "scheduled" | "verifying" | "ongoing" | "completed" | "evaluated";
  resumeContent?: string;
  verificationStatus: {
    faceVerified: boolean;
    voiceVerified: boolean;
    environmentOk: boolean;
  };
  messages: DialogueMessage[];
  integrityLogs: IntegrityLog[];
  evaluation?: CandidateEvaluationReport;
  recruiterNotes: string;
  recruiterInterventions: string[];
  isRecruiterSilentJoined: boolean;
}

export interface DialogueMessage {
  id: string;
  sender: "ai" | "candidate" | "recruiter";
  text: string;
  timestamp: string;
  durationMs?: number;
  speechAudioUrl?: string; // PCM mock or synthetic audio
  cognitiveAnalysis?: {
    confidence: number; // 0-100
    hesitation: boolean;
    technicalDepth: number; // 0-100
    pacingWordsPerMinute: number;
  };
}

export interface IntegrityLog {
  id: string;
  timestamp: string;
  type: "tab_switch" | "multiple_faces" | "external_voice" | "gaze_deviation" | "copy_paste";
  severity: "low" | "medium" | "high";
  message: string;
}

export interface CompetencyScores {
  communication: number; // 0-100
  technicalKnowledge: number;
  domainExpertise: number;
  behavioralSkills: number;
  analyticalThinking: number;
  integrityScore: number;
}

export interface TranscriptClip {
  quote: string;
  timestampOffset: string; // e.g. "14:22"
  contextLabel: string; // e.g. "Systems Design Challenge"
}

export interface VideoHighlight {
  id: string;
  title: string;
  description: string;
  durationLabel: string; // e.g. "02:45"
  videoStillUrl: string;
  videoType: "whiteboard" | "conflict" | "live_coding" | "compliance";
}

export interface CandidateEvaluationReport {
  overallRecommendation: "Strong Hire" | "Hire" | "Borderline" | "Reject";
  confidenceScore: number; // percentage
  strengths: { title: string; description: string }[];
  weaknesses: { title: string; description: string }[];
  redFlags: string[];
  explainableReasoning: string;
  transcriptClips: TranscriptClip[];
  improvementSuggestions: string[];
  scores: CompetencyScores;
  videoHighlights: VideoHighlight[];
  decisionStatus: "pending" | "scheduled_panel" | "moved_to_pipeline" | "rejected";
}
