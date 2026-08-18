import { useState } from "react";

function App() {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [showReport, setShowReport] = useState(false);
  const [dark, setDark] = useState(true);

  const handleSubmit = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError("");
    setReport(null);
    setShowReport(false);

    try {
      const response = await fetch("http://localhost:8000/agent/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      if (!response.ok) throw new Error("Request failed");
      const data = await response.json();
      setReport(data);
      setTimeout(() => setShowReport(true), 50);
    } catch (err) {
      setError("Couldn't reach the backend. Make sure it's running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  const sampleTopics = [
    "Impact of AI on the job market",
    "Benefits of remote work",
    "Future of electric vehicles",
  ];

  const features = [
    { icon: "🧭", title: "Plans", desc: "Breaks your topic into focused sub-questions" },
    { icon: "🔎", title: "Searches", desc: "Pulls real-time results from the live web" },
    { icon: "📝", title: "Synthesizes", desc: "Writes a structured, cited report" },
  ];

  const bg = dark
    ? "bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white"
    : "bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900";
  const card = dark
    ? "bg-slate-800/50 border-slate-700"
    : "bg-white border-slate-200 shadow-sm";
  const inputBg = dark
    ? "bg-slate-800/70 border-slate-700 placeholder-slate-500 text-white"
    : "bg-white border-slate-300 placeholder-slate-400 text-slate-900";
  const muted = dark ? "text-slate-400" : "text-slate-500";
  const mutedLight = dark ? "text-slate-500" : "text-slate-400";

  return (
    <div className={`min-h-screen ${bg} flex flex-col items-center px-6 py-14 transition-colors duration-300`}>
      <div className="w-full max-w-2xl">

        {/* Top bar: badge + theme toggle */}
        <div className="flex justify-between items-center mb-6">
          <div className={`inline-flex items-center gap-2 ${dark ? "bg-slate-800/60 border-slate-700 text-slate-300" : "bg-slate-100 border-slate-200 text-slate-600"} border text-xs px-3 py-1.5 rounded-full`}>
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
            Built by Santhiya
          </div>
          <button
            onClick={() => setDark(!dark)}
            className={`text-xs px-3 py-1.5 rounded-full border transition ${dark ? "bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-800" : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200"}`}
          >
            {dark ? "☀ Light" : "🌙 Dark"}
          </button>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 shadow-lg" style={{ background: "linear-gradient(135deg, #0F6E56, #1D9E75)" }}>
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="7" />
    <path d="M12 8v4l3 2" />
  </svg>
</div>
          <h1 className={`text-3xl font-semibold mb-2 bg-gradient-to-r ${dark ? "from-white to-slate-400" : "from-slate-900 to-slate-500"} bg-clip-text text-transparent`}>
            AI Research Agent
          </h1>
          <p className={`${muted} text-sm max-w-md mx-auto`}>
            A multi-step autonomous agent that plans, searches the web, and
            writes structured research reports.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {features.map((f, i) => (
            <div key={i} className={`${card} border rounded-xl p-4 text-center transition`}>
              <div className="text-xl mb-1">{f.icon}</div>
              <p className="text-sm font-medium mb-1">{f.title}</p>
              <p className={`text-xs ${mutedLight}`}>{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Impact of AI on the job market"
            className={`flex-1 border rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition ${inputBg}`}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 transition rounded-xl px-6 py-3 font-medium text-white whitespace-nowrap"
          >
            {loading ? "Researching…" : "Research"}
          </button>
        </div>

        {!report && !loading && (
          <div className="flex flex-wrap gap-2 mb-6">
            {sampleTopics.map((t, i) => (
              <button
                key={i}
                onClick={() => setTopic(t)}
                className={`text-xs border px-3 py-1.5 rounded-full transition ${dark ? "bg-slate-800/50 hover:bg-slate-800 border-slate-700 text-slate-400" : "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-500"}`}
              >
                {t}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="bg-red-950/40 border border-red-800 rounded-xl p-4 mb-4 text-red-300 text-sm">
            {error}
          </div>
        )}

        {loading && (
          <div className={`${card} border rounded-xl p-6 ${muted} text-sm flex items-center gap-3`}>
            <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
            Planning sub-questions, searching the web, and writing your report…
          </div>
        )}

        {report && (
          <div
            className={`${card} border rounded-xl p-6 transition-all duration-500 ${
              showReport ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
            }`}
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 bg-green-400 rounded-full"></span>
              <p className={`text-xs uppercase tracking-wide ${mutedLight}`}>Report</p>
            </div>
            <div className={`whitespace-pre-wrap leading-relaxed text-[15px] ${dark ? "text-slate-100" : "text-slate-800"}`}>
              {report.report}
            </div>

            <p className={`text-xs uppercase tracking-wide ${mutedLight} mt-6 mb-2`}>
              Sub-questions researched
            </p>
            <div className="flex flex-wrap gap-2">
              {report.sub_questions.map((q, i) => (
                <span
                  key={i}
                  className="text-xs bg-blue-500/10 text-blue-300 border border-blue-500/20 px-3 py-1 rounded-full"
                >
                  {q}
                </span>
              ))}
            </div>

            <button
              onClick={() => {
                setReport(null);
                setTopic("");
                setShowReport(false);
              }}
              className={`mt-6 text-xs ${mutedLight} hover:${dark ? "text-slate-300" : "text-slate-600"} transition`}
            >
              ← Research another topic
            </button>
          </div>
        )}

        {/* Footer */}
        <div className={`text-center mt-14 pt-6 border-t ${dark ? "border-slate-800" : "border-slate-200"}`}>
          <p className={`${mutedLight} text-xs mb-1`}>
            Designed and built by <span className={`font-medium ${dark ? "text-slate-300" : "text-slate-700"}`}>Santhiya</span>
          </p>
          <p className={`${dark ? "text-slate-600" : "text-slate-400"} text-xs`}>
            React · FastAPI · Agent workflow (LangGraph-style) · Gemini · Tavily
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;