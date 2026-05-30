import { useState, useEffect, useRef } from "react";
import {
  Volume2,
  Cpu,
  Brain,
  ShieldCheck,
  Video,
  Mic,
  AlertTriangle,
  Play,
  Send,
  ChevronsRight,
  Sparkles,
  RefreshCw,
  BadgeAlert
} from "lucide-react";
import { InterviewSession, JobOpening, DialogueMessage } from "../types";

interface CandidatePortalProps {
  interviewId: string;
  onExit: () => void;
}

export default function CandidatePortal({ interviewId, onExit }: CandidatePortalProps) {
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [job, setJob] = useState<JobOpening | null>(null);
  const [inputText, setInputText] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [isVerifyingState, setIsVerifyingState] = useState<boolean>(false);
  const [speakResponses, setSpeakResponses] = useState<boolean>(true);
  const [tabSwitchesDetected, setTabSwitchesDetected] = useState<number>(0);
  const [latestAIReasoning, setLatestAIReasoning] = useState<string>("");
  const [activeSpeechWave, setActiveSpeechWave] = useState<boolean>(false);

  // Load active interview
  const loadSession = async () => {
    try {
      const res = await fetch(`/api/interviews/${interviewId}`);
      if (!res.ok) throw new Error();
      const data: InterviewSession = await res.json();
      setSession(data);

      const jobRes = await fetch("/api/jobs");
      const jobs: JobOpening[] = await jobRes.json();
      const bJob = jobs.find(j => j.id === data.jobId);
      if (bJob) setJob(bJob);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadSession();
  }, [interviewId]);

  // Tab switch antimalpractice tracking (using native browser visibility state!)
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.hidden && session && session.status === "ongoing") {
        setTabSwitchesDetected(prev => prev + 1);
        try {
          await fetch(`/api/interviews/${session.id}/add-log`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: "tab_switch",
              severity: "high",
              message: "Candidate focused out of browser window or switched active workspace tab!"
            })
          });
          loadSession();
        } catch (e) {
          console.error(e);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [session]);

  const triggerVerificationAuto = async () => {
    if (!session) return;
    setIsVerifyingState(true);
    
    // Simulate biometric analysis steps
    setTimeout(async () => {
      try {
        const res = await fetch(`/api/interviews/${session.id}/verification`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            faceVerified: true,
            voiceVerified: true,
            environmentOk: true
          })
        });
        const updated = await res.json();
        setSession(updated);
      } catch (err) {
        console.error(err);
      } finally {
        setIsVerifyingState(false);
      }
    }, 2800);
  };

  // Text to speech simulation for immersion
  const playSyntheticTTS = (text: string) => {
    if (!speakResponses) return;
    window.speechSynthesis?.cancel();
    setActiveSpeechWave(true);
    
    const utterance = new SpeechSynthesisUtterance(text);
    // Find clean voice
    const voices = window.speechSynthesis?.getVoices() || [];
    const engVoice = voices.find(v => v.lang.startsWith("en-") && v.name.includes("Google")) || voices[0];
    if (engVoice) utterance.voice = engVoice;
    utterance.rate = 1.05;
    utterance.onend = () => setActiveSpeechWave(false);
    utterance.onerror = () => setActiveSpeechWave(false);
    
    window.speechSynthesis?.speak(utterance);
  };

  // Speak AI starter greeting when ongoing activates
  useEffect(() => {
    if (session && session.status === "ongoing" && session.messages.length > 0) {
      const lastMsg = session.messages[session.messages.length - 1];
      if (lastMsg.sender === "ai") {
        playSyntheticTTS(lastMsg.text);
      }
    }
  }, [session?.status]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || !session) return;
    setIsSending(true);
    const candidateArg = inputText;
    setInputText("");

    try {
      const res = await fetch(`/api/interviews/${session.id}/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sender: "candidate", text: candidateArg })
      });
      if (!res.ok) throw new Error("Dialogue turn creation failed");
      const data = await res.json();
      setSession(data.session);
      setLatestAIReasoning(data.aiReasoning);

      // Speak next question
      const messages = data.session.messages;
      const lastMsg: DialogueMessage = messages[messages.length - 1];
      if (lastMsg && lastMsg.sender === "ai") {
        playSyntheticTTS(lastMsg.text);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSending(false);
    }
  };

  const triggerEvaluationAndExit = async () => {
    if (!session) return;
    try {
      const res = await fetch(`/api/interviews/${session.id}/evaluate`, {
        method: "POST"
      });
      if (res.ok) {
        alert("Assessment session finalized! Returning to secure command dashboard.");
        onExit();
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (!session) return <div className="text-center py-24 text-gray-500 font-mono text-xs">Loading Candidate Assessment Node...</div>;

  const isVerified = session.status === "ongoing" || session.status === "evaluated";

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto">
      
      {/* HEADER BAR */}
      <div className="flex justify-between items-center bg-[#111] p-4 px-6 rounded-xl border border-white/5 shadow-md">
        <div className="flex items-center gap-3">
          <Brain className="w-5 h-5 text-blue-400" />
          <div>
            <h2 className="font-sans font-bold text-sm text-gray-100 uppercase tracking-wider">Aethera Assessment Platform</h2>
            <p className="font-sans text-[11px] text-gray-400">Secure Candidate Session: {session.candidateId}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="font-mono text-[11px] bg-emerald-950/20 text-emerald-400 p-1.5 px-3 rounded-full border border-emerald-500/25 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" /> GDPR & SOC-2 Compliant Security
          </div>
          <button
            onClick={onExit}
            className="p-1.5 px-3 bg-white/5 hover:bg-white/10 text-xs font-mono rounded text-gray-300 transition-all"
          >
            Exit Terminal
          </button>
        </div>
      </div>

      {/* WARNING NOTIFICATION OVERLAY */}
      {tabSwitchesDetected > 0 && (
        <div className="bg-red-950/30 border border-red-500/30 p-4 rounded-xl flex items-center justify-between glowing-border-red">
          <div className="flex items-center gap-3 text-red-400">
            <BadgeAlert className="w-5 h-5 shrink-0 animate-bounce" />
            <div>
              <p className="font-sans font-bold text-xs">Security Compliance Triggered</p>
              <p className="font-sans text-[11px] text-red-200 mt-0.5 mt-0.5">
                We detected {tabSwitchesDetected} browser tab switch events. These have been indexed onto the Recruiter's Integrity Report. Please keep focus on this screen.
              </p>
            </div>
          </div>
          <span className="font-mono text-[9px] text-red-400 uppercase tracking-widest bg-red-500/10 p-1 px-2 rounded">
            Monitoring Active
          </span>
        </div>
      )}

      {/* MAIN SCREEN BLOCK */}
      {!isVerified ? (
        
        /* FIRST PHASE: SELF-SERVE VERIFICATION PORTAL */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4">
          <div className="lg:col-span-7 glass-panel p-8 rounded-2xl flex flex-col gap-6 relative">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-blue-500/30 to-transparent"></div>
            
            <h3 className="font-sans font-extrabold text-2xl text-gray-100 tracking-tight">
              Aethera Biometric Audit Scanner
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              To proceed with your "{job?.title || 'System Architect'}" interview assessment, please activate and align your camera feed with the secure environment overlay guidelines.
            </p>

            {/* Video feed simulator */}
            <div className="relative aspect-video bg-black/90 border border-white/10 rounded-2xl overflow-hidden flex flex-col items-center justify-center">
              
              {/* Scanline and box grids */}
              <div className="absolute inset-4 border border-dashed border-blue-500/30 rounded-xl pointer-events-none flex items-center justify-center">
                <div className="w-52 h-52 rounded-full border border-blue-400/45 border-dashed relative">
                  <div className="absolute inset-0 border border-blue-300/40 rounded-full animate-ping opacity-25"></div>
                </div>
              </div>
              
              {isVerifyingState ? (
                <div className="text-center z-10 flex flex-col items-center gap-3">
                  <RefreshCw className="w-10 h-10 text-blue-400 animate-spin" />
                  <p className="font-mono text-xs text-blue-300 tracking-wider">Verifying face alignment and environment voice metrics...</p>
                </div>
              ) : (
                <div className="text-center z-10 flex flex-col items-center gap-2">
                  <Video className="w-10 h-10 text-blue-500" />
                  <p className="font-mono text-xs text-gray-300">Biometric Camera Stream Standby</p>
                  <p className="text-[10px] text-gray-500 font-mono">Click "Run Identity Audit" below to test system feeds</p>
                </div>
              )}

              {/* Status indicators */}
              <div className="absolute bottom-4 left-4 bg-black/75 p-3 rounded-lg border border-white/5 font-mono text-[10px] flex flex-col gap-1">
                <span className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${session.verificationStatus.faceVerified ? "bg-green-500" : "bg-gray-600 animate-pulse"}`}></span>
                  Face Alignment Index: {session.verificationStatus.faceVerified ? "100%" : "Standby"}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${session.verificationStatus.voiceVerified ? "bg-green-500" : "bg-gray-600 animate-pulse"}`}></span>
                  Voice Calibration: {session.verificationStatus.voiceVerified ? "Optimal" : "Standby"}
                </span>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={triggerVerificationAuto}
                disabled={isVerifyingState}
                className="flex-1 p-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold font-mono tracking-wide transition-all shadow-lg flex items-center justify-center gap-2"
              >
                {isVerifyingState ? "Analyzing Biometrics..." : "Run Identity Audit"}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
              <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/5">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-gray-200">Regulatory & SOC-2 Compliance</h4>
              </div>
              <p className="text-[11px] text-gray-400 leading-normal">
                Aethera employs compliant auditing mechanisms for financial/mortgage and enterprise technology roles:
              </p>
              <ul className="space-y-3 font-sans text-xs text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="p-0.5 bg-emerald-500/10 text-emerald-400 rounded mt-0.5">✓</span>
                  <div>
                    <strong className="block text-gray-200">Data Minimization</strong>
                    Local processing preserves raw audio streams. Only aggregate evaluations are stored.
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="p-0.5 bg-emerald-500/10 text-emerald-400 rounded mt-0.5">✓</span>
                  <div>
                    <strong className="block text-gray-200">Explainable AI Recourse</strong>
                    Candidates can request complete recruiter audits of automated intelligence reports.
                  </div>
                </li>
              </ul>
            </div>

            <div className="bg-yellow-950/10 border border-yellow-500/20 p-6 rounded-2xl">
              <div className="flex gap-2.5 items-start text-yellow-400 mb-2">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h4 className="font-sans font-bold text-sm">Security & Behavior Monitoring</h4>
              </div>
              <p className="text-[11px] text-yellow-200/80 leading-normal">
                By entering the interview room, you acknowledge that actions (such as leaving browser window bounds or using external mobile devices) will be automatically flagged for the hiring panel.
              </p>
            </div>
          </div>
        </div>
      ) : (
        
        /* SECOND PHASE: FULL AI VOICE / VIDEO INTERVIEW COMPONENT */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* WEBCAM SIMULATOR AND AI AVATAR INTERFACE */}
          <section className="lg:col-span-4 flex flex-col gap-6">
            
            {/* 1. Candidate Video Feed */}
            <div className="glass-panel p-4 rounded-2xl flex flex-col gap-3 relative">
              <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-red-600/20 px-2 py-0.5 rounded border border-red-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                <span className="font-mono text-[9px] text-red-400 tracking-wider uppercase font-semibold">Live Feed</span>
              </div>

              <h4 className="font-sans font-semibold text-xs text-gray-300">Your Secure Assessment Camera</h4>
              
              <div className="relative aspect-video bg-black rounded-lg border border-white/5 overflow-hidden flex items-center justify-center">
                <Video className="w-8 h-8 text-blue-500/30 absolute opacity-50" />
                <div className="absolute bottom-2 left-2 bg-black/60 p-1.5 rounded border border-white/5 font-mono text-[9px] text-gray-300">
                  {session.candidateName} (Qualified Assess)
                </div>
              </div>

              <div className="flex gap-4 text-xs font-mono text-gray-400 mt-1">
                <div className="flex items-center gap-1">
                  <Mic className="w-3.5 h-3.5 text-blue-400" /> Mic calibrated
                </div>
                <div className="flex items-center gap-1">
                  <Video className="w-3.5 h-3.5 text-blue-400" /> Web resolution ok
                </div>
              </div>
            </div>

            {/* 2. Interactive AI Avatar Pulse Wave */}
            <div className="glass-panel p-6 rounded-2xl bg-[#0e1013] flex flex-col justify-between border-l-[3px] border-l-blue-400 relative overflow-hidden h-72">
              <div className="absolute top-0 right-0 p-4 font-mono text-[9px] text-gray-500">AI AGENT MODULE</div>

              <div>
                <span className="font-mono text-[9px] text-blue-400 font-bold uppercase tracking-widest">{job?.persona || "SYSTEM AGENT"}</span>
                <h3 className="font-sans font-bold text-lg text-gray-100 mt-1">{job?.title || "Interviewer Expert"}</h3>
                <p className="text-[11px] text-gray-400 mt-1">Listening and analyzing verbal responses dynamically.</p>
              </div>

              {/* Pulsating Speech wave simulator */}
              <div className="my-4 h-16 flex items-center justify-center gap-1">
                {[...Array(12)].map((_, idx) => (
                  <span
                    key={idx}
                    className={`w-1 rounded-full bg-blue-400/80 transition-all duration-300 ${
                      activeSpeechWave ? "animate-pulse" : ""
                    }`}
                    style={{
                      height: activeSpeechWave 
                        ? `${20 + Math.random() * 80}%` 
                        : `${15 + (idx % 3) * 15}%`,
                      animationDelay: activeSpeechWave ? `${idx * 100}ms` : "0ms"
                    }}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-white/5 pt-3">
                <button
                  onClick={() => setSpeakResponses(!speakResponses)}
                  className={`p-1.5 px-3 rounded text-[10px] font-mono transition-all border ${
                    speakResponses ? "bg-blue-950/20 text-blue-300 border-blue-500/30" : "bg-gray-800 text-gray-500 border-white/5"
                  }`}
                >
                  {speakResponses ? "🔈 Audio Playback Active" : "🔇 Audio Paused"}
                </button>
              </div>
            </div>

          </section>

          {/* CHAT AREA AND TEXT INPUT DIALOGUE */}
          <section className="lg:col-span-8 glass-panel p-6 rounded-2xl flex flex-col justify-between min-h-[500px]">
            
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span className="font-sans font-extrabold text-xs text-gray-200 uppercase tracking-widest">Dialogue Room</span>
                </div>
                <div className="font-mono text-[9px] text-gray-500">REALTIME ADAPTIVITY</div>
              </div>

              {/* Messaging logs chain */}
              <div className="flex flex-col gap-4 max-h-[360px] overflow-y-auto pr-2 scrollbar-thin">
                {session.messages.map((m, idx) => {
                  const isAI = m.sender === "ai";
                  return (
                    <div
                      key={m.id || idx}
                      className={`flex flex-col max-w-[85%] ${isAI ? "self-start" : "self-end items-end"}`}
                    >
                      <span className="font-mono text-[9px] text-gray-500 mb-1">
                        {isAI ? (job?.persona || "AI Assessor") : "You"}
                      </span>
                      <div
                        className={`p-3.5 rounded-2xl text-xs leading-relaxed font-sans ${
                          isAI
                            ? "bg-blue-950/25 border border-blue-500/10 text-blue-100 rounded-tl-none"
                            : "bg-white/5 border border-white/10 text-gray-200 rounded-tr-none"
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  );
                })}

                {isSending && (
                  <div className="flex flex-col max-w-[85%] self-start">
                    <span className="font-mono text-[9px] text-gray-500 mb-1">AI Evaluator</span>
                    <div className="p-3.5 rounded-2xl text-xs bg-blue-950/15 border border-blue-500/5 text-blue-300 rounded-tl-none flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Dynamic adaptive follow-up synthesizing server-side...
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Input actions */}
            <div className="mt-6 pt-4 border-t border-white/5 space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type your structured professional solution answer here..."
                  className="flex-1 bg-black/60 border border-white/10 rounded-xl p-3.5 text-xs text-gray-200 focus:outline-none focus:border-blue-500"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSendMessage();
                  }}
                  disabled={isSending}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={isSending || !inputText.trim()}
                  className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white rounded-xl p-3.5 px-6 font-semibold transition-all flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Recruiter telemetry hidden analysis showing for demonstration */}
              {latestAIReasoning && (
                <div className="bg-[#121212] p-3 rounded-lg border border-white/5 font-mono text-[9px]">
                  <span className="text-cyan-400 font-bold uppercase block mb-1">AI Cognitive Reasoning Engine</span>
                  {latestAIReasoning}
                </div>
              )}

              <div className="flex justify-between items-center pt-2">
                <p className="font-mono text-[10px] text-gray-500">
                  Pressing "Finalize Assessment" compiles the AI Report immediately for recruiters.
                </p>
                <button
                  onClick={triggerEvaluationAndExit}
                  className="p-2.5 px-5 bg-emerald-600 hover:bg-emerald-500 font-mono text-xs font-bold text-white rounded-xl transition-all shadow-md"
                >
                  Finalize & Submit Reports
                </button>
              </div>
            </div>

          </section>

        </div>
      )}
    </div>
  );
}
