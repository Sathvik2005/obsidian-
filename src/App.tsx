import { useState } from "react";
import {
  Brain,
  Layers,
  Cpu,
  Calendar,
  Settings,
  HelpCircle,
  Database,
  Lock,
  Activity,
  Globe,
  Bell,
  Sparkles
} from "lucide-react";
import RecruiterDashboard from "./components/RecruiterDashboard";
import CandidatePortal from "./components/CandidatePortal";
import JobSetup from "./components/JobSetup";

export default function App() {
  const [currentView, setCurrentView] = useState<"dashboard" | "setup" | "candidate">("dashboard");
  const [activeInterviewId, setActiveInterviewId] = useState<string | null>(null);

  const navigateToCandidatePortal = (id: string) => {
    setActiveInterviewId(id);
    setCurrentView("candidate");
  };

  const handleSessionLaunched = (id: string) => {
    setActiveInterviewId(id);
    setCurrentView("candidate");
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-gray-200 font-sans flex flex-col">
      
      {/* SYSTEM HEADER BAR (Aethera Cinematic Operating System) */}
      <header className="border-b border-white/5 bg-black/60 backdrop-blur-xl sticky top-0 z-40 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-600/10 border border-blue-500/25 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/5">
            <Brain className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-sans font-black text-lg tracking-tight bg-gradient-to-r from-blue-300 via-cyan-400 to-indigo-300 bg-clip-text text-transparent">
                Aethera
              </span>
              <span className="font-mono text-[9px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded uppercase tracking-wider font-semibold border border-blue-500/15">
                V2.6 Enterprise
              </span>
            </div>
            <p className="font-mono text-[9px] text-gray-500 tracking-wide mt-0.5">
              AI Interview Intelligence Platforms
            </p>
          </div>
        </div>

        {/* Global Nav tabs */}
        <nav className="hidden md:flex items-center gap-1.5 bg-white/5 border border-white/10 p-1 rounded-xl">
          <button
            onClick={() => setCurrentView("dashboard")}
            className={`p-2 px-4 rounded-lg text-xs font-semibold tracking-wide transition-all ${
              currentView === "dashboard"
                ? "bg-blue-600 text-white shadow-md shadow-blue-900/20"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Dashboard
          </button>
          
          <button
            onClick={() => setCurrentView("setup")}
            className={`p-2 px-4 rounded-lg text-xs font-semibold tracking-wide transition-all ${
              currentView === "setup"
                ? "bg-blue-600 text-white shadow-md shadow-blue-900/20"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Schedule Assessment
          </button>

          {activeInterviewId && (
            <button
              onClick={() => setCurrentView("candidate")}
              className={`p-2 px-4 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                currentView === "candidate"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-900/20"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Candidate Assessment View
            </button>
          )}
        </nav>

        {/* Audit telemetry info blocks */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-2 text-right">
            <span className="font-mono text-[9px] text-emerald-400 font-bold uppercase tracking-widest bg-emerald-500/10 p-1 px-2.5 rounded-full border border-emerald-500/15">
              ● Server online
            </span>
            <p className="font-mono text-[9px] text-gray-500">Node ID: aethera-ch-3</p>
          </div>

          <div className="w-px h-8 bg-white/10" />

          {/* User recruiter avatar placeholder card */}
          <div className="flex items-center gap-2">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAQxh0pWyKBRiYrfAZXb8FmlVCQOwDxscaFh21Io8I-gPaMhOtW9y1oHllREoUb6pq_Qcv45WYrWF4A25jw0hnoPlSHSTqanWiJyKgIZW-v3yJc6n6rRt-A28afS2ZoZ58JEwWreGh5RXhrRUSFZX1Yyh0Ma6JhEbITnR_VSJ2qLvRUckRq6WIarY3XztEDntxASenYvGe5MyRpzs4CbNWRWeN0kKKX0vcuAaQF2a_4l4krJbh9OfBJipDaYb-aC8iF8mdDA-bB77rM"
              className="w-8 h-8 rounded-full border border-white/10 object-cover"
              alt="Hiring manager"
            />
          </div>
        </div>
      </header>

      {/* COMPLIANCE FOOTER META BARS */}
      <main className="flex-grow p-4 md:p-8 max-w-7xl mx-auto w-full">
        {currentView === "dashboard" && (
          <RecruiterDashboard
            onScheduleNewClick={() => setCurrentView("setup")}
            activeInterviewId={activeInterviewId}
            onSelectInterview={(id) => setActiveInterviewId(id)}
            onNavigateCandidatePortal={navigateToCandidatePortal}
          />
        )}

        {currentView === "setup" && (
          <JobSetup
            onBack={() => setCurrentView("dashboard")}
            onSessionLaunched={handleSessionLaunched}
          />
        )}

        {currentView === "candidate" && activeInterviewId && (
          <CandidatePortal
            interviewId={activeInterviewId}
            onExit={() => {
              setCurrentView("dashboard");
            }}
          />
        )}
      </main>

      {/* COMPLIANCE CERTIFICATION MARKS BAR (SOC-2 & GDPR STRICT COMMITMENT) */}
      <footer className="border-t border-white/5 bg-black/40 p-4 px-6 mt-12 text-center text-xs text-gray-500 font-mono flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>Aethera Systems, Inc. © 2026. All rights and legal patents reserved.</span>
        <div className="flex flex-wrap justify-center gap-4 text-[10px] uppercase tracking-wider">
          <span className="flex items-center gap-1 text-emerald-400">
            <Lock className="w-3.5 h-3.5" /> SOC-2 Certified
          </span>
          <span className="flex items-center gap-1 text-emerald-400">
            <Globe className="w-3.5 h-3.5" /> GDPR Compliant
          </span>
          <span className="flex items-center gap-1 text-blue-400">
            <Activity className="w-3.5 h-3.5" /> ISO 27001 Audited
          </span>
        </div>
      </footer>
    </div>
  );
}
