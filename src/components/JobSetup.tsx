import { useState, FormEvent } from "react";
import {
  FileText,
  User,
  Mail,
  Cpu,
  ArrowLeft,
  Calendar,
  Sparkles,
  ShieldCheck,
  Briefcase,
  HelpCircle
} from "lucide-react";
import { DomainType, PersonaSynthetics } from "../types";

interface JobSetupProps {
  onBack: () => void;
  onSessionLaunched: (id: string) => void;
}

export default function JobSetup({ onBack, onSessionLaunched }: JobSetupProps) {
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [resumeText, setResumeText] = useState("");
  
  const [jobTitle, setJobTitle] = useState("Technical Systems Architect");
  const [department, setDepartment] = useState("Platform Systems & Cloud Infrastructure");
  const [experienceLevel, setExperienceLevel] = useState("Senior (6-10 Years)");
  const [domain, setDomain] = useState<DomainType>(DomainType.TECHNICAL);
  const [persona, setPersona] = useState<PersonaSynthetics>(PersonaSynthetics.TECHNICAL_LEAD);
  const [rules, setRules] = useState("Evaluate high performance scaling, consensus algorithms, partition toleration, and communication.");
  
  const [isLoading, setIsLoading] = useState(false);

  const handleDomainChange = (selectedDomain: DomainType) => {
    setDomain(selectedDomain);
    if (selectedDomain === DomainType.TECHNICAL) {
      setPersona(PersonaSynthetics.TECHNICAL_LEAD);
      setJobTitle("Lead Systems Architect");
      setRules("Evaluate distributed database sharding, Raft consensus strategies, and system partition tolerance.");
    } else {
      setPersona(PersonaSynthetics.COMPLIANCE_SUPERVISOR);
      setJobTitle("Mortgage Compliance Officer");
      setRules("Evaluate TRID guidelines compliance, RESPA regulations, and anti-fraud loan quality control procedures.");
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!candidateName || !candidateEmail) {
      alert("Please provide the candidate's name and email.");
      return;
    }
    
    setIsLoading(true);
    try {
      // 1. Create Job Opening on Node Full-Stack server
      const jobPayload = {
        title: jobTitle,
        department,
        description: `Specialized role in ${domain} operations: ${rules}`,
        skills: domain === DomainType.TECHNICAL 
          ? ["Distributed systems", "Consistent hashing", "System Scalability"]
          : ["TRID", "RESPA", "Mortgage Underwriting Compliance"],
        experienceLevel,
        duration: 30,
        persona,
        domain,
        rules
      };

      const jRes = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(jobPayload)
      });
      const newJob = await jRes.json();

      // 2. Schedule assessment session
      const schedPayload = {
        jobId: newJob.id,
        candidateName,
        candidateEmail,
        resumeContent: resumeText || "Demonstrated industry expertise."
      };

      const sRes = await fetch("/api/interviews/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(schedPayload)
      });
      const session = await sRes.json();

      setIsLoading(false);
      alert(`Candidate interview node created successfully! Ready to verify candidate identity and launch live assessment.`);
      onSessionLaunched(session.id);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8 pb-12">
      
      {/* HEADER Nav */}
      <div className="flex justify-between items-center pb-4 border-b border-white/5">
        <button
          onClick={onBack}
          className="p-2 px-4 rounded-xl bg-[#121212] hover:bg-white/5 border border-white/5 text-gray-300 hover:text-white transition-all text-xs font-mono flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Go Back to Dashboard
        </button>
        <span className="font-mono text-[10px] text-gray-500 uppercase">Interactive Scheduler Workshop</span>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-1.5 text-blue-400 font-mono text-[10px] uppercase tracking-wider">
          <Calendar className="w-3.5 h-3.5" /> Direct Scheduling Hub
        </div>
        <h1 className="font-sans font-extrabold text-2xl text-gray-100 tracking-tight">
          Configure Orchestrator Parameters
        </h1>
        <p className="font-sans text-xs text-gray-400">
          Input your specific candidate criteria, resume profiles, and specialty domains. Aethera dynamically configures adaptive questions matching strict compliance guidelines.
        </p>
      </div>

      <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-12 gap-8 mt-4">
        
        {/* Domain selection and Specialty Parameters */}
        <div className="md:col-span-4 flex flex-col gap-6">
          <div className="glass-panel p-5 rounded-2xl flex flex-col gap-4">
            <h3 className="font-mono text-[10px] text-gray-400 uppercase tracking-wider border-b border-white/5 pb-2">
              Step 1: Specialty Domain
            </h3>

            {/* Specialty choices */}
            <div className="flex flex-col gap-3">
              <div
                onClick={() => handleDomainChange(DomainType.TECHNICAL)}
                className={`cursor-pointer p-4 rounded-xl border transition-all flex flex-col gap-1 ${
                  domain === DomainType.TECHNICAL
                    ? "bg-blue-950/20 border-blue-500/30 shadow"
                    : "bg-black/40 border-white/5"
                }`}
              >
                <span className="font-sans font-bold text-xs text-gray-200">Technical Computing</span>
                <span className="text-[10px] text-gray-400">Systems Designs, partitions, consensus algorithms.</span>
              </div>

              <div
                onClick={() => handleDomainChange(DomainType.MORTGAGE)}
                className={`cursor-pointer p-4 rounded-xl border transition-all flex flex-col gap-1 ${
                  domain === DomainType.MORTGAGE
                    ? "bg-blue-950/20 border-blue-500/30 shadow"
                    : "bg-black/40 border-white/5"
                }`}
              >
                <span className="font-sans font-bold text-xs text-gray-200">Mortgage & BFSI</span>
                <span className="text-[10px] text-gray-400">TRID, RESPA disclosures, loan quality guidelines.</span>
              </div>
            </div>
          </div>

          <div className="glass-panel p-5 rounded-2xl flex flex-col gap-4 bg-[#0e1013]">
            <h3 className="font-mono text-[10px] text-gray-400 uppercase tracking-wider">Active Persona</h3>
            
            <div className="flex flex-col gap-2">
              <label className="text-[10px] text-gray-400 uppercase tracking-wide">Assigned AI Interviewer</label>
              <select
                value={persona}
                onChange={(e) => setPersona(e.target.value as PersonaSynthetics)}
                className="w-full bg-black/60 border border-white/10 rounded p-2 text-xs text-gray-300 focus:outline-none"
              >
                {domain === DomainType.TECHNICAL ? (
                  <>
                    <option value={PersonaSynthetics.TECHNICAL_LEAD}>Technical Lead persona</option>
                    <option value={PersonaSynthetics.DEVOPS_ARCHITECT}>Infrastructure DevOps persona</option>
                    <option value={PersonaSynthetics.HR_SPECIALIST}>HR Behavioral Specialist</option>
                  </>
                ) : (
                  <>
                    <option value={PersonaSynthetics.COMPLIANCE_SUPERVISOR}>Compliance Auditor Supervisor</option>
                    <option value={PersonaSynthetics.MORTGAGE_MANAGER}>Corporate Mortgage Manager</option>
                    <option value={PersonaSynthetics.RISK_ANALYST}>Capital Markets Risk Analyst</option>
                  </>
                )}
              </select>
            </div>

            <p className="text-[10px] text-gray-500 leading-normal font-sans italic">
              AI Persona will employ domain-specific jargon, customized stress levels, and specialized compliance evaluation markers dynamically.
            </p>
          </div>
        </div>

        {/* Candidate Detail Fields */}
        <div className="md:col-span-8 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
            <h3 className="font-mono text-[10px] text-gray-400 uppercase tracking-wider border-b border-white/5 pb-2">
              Step 2: Candidate Specifications
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider flex items-center gap-1">
                  <User className="w-3 h-3 text-blue-400" /> Candidate Full Name
                </label>
                <input
                  type="text"
                  required
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="e.g. Elena Rostova"
                  className="bg-black/40 border border-white/10 rounded-lg p-2.5 text-xs text-gray-300 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider flex items-center gap-1">
                  <Mail className="w-3 h-3 text-blue-400" /> Professional Email
                </label>
                <input
                  type="email"
                  required
                  value={candidateEmail}
                  onChange={(e) => setCandidateEmail(e.target.value)}
                  placeholder="e.g. elena@company.com"
                  className="bg-black/40 border border-white/10 rounded-lg p-2.5 text-xs text-gray-300 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 mt-2">
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider flex items-center gap-1">
                <Briefcase className="w-3 h-3 text-blue-400" /> Custom Job Title (Specialty Node)
              </label>
              <input
                type="text"
                required
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Systems Architect or Underwriter Executive"
                className="bg-black/40 border border-white/10 rounded-lg p-2.5 text-xs text-gray-300 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex flex-col gap-1.5 mt-2">
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider flex items-center gap-1">
                <FileText className="w-3 h-3 text-blue-400" /> Resume / JD Context guidelines (Copy & Paste)
              </label>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Include CV summaries or custom recruitment criteria parameters here..."
                className="bg-black/40 border border-white/10 rounded-lg p-3 text-xs text-gray-300 focus:outline-none focus:border-blue-500 h-28 resize-none font-sans leading-relaxed"
              />
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4">
            <h3 className="font-mono text-[10px] text-gray-400 uppercase tracking-wider border-b border-white/5 pb-2">
              Step 3: Verification Check Criteria
            </h3>
            
            <p className="text-[11px] text-gray-400">
              Checkboxes represent secure identity check parameters preconfigured for this hiring panel:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3 bg-black/40 rounded-lg border border-white/5 flex items-start gap-2">
                <span className="p-0.5 bg-blue-500/10 text-blue-400 rounded text-xs">✓</span>
                <div>
                  <span className="block font-sans font-bold text-xs text-gray-300">Face scanner</span>
                  <p className="text-[9px] text-gray-500 leading-normal mt-0.5">Automated frame checks & gaze alignment.</p>
                </div>
              </div>

              <div className="p-3 bg-black/40 rounded-lg border border-white/5 flex items-start gap-2">
                <span className="p-0.5 bg-blue-500/10 text-blue-400 rounded text-xs">✓</span>
                <div>
                  <span className="block font-sans font-bold text-xs text-gray-300">Voice calibration</span>
                  <p className="text-[9px] text-gray-500 leading-normal mt-0.5">Biometric calibration filter for room echo.</p>
                </div>
              </div>

              <div className="p-3 bg-black/40 rounded-lg border border-white/5 flex items-start gap-2">
                <span className="p-0.5 bg-blue-500/10 text-blue-400 rounded text-xs">✓</span>
                <div>
                  <span className="block font-sans font-bold text-xs text-gray-300">Tab monitoring</span>
                  <p className="text-[9px] text-gray-500 leading-normal mt-0.5">Tab refocus, window blur track checks.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Create triggers */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full p-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold font-mono tracking-wide transition-all shadow-lg text-center"
          >
            {isLoading ? "Provisioning Aethera Environment Node..." : "Provision Environment & Launch"}
          </button>
        </div>

      </form>
    </div>
  );
}
