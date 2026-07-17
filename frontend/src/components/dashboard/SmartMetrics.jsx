import React, { useState, useEffect } from "react";
import axios from "axios";

export default function SmartMetrics({ refreshTrigger, token }) {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    const fetchMetrics = async () => {
      try {
        const response = await axios.get("http://localhost:8000/api/ai/dashboard-metrics");
        setMetrics(response.data);
      } catch (error) {
        console.error("Error fetching smart metrics:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, [refreshTrigger, token]);

  if (loading) {
    return (
      <div className="space-y-4 p-5 border border-slate-800 bg-slate-900/20 backdrop-blur-md rounded-2xl animate-pulse">
        <div className="flex items-center gap-3">
          <svg className="animate-spin h-4 w-4 text-indigo-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <div className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Synchronizing Neural Financial Data...</div>
        </div>
        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full w-2/3 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full">

      {/* FEATURE 4: CYBERPUNK GLOW AI ADVISOR INSIGHT CARD */}
      <div className="relative overflow-hidden rounded-2xl border border-purple-500/20 bg-gradient-to-br from-slate-900/60 to-purple-950/20 p-5 backdrop-blur-xl shadow-[0_0_30px_rgba(168,85,247,0.06)]">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-purple-500/10 blur-2xl"></div>
        <div className="flex items-start space-x-3.5">
          <div className="p-2 bg-purple-500/10 rounded-xl border border-purple-500/20">
            <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <div className="flex-1">
            <h4 className="text-[10px] font-extrabold tracking-widest text-purple-400 uppercase">
              AI Intelligent Advisor Insight
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-slate-200 font-medium italic">
              "{metrics?.ai_insight || "Tracking architecture stable. Engine standing by."}"
            </p>
          </div>
        </div>
      </div>

      {/* FEATURE 3: LIVE PROGRESS BARS WITH INTELLIGENT CAP STATUS */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/30 p-5 backdrop-blur-md">
        <h3 className="text-[10px] font-extrabold tracking-widest text-slate-400 mb-4 flex items-center gap-2 uppercase">
          <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.003 9.003 0 1020.945 13H11V3.055z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
          </svg>
          Category Budget Velocity
        </h3>

        <div className="space-y-3.5">
          {metrics?.budget_rings.map((item) => {
            const isOver = item.percentage >= 100;
            const isWarning = item.percentage >= 80 && item.percentage < 100;

            const colorClass = isOver
              ? "bg-gradient-to-r from-rose-500 to-pink-500 shadow-[0_0_10px_rgba(244,63,94,0.3)]"
              : isWarning
                ? "bg-gradient-to-r from-amber-500 to-orange-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]"
                : "bg-gradient-to-r from-emerald-500 to-teal-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]";

            const textClass = isOver ? "text-rose-400 font-black" : isWarning ? "text-amber-400 font-bold" : "text-emerald-400 font-semibold";
            const borderClass = isOver ? "border-rose-500/20 bg-rose-950/5" : isWarning ? "border-amber-500/20 bg-amber-950/5" : "border-slate-800/40 bg-slate-950/20";

            return (
              <div key={item.category} className={`p-3.5 rounded-xl border ${borderClass} space-y-2 transition-all duration-300 hover:scale-[1.01]`}>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-350">{item.category}</span>
                  <span className={`text-xs ${textClass}`}>
                    {item.percentage}%
                  </span>
                </div>

                {/* Cyberpunk Loading Bar */}
                <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-900/80">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${colorClass}`}
                    style={{ width: `${Math.min(item.percentage, 100)}%` }}
                  ></div>
                </div>

                <div className="flex justify-between items-center text-[9px] font-semibold tracking-wider text-slate-500 uppercase">
                  <span>Spent: ₹{item.spent}</span>
                  <span>Limit: ₹{item.limit}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}