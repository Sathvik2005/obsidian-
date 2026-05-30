import { useState, useEffect } from "react";
import {
  TrendingUp,
  PlusCircle,
  CheckCircle2,
  Zap,
  Clock,
  ArrowRight,
  Download,
  Share2,
  Play,
  Check,
  ChevronRight,
  ChevronLeft,
  Eye,
  EyeOff,
  AlertTriangle,
  UserCheck,
  Volume2,
  Cpu,
  Search,
  FileText,
  Activity,
  Plus,
  Send,
  Database,
  Brain
} from "lucide-react";
import {
  JobOpening,
  InterviewSession,
  CandidateEvaluationReport,
  DialogueMessage,
  IntegrityLog
} from "../types";

interface RecruiterDashboardProps {
  onScheduleNewClick: () => void;
  activeInterviewId: string | null;
  onSelectInterview: (id: string) => void;
  onNavigateCandidatePortal: (id: string) => void;
}

export default function RecruiterDashboard({
  onScheduleNewClick,
  activeInterviewId,
  onSelectInterview,
  onNavigateCandidatePortal
}: RecruiterDashboardProps) {
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [interviews, setInterviews] = useState<InterviewSession[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedInterviewId, setSelectedInterviewId] = useState<string>("");
  const [isInterventionLoading, setIsInterventionLoading] = useState<boolean>(false);
  const [customPrompt, setCustomPrompt] = useState<string>("");
  const [evalNotes, setEvalNotes] = useState<string>("");
  const [isNotesSaved, setIsNotesSaved] = useState<boolean>(false);

  // Fetch from in-memory full stack database
  const loadData = async () => {
    try {
      const jRes = await fetch("/api/jobs");
      const jData = await jRes.json();
      setJobs(jData);

      const iRes = await fetch("/api/interviews");
      const iData = await iRes.json();
      setInterviews(iData);

      if (iData.length > 0 && !selectedInterviewId) {
        // Default select Elena Rostova
        const elena = iData.find((cand: any) => cand.candidateName === "Elena Rostova");
        setSelectedInterviewId(elena ? elena.id : iData[0].id);
      }
    } catch (e) {
      console.error("Error fetching data from server:", e);
    }
  };

  useEffect(() => {
    loadData();
    // Poll updates every 4 seconds to reflect candidate messages and logs in real time
    const interval = setInterval(loadData, 4000);
    return () => clearInterval(interval);
  }, []);

  const selectedInterview = interviews.find(i => i.id === selectedInterviewId);
  const selectedJob = selectedInterview ? jobs.find(j => j.id === selectedInterview.jobId) : null;

  const filteredInterviews = interviews.filter(i => {
    const jobMatch = selectedJobId === "all" || i.jobId === selectedJobId;
    const nameMatch = i.candidateName.toLowerCase().includes(searchTerm.toLowerCase()) || i.candidateId.toLowerCase().includes(searchTerm.toLowerCase());
    return jobMatch && nameMatch;
  });

  // Action: Toggle silent join
  const handleToggleSilentJoin = async () => {
    if (!selectedInterview) return;
    try {
      const res = await fetch(`/api/interviews/${selectedInterview.id}/recruiter-join`, {
        method: "POST"
      });
      const updated = await res.json();
      setInterviews(prev => prev.map(i => i.id === updated.id ? updated : i));
    } catch (e) {
      console.error("Failed silent join state trigger:", e);
    }
  };

  // Action: Inject Hidden AI prompt instruction
  const handleInjectPrompt = async (presetPrompt?: string) => {
    if (!selectedInterview) return;
    const promptToSend = presetPrompt || customPrompt;
    if (!promptToSend.trim()) return;

    setIsInterventionLoading(true);
    try {
      const res = await fetch(`/api/interviews/${selectedInterview.id}/recruiter-alert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptToSend })
      });
      const updated = await res.json();
      setInterviews(prev => prev.map(i => i.id === updated.id ? updated : i));
      setCustomPrompt("");
      alert(`Instruction dynamically injected to AI Interviewer: "${promptToSend}"\nAI will adapt on the candidate's next response!`);
    } catch (e) {
      console.error(e);
    } finally {
      setIsInterventionLoading(false);
    }
  };

  // Action: Add simulated cheating event
  const handleSimulateCheating = async (type: string, msg: string) => {
    if (!selectedInterview) return;
    try {
      const res = await fetch(`/api/interviews/${selectedInterview.id}/add-log`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          severity: "high",
          message: msg
        })
      });
      const updated = await res.json();
      setInterviews(prev => prev.map(i => i.id === updated.id ? updated : i));
    } catch (e) {
      console.error(e);
    }
  };

  // Action: Recruiter decision update (Schedule Final, Move to Pipeline)
  const handleDecisionUpdate = async (decision: "scheduled_panel" | "moved_to_pipeline" | "rejected") => {
    if (!selectedInterview) return;
    try {
      const res = await fetch(`/api/interviews/${selectedInterview.id}/override-decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decisionStatus: decision,
          notes: evalNotes
        })
      });
      const updated = await res.json();
      setInterviews(prev => prev.map(i => i.id === updated.id ? updated : i));
      setIsNotesSaved(true);
      setTimeout(() => setIsNotesSaved(false), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  const triggerAIEvaluationForce = async () => {
    if (!selectedInterview) return;
    try {
      const res = await fetch(`/api/interviews/${selectedInterview.id}/evaluate`, {
        method: "POST"
      });
      const updated = await res.json();
      setInterviews(prev => prev.map(i => i.id === updated.id ? updated : i));
      alert("AI report compiled and explainable reasoning formulated based on current transcript logs.");
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
      {/* LEFT COLUMN: PIPELINE SEARCH AND LIST (3 COLS) */}
      <div className="xl:col-span-3 flex flex-col gap-4">
        <div className="glass-panel p-4 rounded-xl flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-sans font-semibold text-sm tracking-wide text-gray-200">Hiring Pipelines</h3>
            <button
              onClick={onScheduleNewClick}
              className="p-1 px-2.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs flex items-center gap-1 transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Schedule
            </button>
          </div>

          {/* Job Openings Filter */}
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="w-full bg-black/50 border border-white/10 rounded p-2 text-xs text-gray-300 focus:outline-none focus:border-blue-500"
          >
            <option value="all">All Specialties ({jobs.length})</option>
            {jobs.map(j => (
              <option key={j.id} value={j.id}>{j.title} ({j.department.split(" ")[0]})</option>
            ))}
          </select>

          {/* Quick search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-3" />
            <input
              type="text"
              placeholder="Search candidate ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded pl-8 p-2 text-xs text-gray-300 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Candidate List matches dark charcoal luxury look */}
        <div className="flex flex-col gap-2">
          {filteredInterviews.length === 0 ? (
            <div className="text-center text-xs text-gray-500 py-8 glass-panel rounded-xl">No active candidates.</div>
          ) : (
            filteredInterviews.map(i => {
              const belongsJob = jobs.find(j => j.id === i.jobId);
              const isSelected = i.id === selectedInterviewId;
              const hasReport = !!i.evaluation;

              return (
                <div
                  key={i.id}
                  onClick={() => setSelectedInterviewId(i.id)}
                  className={`cursor-pointer group flex flex-col gap-2 p-4 rounded-xl transition-all border ${
                    isSelected
                      ? "bg-blue-950/20 shadow-lg glowing-border-blue"
                      : "bg-[#121212] border-white/5 hover:border-white/15"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-blue-300">{i.candidateId}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono capitalize ${
                      i.status === "evaluated" ? "bg-emerald-950 text-emerald-400" :
                      i.status === "ongoing" ? "bg-yellow-950 text-yellow-500" : "bg-gray-800 text-gray-400"
                    }`}>
                      {i.status}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-sans font-bold text-sm text-gray-100 group-hover:text-blue-200 transition-colors">
                      {i.candidateName}
                    </h4>
                    <p className="font-sans text-xs text-gray-400 tracking-tight mt-0.5 mt-0.5 truncate max-w-[200px]">
                      {belongsJob ? belongsJob.title : "Unassigned Open Position"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5 text-[10px] text-gray-500">
                    <span className="flex items-center gap-1 font-mono">
                      <Clock className="w-2.5 h-2.5" /> {belongsJob?.domain || "GENERAL"}
                    </span>
                    {hasReport && (
                      <span className="text-emerald-400 font-bold flex items-center gap-0.5 bg-emerald-500/10 px-1 py-0.5 rounded">
                        Score: {i.evaluation?.confidenceScore}%
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* CENTRAL & RIGHT CONTAINER SPEC WORKFLOW */}
      <div className="xl:col-span-9 flex flex-col gap-8">
        {selectedInterview ? (
          <>
            {/* REAL-TIME HIDDEN RECRUITER OBSERVATION MODULE (STRICT REQUIREMENT) */}
            <div className="glass-panel p-6 rounded-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500/30 via-cyan-500/50 to-transparent"></div>
              
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 pb-4 border-b border-white/5">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-blue-500 pulse-glow"></span>
                    <h3 className="font-sans font-bold text-sm tracking-wider uppercase text-blue-400">
                      Silent Observation & Intervention Cockpit
                    </h3>
                  </div>
                  <p className="text-xs text-gray-400">
                    Join ongoing interviews invisibly to candidate, inject hidden system instructions, and audit active biometric integrity metrics.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleToggleSilentJoin}
                    className={`p-2 px-4 rounded-lg font-mono text-xs font-semibold flex items-center gap-2 transition-all border ${
                      selectedInterview.isRecruiterSilentJoined
                        ? "bg-red-950/20 text-red-400 border-red-500/30"
                        : "bg-blue-950/20 text-blue-300 border-blue-500/30 hover:bg-blue-900/30"
                    }`}
                  >
                    {selectedInterview.isRecruiterSilentJoined ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5 ring-red-400" /> REC: Invisible Joined
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Silent Obs: Offline
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => onNavigateCandidatePortal(selectedInterview.id)}
                    className="p-2 px-3.5 bg-gray-800 hover:bg-gray-750 text-gray-200 rounded-lg text-xs font-mono transition-all border border-white/10"
                  >
                    Conduct Live Candidate View
                  </button>
                </div>
              </div>

              {/* Grid split for monitoring and injection */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* 1. Interactive Webcam / Audio stream tracking */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                  <div className="relative aspect-video bg-black rounded-lg border border-white/10 overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-x-0 top-3 text-center z-10">
                      <span className="bg-red-600/90 text-white font-mono text-[9px] px-2 py-0.5 rounded tracking-widest uppercase">
                        {selectedInterview.isRecruiterSilentJoined ? "Hidden Observational Feed" : "Preview Feed Target"}
                      </span>
                    </div>

                    {/* Simple geometric aesthetic representing candidate web stream */}
                    <div className="absolute inset-0 opacity-40 mix-blend-color-dodge pointer-events-none bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-950/40 via-transparent to-black"></div>
                    <div className="text-center p-4">
                      <Cpu className="w-8 h-8 text-blue-400 mx-auto mb-2 animate-pulse" />
                      <p className="font-mono text-[11px] text-gray-300 tracking-tight">Active Camera stream: {selectedInterview.candidateName}</p>
                      <span className="font-mono text-[9px] text-gray-500">GDPR & SOC2 Compliant Auditing Active</span>
                    </div>

                    {/* Dynamic anti-cheating eye-tracking HUD overlays */}
                    <div className="absolute bottom-3 left-3 bg-black/70 p-2 rounded border border-white/5 font-mono text-[9px] text-blue-300 flex flex-col gap-0.5">
                      <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Gaze target: Optimal</span>
                      <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> External Voices: None</span>
                    </div>
                  </div>

                  {/* Simulator action blocks to simulate malpractice cheaters */}
                  <div className="bg-[#121212]/75 p-3 rounded-xl border border-white/5">
                    <h4 className="font-mono text-[10px] text-gray-400 mb-2 uppercase tracking-wider">Simulate Antimalpractice triggers</h4>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => handleSimulateCheating("tab_switch", "Simulated suspicious browser tab refocusing events")}
                        className="p-1.5 bg-yellow-950/20 hover:bg-yellow-900/20 text-yellow-500 rounded border border-yellow-500/20 font-mono text-[9px] transition-all"
                      >
                        Tab Switch
                      </button>
                      <button
                        onClick={() => handleSimulateCheating("gaze_deviation", "Unstable horizontal eye gaze deviation flagged by tracker")}
                        className="p-1.5 bg-orange-950/20 hover:bg-orange-900/20 text-orange-500 rounded border border-orange-500/20 font-mono text-[9px] transition-all"
                      >
                        Gaze Diverg
                      </button>
                      <button
                        onClick={() => handleSimulateCheating("multiple_faces", "Multiple visual faces detected inside frame scanner bounds")}
                        className="p-1.5 bg-red-950/20 hover:bg-red-900/20 text-red-500 rounded border border-red-500/20 font-mono text-[9px] transition-all"
                      >
                        Multi Face
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2. Interactive silent questioning and intervention triggers */}
                <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <Brain className="w-4 h-4 text-cyan-400" />
                      <h4 className="font-sans font-semibold text-xs text-gray-200">
                        Human-in-the-Loop Silent Instruction Set
                      </h4>
                    </div>
                    <p className="text-[11px] text-gray-400">
                      Inject hidden guidelines into the interviewer agent. The AI interviewer will seamlessly adapt its dynamic follow-up questioning without candidate awareness.
                    </p>

                    <div className="grid grid-cols-2 gap-2 my-1">
                      <button
                        onClick={() => handleInjectPrompt("Ask about split-brain partition recovery in Raft consensus systems.")}
                        className="p-2 bg-[#1b1c1e] hover:bg-[#25272a] text-left text-gray-300 rounded border border-white/5 font-sans text-[11px] transition-all flex flex-col gap-0.5 justify-center"
                      >
                        <span className="font-mono text-[9px] text-blue-400 tracking-wider font-semibold">TECH ADVANCED</span>
                        "Challenge partition consensus..."
                      </button>

                      <button
                        onClick={() => handleInjectPrompt("Rigorously audit applicant's command over TRID compliance deadlines under changed circumstance limits.")}
                        className="p-2 bg-[#1b1c1e] hover:bg-[#25272a] text-left text-gray-300 rounded border border-white/5 font-sans text-[11px] transition-all flex flex-col gap-0.5 justify-center"
                      >
                        <span className="font-mono text-[9px] text-blue-400 tracking-wider font-semibold">MORTGAGE COMPLIANCE</span>
                        "Rigorously audit TRID criteria..."
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        placeholder="Type custom silent prompt instruction for the AI (e.g. 'Push them under pressure')..."
                        className="flex-1 bg-black/60 border border-white/10 rounded-lg p-2.5 text-xs text-gray-200 focus:outline-none focus:border-cyan-500"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleInjectPrompt();
                        }}
                      />
                      <button
                        onClick={() => handleInjectPrompt()}
                        disabled={isInterventionLoading}
                        className="p-2.5 px-3.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center transition-all disabled:opacity-40"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Silent logs feed */}
                  <div className="bg-[#121212]/75 p-3.5 rounded-lg border border-white/5 flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-[10px] text-gray-400 uppercase tracking-wider">Active Malpractice Alerts log</span>
                      <span className="text-gray-500 text-[10px]">{selectedInterview.integrityLogs.length} flagged events</span>
                    </div>

                    <div className="max-h-[80px] overflow-y-auto flex flex-col gap-1.5 scrollbar-thin">
                      {selectedInterview.integrityLogs.length === 0 ? (
                        <p className="text-[10px] text-gray-500 italic">No malpractice events flagged during this candidate session.</p>
                      ) : (
                        selectedInterview.integrityLogs.map(l => (
                          <div key={l.id} className="flex gap-2 items-start bg-red-950/10 p-1.5 rounded border border-red-950/30">
                            <AlertTriangle className="w-3 h-3 text-red-400 shrink-0 mt-0.5" />
                            <div className="flex-1 min-w-0">
                              <p className="text-[10px] text-red-200 truncate leading-normal font-mono">{l.message}</p>
                            </div>
                            <span className="text-[9px] text-red-400 font-mono shrink-0">High Alert</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* CANDIDATE REPORT ACCORDING TO MOCK IMAGE VISUAL SCHEME */}
            {selectedInterview.evaluation ? (
              <div className="flex flex-col gap-8">
                {/* Visual Header */}
                <header className="flex flex-col md:flex-row justify-between items-end gap-6 pt-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-blue-400 mb-2 font-mono text-[11px] uppercase tracking-wider">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Candidate Intelligence Report
                    </div>
                    <h1 className="font-sans font-extrabold text-3xl text-gray-100 tracking-tight">
                      {selectedInterview.candidateName}
                    </h1>
                    <p className="font-sans text-sm text-gray-400 mt-1">
                      {selectedJob ? selectedJob.title : "Corporate Candidate"} Application — ID: {selectedInterview.candidateId}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button className="bg-white/5 hover:bg-white/10 border border-white/10 p-2.5 px-4 rounded-xl transition-all flex items-center gap-2 text-xs font-mono">
                      <Download className="w-3.5 h-3.5" /> Export PDF
                    </button>
                    <button className="bg-blue-600 hover:bg-blue-500 text-white p-2.5 px-5 rounded-xl font-semibold transition-all shadow-lg shadow-blue-900/30 text-xs flex items-center gap-2">
                      <Share2 className="w-3.5 h-3.5" /> Share Report
                    </button>
                  </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                  {/* Overall Recommendation Panel */}
                  <section className="md:col-span-8 glass-panel p-8 rounded-2xl flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"></div>
                    
                    {/* Ring score */}
                    <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle className="text-white/5" cx="80" cy="80" fill="transparent" r="70" stroke="currentColor" strokeWidth="6"></circle>
                        <circle
                          className="text-blue-400 transition-all duration-1000"
                          cx="80"
                          cy="80"
                          fill="transparent"
                          r="70"
                          stroke="currentColor"
                          strokeDasharray="439.8"
                          strokeDashoffset={439.8 - (439.8 * selectedInterview.evaluation.confidenceScore) / 100}
                          strokeWidth="6"
                        ></circle>
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-sans font-extrabold text-3xl text-blue-400 leading-none">
                          {selectedInterview.evaluation.confidenceScore}<span className="text-sm font-light text-gray-300">%</span>
                        </span>
                        <span className="font-mono text-[9px] text-gray-400 mt-1 uppercase tracking-widest">Confidence</span>
                      </div>
                    </div>

                    {/* Recommendation metrics */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 bg-blue-500/10 p-1.5 px-3 rounded-full w-max border border-blue-500/15">
                        <span className="w-2 h-2 rounded-full bg-blue-400 pulse-glow"></span>
                        <span className="font-mono text-[10px] text-blue-300 uppercase tracking-widest font-semibold">
                          {selectedInterview.evaluation.overallRecommendation} Recommendation
                        </span>
                      </div>
                      <p className="font-sans text-sm text-gray-300 leading-relaxed max-w-lg">
                        {selectedInterview.candidateName} demonstrates exceptional domain accuracy, structured analytical reasoning patterns, and proactive critical scenario navigation.
                      </p>
                      
                      <div className="flex flex-wrap gap-2 mt-4">
                        {selectedInterview.evaluation.strengths.slice(0, 2).map((st, i) => (
                          <span key={i} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full font-mono text-[10px] text-gray-300 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span> {st.title}
                          </span>
                        ))}
                      </div>
                    </div>
                  </section>

                  {/* Competency score metrics (SVG representation) */}
                  <section className="md:col-span-4 glass-panel p-6 rounded-2xl flex flex-col justify-between">
                    <h3 className="font-mono text-[10px] text-gray-400 uppercase tracking-wider mb-2">Competency Matrix</h3>
                    
                    <div className="flex flex-col gap-3">
                      <div>
                        <div className="flex justify-between text-xs font-mono text-gray-300 mb-1">
                          <span>Communication</span>
                          <span>{selectedInterview.evaluation.scores.communication}%</span>
                        </div>
                        <div className="h-1 bg-white/5 rounded overflow-hidden">
                          <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${selectedInterview.evaluation.scores.communication}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-mono text-gray-300 mb-1">
                          <span>Technical Depth</span>
                          <span>{selectedInterview.evaluation.scores.technicalKnowledge}%</span>
                        </div>
                        <div className="h-1 bg-white/5 rounded overflow-hidden">
                          <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${selectedInterview.evaluation.scores.technicalKnowledge}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-mono text-gray-300 mb-1">
                          <span>Domain Competency</span>
                          <span>{selectedInterview.evaluation.scores.domainExpertise}%</span>
                        </div>
                        <div className="h-1 bg-white/5 rounded overflow-hidden">
                          <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${selectedInterview.evaluation.scores.domainExpertise}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-mono text-gray-300 mb-1">
                          <span>Integrity Evaluation</span>
                          <span>{selectedInterview.evaluation.scores.integrityScore}%</span>
                        </div>
                        <div className="h-1 bg-white/5 rounded overflow-hidden">
                          <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${selectedInterview.evaluation.scores.integrityScore}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Explainable AI Reasoning */}
                  <section className="md:col-span-12 glass-panel p-8 rounded-2xl flex flex-col gap-6">
                    <div className="flex items-center gap-2">
                      <Activity className="text-blue-400 w-5 h-5 animate-pulse" />
                      <h3 className="font-sans font-bold text-lg text-gray-200">Explainable AI Reasoning</h3>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <div className="lg:col-span-2 space-y-4">
                        <p className="font-sans text-sm text-gray-300 leading-relaxed">
                          {selectedInterview.evaluation.explainableReasoning}
                        </p>

                        {/* Interactive transcript clips from report (Elena visual matching) */}
                        {selectedInterview.evaluation.transcriptClips.map((clip, idx) => (
                          <div key={idx} className="bg-black/40 p-4 rounded-xl border border-white/5">
                            <p className="font-mono text-[10px] text-blue-400 tracking-wider mb-2 flex items-center gap-1.5 uppercase font-medium">
                              <Volume2 className="w-3.5 h-3.5" /> Interview Transcript Clip – {clip.contextLabel}
                            </p>
                            <blockquote className="font-sans italic text-sm text-gray-200 border-l border-blue-500 pl-4 py-1 leading-relaxed">
                              "{clip.quote}"
                            </blockquote>
                            <button className="mt-3 text-blue-400 font-mono text-[10px] font-semibold flex items-center gap-1 hover:underline">
                              <Play className="w-3 h-3 fill-blue-400" /> Jump to {clip.timestampOffset} in replay
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Integrity score scanning details matching layout */}
                      <div className="bg-[#121212] p-6 rounded-xl border border-white/5 flex flex-col justify-between">
                        <div>
                          <h4 className="font-mono text-[10px] text-gray-400 mb-4 uppercase tracking-wider">Integrity Scan</h4>
                          <div className="space-y-3 font-sans text-xs">
                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                              <span className="text-gray-400">Eye Gaze Tracker</span>
                              <span className="text-blue-400 font-mono">Optimal</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                              <span className="text-gray-400">Speech Modulation</span>
                              <span className="text-blue-400 font-mono">Consistent</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-400">Context Switching</span>
                              <span className="text-blue-400 font-mono">Normal</span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 mt-4 border-t border-white/5 flex items-center gap-2 text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" />
                          <span className="font-mono text-[10px] font-bold">
                            {selectedInterview.integrityLogs.length > 1 ? "Malpractice Warning Logged" : "No Critical Malpractice"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Strengths and Improvements layout (Elena visual matching) */}
                  <section className="md:col-span-6 glass-panel p-8 rounded-2xl border-l-[3px] border-l-blue-500/25">
                    <h3 className="font-sans font-bold text-base text-gray-200 mb-6 flex items-center gap-2">
                      <Zap className="w-5 h-5 text-blue-400" fill="rgba(59, 130, 246, 0.2)" /> Core Strengths
                    </h3>
                    <ul className="space-y-4">
                      {selectedInterview.evaluation.strengths.map((str, idx) => (
                        <li key={idx} className="flex gap-3">
                          <PlusCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-sans text-sm font-bold text-gray-100">{str.title}</p>
                            <p className="font-sans text-xs text-gray-400 mt-0.5">{str.description}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="md:col-span-6 glass-panel p-8 rounded-2xl border-l-[3px] border-l-yellow-600/25">
                    <h3 className="font-sans font-bold text-base text-gray-200 mb-6 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-yellow-500" /> Improvement Areas
                    </h3>
                    <ul className="space-y-4">
                      {selectedInterview.evaluation.weaknesses.map((wk, idx) => (
                        <li key={idx} className="flex gap-3">
                          <AlertTriangle className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-sans text-sm font-bold text-gray-100">{wk.title}</p>
                            <p className="font-sans text-xs text-gray-400 mt-0.5">{wk.description}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>

                  {/* Curated highlights carousel with duration labels */}
                  <section className="md:col-span-12">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="font-sans font-bold text-base text-gray-200">AI-Curated Highlights</h3>
                      <div className="flex gap-1">
                        <button className="w-8 h-8 rounded-full bg-[#121212] flex items-center justify-center border border-white/5 text-gray-400 hover:text-white transition-all">
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button className="w-8 h-8 rounded-full bg-[#121212] flex items-center justify-center border border-white/5 text-gray-400 hover:text-white transition-all">
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {selectedInterview.evaluation.videoHighlights.map((vh, idx) => (
                        <div key={idx} className="glass-panel p-4 rounded-xl group cursor-pointer overflow-hidden relative">
                          <div className="relative aspect-video bg-black rounded-lg mb-3 overflow-hidden border border-white/5">
                            {vh.videoStillUrl ? (
                              <img
                                src={vh.videoStillUrl}
                                alt={vh.title}
                                className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-all duration-700"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-600 font-mono text-[10px]">Preview Unavailable</div>
                            )}
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-all">
                              <Play className="w-10 h-10 text-blue-400 fill-blue-400/20" />
                            </div>
                            <div className="absolute bottom-2.5 right-2.5 bg-black/80 px-2 py-0.5 rounded font-mono text-[9px] text-gray-200">
                              {vh.durationLabel}
                            </div>
                          </div>
                          <h4 className="font-sans font-bold text-xs text-gray-100 group-hover:text-blue-300 transition-colors">
                            {vh.title}
                          </h4>
                          <p className="font-sans text-[11px] text-gray-400 mt-1 leading-normal truncate">
                            {vh.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                {/* Recruiter Evaluation actions & overall decision overwrite patterns */}
                <section className="py-10 flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-[10px] text-gray-400 uppercase tracking-widest mb-4">Recruiter Decision Overwrite</span>
                  
                  <div className="bg-blue-950/10 border border-blue-500/20 p-8 rounded-2xl glowing-border-blue max-w-2xl w-full">
                    <h2 className="font-sans font-bold text-lg text-blue-300 mb-2">
                      {selectedInterview.evaluation.decisionStatus === "scheduled_panel"
                        ? "Scheduled for Board final loop"
                        : selectedInterview.evaluation.decisionStatus === "moved_to_pipeline"
                        ? "Moved to general talent pipeline"
                        : "Advance to On-Site Panel"}
                    </h2>
                    <p className="font-sans text-xs text-gray-400 mb-6 leading-relaxed">
                      This candidate matches {selectedInterview.evaluation.confidenceScore}% of expectations for the specialty role. Recommend scheduling a multi-interviewer on-site loop immediately.
                    </p>

                    <div className="flex flex-col gap-4">
                      <textarea
                        value={evalNotes}
                        onChange={(m) => setEvalNotes(m.target.value)}
                        placeholder="Add recruitment decision overrides notes (e.g., 'Candidate struggled slightly with system partitions, but demonstrated exceptional consistent hashing familiarity')..."
                        className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-xs text-gray-200 focus:outline-none focus:border-blue-500 h-16 resize-none"
                      />
                      
                      <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <button
                          onClick={() => handleDecisionUpdate("scheduled_panel")}
                          className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-8 py-3 rounded-xl transition-all"
                        >
                          Schedule Final loop
                        </button>
                        <button
                          onClick={() => handleDecisionUpdate("moved_to_pipeline")}
                          className="bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 text-xs font-semibold px-8 py-3 rounded-xl transition-all"
                        >
                          Move to Pipeline
                        </button>
                      </div>

                      {isNotesSaved && (
                        <p className="text-[11px] text-emerald-400 font-mono mt-1 flex items-center justify-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Decision saved on server.
                        </p>
                      )}
                    </div>
                  </div>
                </section>
              </div>
            ) : (
              <div className="glass-panel p-10 rounded-xl text-center flex flex-col items-center justify-center gap-4 py-16">
                <Cpu className="w-12 h-12 text-blue-400 animate-pulse mb-3" />
                <h3 className="font-sans font-bold text-lg text-gray-200">Active Technical Assessment ongoing</h3>
                <p className="font-sans text-xs text-gray-400 max-w-md leading-relaxed">
                  The candidate is currently solving active scenarios inside their assessment room. Join silently above, or compile a full real-time AI report from the logs.
                </p>

                <div className="flex gap-4 mt-2">
                  <button
                    onClick={() => onNavigateCandidatePortal(selectedInterview.id)}
                    className="p-3 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition-all"
                  >
                    Load Interactive Candidate Room
                  </button>
                  <button
                    onClick={triggerAIEvaluationForce}
                    className="p-3 px-6 bg-[#121212] hover:bg-gray-800 text-gray-300 border border-white/10 rounded-lg text-xs font-semibold transition-all"
                  >
                    Compile Real-time AI Report
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="glass-panel p-16 rounded-xl text-center py-24">
            <UserCheck className="w-16 h-16 text-blue-500/40 mx-auto mb-4 animate-pulse" />
            <h3 className="font-sans font-bold text-lg text-gray-200">Select Active Pipeline Candidate</h3>
            <p className="font-sans text-xs text-gray-400 mt-2 max-w-sm mx-auto">
              Please choose a scheduled candidate in the left panel to display full reports, active observation feeds, and interaction history.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
