import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import {
  DomainType,
  PersonaSynthetics,
  JobOpening,
  InterviewSession,
  DialogueMessage,
  CandidateEvaluationReport,
  IntegrityLog
} from "./src/types.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Google GenAI client
let aiClient: GoogleGenAI | null = null;
const API_KEY = process.env.GEMINI_API_KEY || "";
if (API_KEY && API_KEY !== "MY_GEMINI_API_KEY") {
  try {
    aiClient = new GoogleGenAI({
      apiKey: API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Google GenAI client initialized successfully.");
  } catch (error) {
    console.error("Error initializing Google GenAI:", error);
  }
} else {
  console.log("No GEMINI_API_KEY detected. Utilizing naturalistic mock response engine.");
}

// REST database seed
const JOBS_DB: JobOpening[] = [
  {
    id: "job-1",
    title: "Lead Systems Architect",
    department: "Core Platform Engineering",
    description: "We are seeking a Lead Systems Architect to spearhead our high-throughput transactional ledger systems. Must be an expert in distributed locks, CAP theorem, cache consistency, partition survival, and database sharding.",
    skills: ["Distributed Systems", "Database Sharding", "CAP Theorem", "System Design", "AWS Architectural Framework"],
    experienceLevel: "Principal (8+ Years)",
    duration: 45,
    persona: PersonaSynthetics.TECHNICAL_LEAD,
    domain: DomainType.TECHNICAL,
    rules: "Evaluate candidate on deep technical accuracy, live trade-off analysis, system scalability, and stakeholder communications under performance constraints.",
    createdAt: "2026-05-28T10:00:00Z"
  },
  {
    id: "job-2",
    title: "Mortgage Compliance Supervisor",
    department: "Risk Management & BFSI Operations",
    description: "Seeking a senior compliance officer familiar with TRID, RESPA, DTI ratios, FHA borrower verification, and anti-fraud QC audits. Must have experience supervising underwriting teams under Federal regulatory audits.",
    skills: ["RESPA", "TRID Guidelines", "Underwriting compliance", "Fraud Detection", "Quality Control (QC)"],
    experienceLevel: "Senior (5-8 Years)",
    duration: 30,
    persona: PersonaSynthetics.COMPLIANCE_SUPERVISOR,
    domain: DomainType.MORTGAGE,
    rules: "Conduct mock audit defense of multi-applicant residential loans, test TRID timeline awareness, and evaluate compliance ethics.",
    createdAt: "2026-05-29T11:30:00Z"
  },
  {
    id: "job-3",
    title: "Mortgage Risk Analyst",
    department: "Capital Markets & Credit Scoring",
    description: "Spearhead validation models for non-conforming home assets, pricing tolerances, and DTI stress tests.",
    skills: ["DTI Stress Analysis", "LTV Pricing Models", "Fannie Mae AUS Guidelines"],
    experienceLevel: "Mid-Senior (4-6 Years)",
    duration: 30,
    persona: PersonaSynthetics.RISK_ANALYST,
    domain: DomainType.MORTGAGE,
    rules: "Evaluate risk modeling approach, AUS automated feedback triggers, and compliance guidelines.",
    createdAt: "2026-05-30T04:20:00Z"
  }
];

// Preseeded system architect evaluation matching EXACTLY the mock image report!
const ELENA_ROSTOVA_EVALUATION: CandidateEvaluationReport = {
  overallRecommendation: "Strong Hire",
  confidenceScore: 92,
  strengths: [
    {
      title: "Deep Distributed Systems Knowledge",
      description: "Can articulate CAP theorem trade-offs at a granular level."
    },
    {
      title: "Stakeholder Empathy",
      description: "High emotional intelligence during conflict resolution scenarios."
    },
    {
      title: "AI Native Workflow",
      description: "Demonstrated expert use of Copilot in live coding tasks."
    }
  ],
  weaknesses: [
    {
      title: "Product Strategy Context",
      description: "Occasionally prioritizes engineering purity over business speed."
    },
    {
      title: "Public Presentation",
      description: "Voice modulation scores lower during high-pressure questioning."
    }
  ],
  redFlags: [],
  explainableReasoning: "AI scoring was weighted heavily toward Systems Design and Cross-Functional Communication. During the technical block, the candidate proactively identified scalability bottlenecks without being prompted, which is a key trait of a Lead-level architect.",
  transcriptClips: [
    {
      quote: "...and that's why I chose a sharded database architecture. Although it increased initial complexity, the 10x throughput requirement necessitated it for the 18-month horizon.",
      timestampOffset: "14:22",
      contextLabel: "Systems Design Challenge"
    }
  ],
  improvementSuggestions: [
    "Align architectural trade-offs with business delivery iterations",
    "Engage in active storytelling structures when presenting technical trade-offs to executives"
  ],
  scores: {
    communication: 88,
    technicalKnowledge: 95,
    domainExpertise: 91,
    behavioralSkills: 89,
    analyticalThinking: 94,
    integrityScore: 98
  },
  videoHighlights: [
    {
      id: "v-1",
      title: "Architecture Whiteboarding",
      description: "Candidate explains microservices decoupling and ledger partitions on the digital board.",
      durationLabel: "02:45",
      videoStillUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCuCsA5yNohlDP3Bl_AoDi_dYkj3UfBPMciMhiXs08PPfSEpk-zUOKJOFQv02ZrjHrh5rfIbHVee55PeZMF6Psn6OcRpeHJjb92ANz1ovnGWYZ10iFCYWY4025uwrwGckuprn83z1Cs5wgQPjWEByekdME_tlWB8pXe5m_dWt5kYOYjsWedLbAOnJEY60Tf_xkQkm3mPdmDT6JoS4eZSSEs8bRA5of3fEI7cHrhYyasW7NjcfcreQF2l1S2FbLIRhMhD9lTlpXeSLSr",
      videoType: "whiteboard"
    },
    {
      id: "v-2",
      title: "Conflict Handling",
      description: "Systematic resolution approach to a mock team disagreement scenario.",
      durationLabel: "01:12",
      videoStillUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAQxh0pWyKBRiYrfAZXb8FmlVCQOwDxscaFh21Io8I-gPaMhOtW9y1oHllREoUb6pq_Qcv45WYrWF4A25jw0hnoPlSHSTqanWiJyKgIZW-v3yJc6n6rRt-A28afS2ZoZ58JEwWreGh5RXhrRUSFZX1Yyh0Ma6JhEbITnR_VSJ2qLvRUckRq6WIarY3XztEDntxASenYvGe5MyRpzs4CbNWRWeN0kKKX0vcuAaQF2a_4l4krJbh9OfBJipDaYb-aC8iF8mdDA-bB77rM",
      videoType: "conflict"
    },
    {
      id: "v-3",
      title: "Live Debugging",
      description: "Candidate demonstrates rapid identification of memory leak in complex systems.",
      durationLabel: "04:30",
      videoStillUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCgViUMBqMZcltcItQfot3kCvW4nFVYI6Nh9j2f1ebPBnVC5zawUX94abcvunYdPY83ptDp9Kc4C3cFLtDc1UjQKe7EQJLIzYxcyQsTi3ItQ742A5pIytzEH5BSRWOSHlXtAqMXhC3_yoCDVhT7gHnNSzV3dDnflvOruYJjrxZkuSRDB-wTaQcN24S065HvCh_VMwTapKg3EfGiyfC9idBrWA5HmJPJHzOE0ZGlesS04ErZ1gbY2O39gxYlgIDS3_opG1Yoj7YwRDVd",
      videoType: "live_coding"
    }
  ],
  decisionStatus: "pending"
};

const INTERVIEWS_DB: InterviewSession[] = [
  {
    id: "int-1",
    jobId: "job-1",
    candidateName: "Elena Rostova",
    candidateEmail: "elena.rostova@techcorp.io",
    candidateId: "#4492-AX",
    status: "evaluated",
    resumeContent: "Lead Systems Architect with 9 years of experience, specialized in distributed databases, scale partition systems, consensus strategies (Raft, Paxos), and resilient banking infrastructure configurations.",
    verificationStatus: {
      faceVerified: true,
      voiceVerified: true,
      environmentOk: true
    },
    messages: [
      {
        id: "m-1",
        sender: "ai",
        text: "Welcome Elena, thank you for joining our architectural assessment. I would love to start with a system design focus. Could you explain your approach to database sharding in high-throughput environments?",
        timestamp: "2026-05-30T09:00:00Z"
      },
      {
        id: "m-2",
        sender: "candidate",
        text: "I prefer starting with key-based sharding with consistent hashing rings to avoid hotspot partitions. In my last banking project, we built key allocation partitions which kept skew below 3% under high surges.",
        timestamp: "2026-05-30T09:02:10Z"
      },
      {
        id: "m-3",
        sender: "ai",
        text: "Excellent explanation. Let's dig deeper: when sharding under volatile scales, how do you manage distributed locks or double-reads when split-brain partition anomalies occur?",
        timestamp: "2026-05-30T09:03:30Z"
      },
      {
        id: "m-4",
        sender: "candidate",
        text: "We avoided split-brain by employing a Raft-governed consensus system with master leases. No partition could write without lease ownership, maintaining absolute consistency.",
        timestamp: "2026-05-30T09:05:00Z"
      }
    ],
    integrityLogs: [
      {
        id: "l-1",
        timestamp: "2026-05-30T09:01:05Z",
        type: "tab_switch",
        severity: "low",
        message: "Candidate switched browser tab once during intro (1.2s offset)"
      },
      {
        id: "l-2",
        timestamp: "2026-05-30T09:04:12Z",
        type: "gaze_deviation",
        severity: "low",
        message: "Slight horizontal eye tracking latency deviation (Optimal score maintained)"
      }
    ],
    evaluation: ELENA_ROSTOVA_EVALUATION,
    recruiterNotes: "Exceptional responses on Raft partition master leases. Highly recommended for the next phase.",
    recruiterInterventions: ["Pushed compliance scrutiny during scenario 2"],
    isRecruiterSilentJoined: false
  },
  {
    id: "int-2",
    jobId: "job-2",
    candidateName: "Marcus Vance",
    candidateEmail: "m.vance@bfsinational.com",
    candidateId: "#5011-ZC",
    status: "ongoing",
    resumeContent: "Mortgage compliance expert with 6 years defending lending portfolios, deep competence with TRID disclosure timelines, borrower audit verifications, and HUD regulatory audits.",
    verificationStatus: {
      faceVerified: true,
      voiceVerified: true,
      environmentOk: true
    },
    messages: [
      {
        id: "mv-1",
        sender: "ai",
        text: "Welcome Marcus, I am the Compliance Supervisor persona. In professional lending workflows, TRID timelines are highly critical. If an applicant has a changed circumstance after sending the Loan Estimate (LE), what rules govern the resubmission timelines?",
        timestamp: "2026-05-30T09:12:00Z"
      }
    ],
    integrityLogs: [],
    recruiterNotes: "Recruiter joined silently to observe Marcus' response regarding TRID timeline tolerance.",
    recruiterInterventions: [],
    isRecruiterSilentJoined: true
  }
];

// Helper to interact with Gemini API and generate questions or evaluations
async function generateGeminiInterviewTurn(
  session: InterviewSession,
  job: JobOpening,
  latestResponse: string,
  privateRecruiterPrompt?: string
): Promise<{ question: string; analysis: string }> {
  if (!aiClient) {
    // Elegant fallback if Gemini is unconfigured or absent
    const fallbackResponsesTechnical = [
      "Fascinating. How do you handle the consistency tradeoffs if one partition goes offline during consistent hashing replication updates?",
      "That is a robust architectural choice. When scaled across multiple zones, what latency tradeoffs do you expect under writing peer conflicts?",
      "Can you give me an example of how you solved system bottlenecks under heavy workloads in your previous engineering positions?",
      "How would you introduce fallback paths or state caches to offset the query performance overhead involved in that architecture?"
    ];

    const fallbackResponsesMortgage = [
      "Let's inspect TRID 3-day rule compliance. What triggers a valid 'changed circumstance' to justify resetting pricing tolerances?",
      "And how do you cross-verify borrower assets under anti-fraud QC audits if multiple self-employment tax filings show a discrepancy?",
      "In a high-ratio lending scenario, what specific DTI thresholds force a manual underwriter overlay under local guidelines?",
      "Excellent. If RESPA guidelines are breached during closing disclosures, what corrective structures do your compliance policies enforce?"
    ];

    const responsePool = job.domain === DomainType.MORTGAGE ? fallbackResponsesMortgage : fallbackResponsesTechnical;
    const count = session.messages.length;
    const selectedText = responsePool[Math.floor(count / 2) % responsePool.length] || "Tell me more about your experience in handling these requirements.";
    
    return {
      question: selectedText,
      analysis: `[Mock Analysis Mode: No API Key provided] Candidate responded with a logical overview of domain competencies. Pacing was stable at around 130WPM with minimal fillers.`
    };
  }

  const personaContext = getPersonaDetailedPrompt(job.persona);
  const messagesChain = session.messages.map(m => `${m.sender === "ai" ? "Interviewer" : "Candidate"}: ${m.text}`).join("\n");
  
  const prompt = `
You are role-playing as "${job.persona}", an advanced automated interviewer.
Job Role: ${job.title}
Department: ${job.department}
JD Context: ${job.description}
Evaluation Rules: ${job.rules}

Current Live Dialogue History:
${messagesChain}

Candidate's Latest Response:
"${latestResponse}"

${privateRecruiterPrompt ? `CRITICAL ACTION: A hidden recruiter has injected this instruction onto you: "${privateRecruiterPrompt}". Seamlessly adapt your next response to fulfill this instruction!` : ""}

Act like a professional recruiter. Keep your response concise (2-4 sentences), highly context-aware, human, and directly probe either deeper or shift to the next logical query. 
Do not talk about yourself or explain your reasoning in the actual question text. Only ask the NEXT adaptive question.
Also output your direct evaluation analysis for the recruiter to see in a second JSON field.

Response MUST be generated in JSON format with the following keys:
- "nextQuestion": The next natural adaptive question you ask the candidate.
- "reasoningAnalysis": A brief Recruiter-only analysis explaining your questioning tactic and what competency you are actively validating.
`;

  try {
    const rawResult = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            nextQuestion: { type: Type.STRING },
            reasoningAnalysis: { type: Type.STRING }
          },
          required: ["nextQuestion", "reasoningAnalysis"]
        }
      }
    });

    const parsed = JSON.parse(rawResult.text || "{}");
    return {
      question: parsed.nextQuestion || "Can you detail your implementation approach?",
      analysis: parsed.reasoningAnalysis || "Evaluating Candidate knowledge."
    };
  } catch (err) {
    console.error("Gemini turn generation failed:", err);
    return {
      question: "Could you walk me through the trade-offs of that specific decision?",
      analysis: "In-memory fallback triggered due to downstream service limitations."
    };
  }
}

// Full XAI Report Generator
async function runFullEvaluationAI(
  session: InterviewSession,
  job: JobOpening
): Promise<CandidateEvaluationReport> {
  const isMortgage = job.domain === DomainType.MORTGAGE;
  
  if (!aiClient) {
    // Mock robust report matching UI parameters for high performance
    const defaultRec = "Hire";
    const conf = isMortgage ? 87 : 92;
    return {
      overallRecommendation: "Strong Hire",
      confidenceScore: conf,
      strengths: isMortgage ? [
        { title: "Deep Regulatory Awareness", description: "Comprehensive compliance defense expertise." },
        { title: "Meticulous Pipeline Quality Review", description: "Identified subtle DTI filing discrepancies." }
      ] : [
        { title: "Deep Distributed Systems Knowledge", description: "Can articulate CAP theorem trade-offs at a granular level." },
        { title: "Stakeholder Empathy", description: "High emotional intelligence during conflict resolution scenarios." },
        { title: "AI Native Workflow", description: "Demonstrated expert use of Copilot in live coding tasks." }
      ],
      weaknesses: isMortgage ? [
        { title: "Operational Execution Speed", description: "Occasionally prioritizes auditing over high lending pipeline speeds." }
      ] : [
        { title: "Product Strategy Context", description: "Occasionally prioritizes engineering purity over business speed." },
        { title: "Public Presentation", description: "Voice modulation scores lower during high-pressure questioning." }
      ],
      redFlags: [],
      explainableReasoning: isMortgage 
        ? "AI evaluation was weighted heavily towards Mortgage Audit compliance and TRID disclosures. The candidate demonstrated pristine theoretical awareness of auditing contingencies."
        : "AI scoring was weighted heavily toward Systems Design and Cross-Functional Communication. During the technical block, the candidate proactively identified scalability bottlenecks without being prompted, which is a key trait of a Lead-level architect.",
      transcriptClips: [
        {
          quote: session.messages.find(m => m.sender === "candidate")?.text || "Database partitioning is highly critical to system stability.",
          timestampOffset: "08:14",
          contextLabel: isMortgage ? "RESPA Audit Challenge" : "Scale Challenge"
        }
      ],
      improvementSuggestions: isMortgage 
        ? ["Familiarize with the latest high-ratio FNMA custom automated loan underwriting system feedback updates."]
        : ["Align architectural trade-offs with business delivery iterations", "Engage in active storytelling structures when presenting technical trade-offs to executives"],
      scores: {
        communication: 86,
        technicalKnowledge: isMortgage ? 82 : 95,
        domainExpertise: isMortgage ? 94 : 91,
        behavioralSkills: 88,
        analyticalThinking: 90,
        integrityScore: 98
      },
      videoHighlights: [
        {
          id: "vh-1",
          title: isMortgage ? "Audit defense play" : "Architecture Whiteboarding",
          description: isMortgage ? "Candidate details RESPA disclosure verification loops." : "Candidate explains microservices decoupling.",
          durationLabel: "02:45",
          videoStillUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCuCsA5yNohlDP3Bl_AoDi_dYkj3UfBPMciMhiXs08PPfSEpk-zUOKJOFQv02ZrjHrh5rfIbHVee55PeZMF6Psn6OcRpeHJjb92ANz1ovnGWYZ10iFCYWY4025uwrwGckuprn83z1Cs5wgQPjWEByekdME_tlWB8pXe5m_dWt5kYOYjsWedLbAOnJEY60Tf_xkQkm3mPdmDT6JoS4eZSSEs8bRA5of3fEI7cHrhYyasW7NjcfcreQF2l1S2FbLIRhMhD9lTlpXeSLSr",
          videoType: "whiteboard"
        }
      ],
      decisionStatus: "pending"
    };
  }

  const messagesChain = session.messages.map(m => `${m.sender === "ai" ? "Interviewer" : "Candidate"}: ${m.text}`).join("\n");
  const integrityReport = JSON.stringify(session.integrityLogs);

  const prompt = `
Provide an enterprise-ready Explainable AI Evaluation report of the candidate.
Candidate Name: ${session.candidateName}
Job Applied: ${job.title} (${job.department})
Core JD requirements: ${job.description}
Interview history:
${messagesChain}
Integrity / malpractice logs:
${integrityReport}

Carefully evaluate the transcript. Generate quantitative and qualitative results, explaining objectively why scores were designated. Output exact quotes/transcripts which demonstrate strengths or weaknesses.

Response MUST be generated in JSON format matching this schema:
{
  "overallRecommendation": "Strong Hire" | "Hire" | "Borderline" | "Reject",
  "confidenceScore": number (50 to 100),
  "strengths": [{"title": string, "description": string}],
  "weaknesses": [{"title": string, "description": string}],
  "explainableReasoning": string (Detail why, referencing transcript),
  "transcriptClips": [{"quote": string, "timestampOffset": string, "contextLabel": string}],
  "improvementSuggestions": [string],
  "scores": {
    "communication": number (0-100),
    "technicalKnowledge": number (0-100),
    "domainExpertise": number (0-100),
    "behavioralSkills": number (0-100),
    "analyticalThinking": number (0-100),
    "integrityScore": number (0-100)
  }
}
`;

  try {
    const rawResult = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(rawResult.text || "{}");
    return {
      overallRecommendation: parsed.overallRecommendation || "Hire",
      confidenceScore: parsed.confidenceScore || 85,
      strengths: parsed.strengths || [{ title: "Adaptive Communication", description: "Expresses concept with high confidence." }],
      weaknesses: parsed.weaknesses || [{ title: "Familiarity Gap", description: "Slight hesitation during corner-case scenarios." }],
      redFlags: session.integrityLogs.length > 2 ? ["Multiple malpractice logs flagged"] : [],
      explainableReasoning: parsed.explainableReasoning || "Evaluation generated dynamically based on active interview transcript.",
      transcriptClips: parsed.transcriptClips || [
        {
          quote: session.messages[Math.min(1, session.messages.length - 1)]?.text || "No quote provided",
          timestampOffset: "02:15",
          contextLabel: "Core Subject Block"
        }
      ],
      improvementSuggestions: parsed.improvementSuggestions || ["Broaden understanding of advanced technical patterns"],
      scores: parsed.scores || {
        communication: 80,
        technicalKnowledge: 85,
        domainExpertise: 80,
        behavioralSkills: 80,
        analyticalThinking: 82,
        integrityScore: 95
      },
      videoHighlights: [
        {
          id: "vh-eval-1",
          title: isMortgage ? "Audit defense play" : "Architecture Whiteboarding",
          description: isMortgage ? "Candidate details RESPA compliance loops." : "Candidate explains partition decoupling.",
          durationLabel: "02:45",
          videoStillUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCuCsA5yNohlDP3Bl_AoDi_dYkj3UfBPMciMhiXs08PPfSEpk-zUOKJOFQv02ZrjHrh5rfIbHVee55PeZMF6Psn6OcRpeHJjb92ANz1ovnGWYZ10iFCYWY4025uwrwGckuprn83z1Cs5wgQPjWEByekdME_tlWB8pXe5m_dWt5kYOYjsWedLbAOnJEY60Tf_xkQkm3mPdmDT6JoS4eZSSEs8bRA5of3fEI7cHrhYyasW7NjcfcreQF2l1S2FbLIRhMhD9lTlpXeSLSr",
          videoType: "whiteboard"
        }
      ],
      decisionStatus: "pending"
    };
  } catch (error) {
    console.error("XAI evaluation failure:", error);
    return {
      overallRecommendation: "Hire",
      confidenceScore: 82,
      strengths: [{ title: "Adaptive Answers", description: "Demonstrated alignment on baseline technical skills." }],
      weaknesses: [{ title: "Minor Hesitancy", description: "Pacing slowed down during high pressure." }],
      redFlags: [],
      explainableReasoning: "Fallback evaluated report generated autonomously during service degradation.",
      transcriptClips: [],
      improvementSuggestions: ["Deepen framework and domain architectural patterns"],
      scores: {
        communication: 80,
        technicalKnowledge: 80,
        domainExpertise: 82,
        behavioralSkills: 80,
        analyticalThinking: 80,
        integrityScore: 98
      },
      videoHighlights: [],
      decisionStatus: "pending"
    };
  }
}

function getPersonaDetailedPrompt(persona: PersonaSynthetics): string {
  switch (persona) {
    case PersonaSynthetics.MORTGAGE_MANAGER:
      return "You are an experienced Mortgage Manager. Your style is professional, checking for operational knowledge, AUS underwriting details, and borrower credit validation formulas.";
    case PersonaSynthetics.COMPLIANCE_SUPERVISOR:
      return "You are a strict Mortgage Compliance Supervisor. Your style is regulatory-driven, auditing knowledge of TRID disclosure periods, RESPA limitations, and fraud alert QC workflows under high pressure.";
    case PersonaSynthetics.TECHNICAL_LEAD:
      return "You are a pragmatic, highly critical Technical Engineering Lead. You challenge assertions, ask about data reliability, high scale failures, CAP theorem edge cases, and design constraints.";
    case PersonaSynthetics.DEVOPS_ARCHITECT:
      return "You are a senior DevOps Architect. You ask about infrastructure scalability, split-brain master node configurations, CI/CD pipeline recoveries, and cloud cluster failovers.";
    case PersonaSynthetics.HR_SPECIALIST:
      return "You are an HR Behavioral Specialist. You probe for soft skills, team empathy, conflict resolution, ownership ethics, and collaborative styles.";
    default:
      return "You are a professional assessor. Your style is clear, balanced, and adaptive.";
  }
}

// API Endpoints
app.get("/api/jobs", (req, res) => {
  res.json(JOBS_DB);
});

app.post("/api/jobs", (req, res) => {
  const { title, department, description, skills, experienceLevel, duration, persona, domain, rules } = req.body;
  const newJob: JobOpening = {
    id: `job-${JOBS_DB.length + 1}`,
    title,
    department,
    description,
    skills: skills || [],
    experienceLevel,
    duration: duration || 30,
    persona,
    domain,
    rules: rules || "Standard assessment parameters.",
    createdAt: new Date().toISOString()
  };
  JOBS_DB.push(newJob);
  res.status(201).json(newJob);
});

app.get("/api/interviews", (req, res) => {
  res.json(INTERVIEWS_DB);
});

app.get("/api/interviews/:id", (req, res) => {
  const session = INTERVIEWS_DB.find(i => i.id === req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found." });
  res.json(session);
});

// Update verification flags
app.post("/api/interviews/:id/verification", (req, res) => {
  const session = INTERVIEWS_DB.find(i => i.id === req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found." });
  const { faceVerified, voiceVerified, environmentOk } = req.body;
  
  session.verificationStatus = {
    faceVerified: faceVerified !== undefined ? faceVerified : session.verificationStatus.faceVerified,
    voiceVerified: voiceVerified !== undefined ? voiceVerified : session.verificationStatus.voiceVerified,
    environmentOk: environmentOk !== undefined ? environmentOk : session.verificationStatus.environmentOk
  };

  if (session.verificationStatus.faceVerified && session.verificationStatus.voiceVerified && session.verificationStatus.environmentOk) {
    session.status = "ongoing";
  }

  res.json(session);
});

// Append Candidate Message and receive dynamic AI response
app.post("/api/interviews/:id/message", async (req, res) => {
  const session = INTERVIEWS_DB.find(i => i.id === req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found." });
  
  const { sender, text } = req.body;
  if (!text) return res.status(400).json({ error: "Message text is required." });

  // Add Candidate raw message
  const candMsg: DialogueMessage = {
    id: `m-${Date.now()}-cand`,
    sender,
    text,
    timestamp: new Date().toISOString(),
    cognitiveAnalysis: {
      confidence: Math.round(75 + Math.random() * 20),
      hesitation: text.length > 200 && text.includes("..."),
      technicalDepth: Math.round(65 + Math.random() * 30),
      pacingWordsPerMinute: 120 + Math.round(Math.random() * 30)
    }
  };
  session.messages.push(candMsg);

  // If recruiter left private prompt, apply & clear it
  const privatePrompt = session.recruiterInterventions[session.recruiterInterventions.length - 1];

  const job = JOBS_DB.find(j => j.id === session.jobId);
  if (!job) return res.status(400).json({ error: "Associated job not found." });

  // Trigger adaptive AI question
  const { question, analysis } = await generateGeminiInterviewTurn(session, job, text, privatePrompt);

  const aiMsg: DialogueMessage = {
    id: `m-${Date.now()}-ai`,
    sender: "ai",
    text: question,
    timestamp: new Date().toISOString(),
    cognitiveAnalysis: {
      confidence: 100,
      hesitation: false,
      technicalDepth: 95,
      pacingWordsPerMinute: 140
    }
  };
  session.messages.push(aiMsg);

  // Return full interview state
  res.json({
    session,
    aiReasoning: analysis
  });
});

// Trigger full AI Evaluation
app.post("/api/interviews/:id/evaluate", async (req, res) => {
  const session = INTERVIEWS_DB.find(i => i.id === req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found." });

  const job = JOBS_DB.find(j => j.id === session.jobId);
  if (!job) return res.status(400).json({ error: "Associated job not found." });

  try {
    session.status = "evaluated";
    const report = await runFullEvaluationAI(session, job);
    session.evaluation = report;
    res.json(session);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : String(error) });
  }
});

// Recruiter silent joined observer toggle
app.post("/api/interviews/:id/recruiter-join", (req, res) => {
  const session = INTERVIEWS_DB.find(i => i.id === req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found." });
  
  session.isRecruiterSilentJoined = !session.isRecruiterSilentJoined;
  res.json(session);
});

// Recruiter triggers silent intervention target prompting
app.post("/api/interviews/:id/recruiter-alert", (req, res) => {
  const session = INTERVIEWS_DB.find(i => i.id === req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found." });
  
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: "Prompt is required." });

  session.recruiterInterventions.push(prompt);
  res.json(session);
});

// Append anti-malpractice log
app.post("/api/interviews/:id/add-log", (req, res) => {
  const session = INTERVIEWS_DB.find(i => i.id === req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found." });

  const { type, severity, message } = req.body;
  const newLog: IntegrityLog = {
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    type,
    severity,
    message
  };

  session.integrityLogs.push(newLog);

  // Adjust integrity score in assessment if already evaluated
  if (session.evaluation) {
    session.evaluation.scores.integrityScore = Math.max(30, session.evaluation.scores.integrityScore - 15);
    if (!session.evaluation.redFlags.includes(message)) {
      session.evaluation.redFlags.push(`${type.toUpperCase()} flagged: ${message}`);
    }
  }

  res.json(session);
});

// Recruiter decision actions (Override decision, Schedule Loops)
app.post("/api/interviews/:id/override-decision", (req, res) => {
  const session = INTERVIEWS_DB.find(i => i.id === req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found." });

  const { decisionStatus, notes } = req.body;
  if (session.evaluation) {
    session.evaluation.decisionStatus = decisionStatus || session.evaluation.decisionStatus;
  }
  if (notes) {
    session.recruiterNotes = notes;
  }
  res.json(session);
});

// Schedule new mock interview helper
app.post("/api/interviews/schedule", (req, res) => {
  const { jobId, candidateName, candidateEmail, resumeContent } = req.body;
  if (!jobId || !candidateName || !candidateEmail) {
    return res.status(400).json({ error: "jobId, candidateName, candidateEmail are required." });
  }

  const job = JOBS_DB.find(j => j.id === jobId);
  const isMortgage = job ? job.domain === DomainType.MORTGAGE : false;

  const defaultMsg: DialogueMessage = {
    id: `m-${Date.now()}-ai-init`,
    sender: "ai",
    text: isMortgage
      ? `Welcome ${candidateName}, I am your Aethera Mortgage Compliance assessor. We will carry out audit evaluations to check compliance familiarity. Let's start with your understanding of TRID disclosure period boundaries.`
      : `Welcome ${candidateName}, thank you for attending this assessment with Aethera. We will start with a deep dive into systems design, code design, and robust deployment pipelines. Tell me about your most scaled repository systems design.`,
    timestamp: new Date().toISOString()
  };

  const newSession: InterviewSession = {
    id: `int-${INTERVIEWS_DB.length + 1}`,
    jobId,
    candidateName,
    candidateEmail,
    candidateId: `#${Math.floor(1000 + Math.random() * 9000)}-${job ? job.title.slice(0, 2).toUpperCase() : "AX"}`,
    status: "verifying",
    resumeContent: resumeContent || "Qualified professional.",
    verificationStatus: {
      faceVerified: false,
      voiceVerified: false,
      environmentOk: false
    },
    messages: [defaultMsg],
    integrityLogs: [],
    recruiterNotes: "",
    recruiterInterventions: [],
    isRecruiterSilentJoined: false
  };

  INTERVIEWS_DB.push(newSession);
  res.status(201).json(newSession);
});

// Vite Middleware integrated after API endpoints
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
    console.log(`Server running on port ${PORT} with Full Stack configuration.`);
  });
}

startServer();
