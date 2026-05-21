import React, { useState, useEffect } from "react";
import axios from "axios";

export default function SmartMetrics({ refreshTrigger }) {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
  }, [refreshTrigger]);

  if (loading) {
    return (
      <div className="space-y-4 p-4 border border-slate-900 bg-slate-950/50 rounded-2xl">
        <div className="text-xs text-slate-500 animate-pulse">🔮 Querying neural financial clusters...</div>
        <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
          <div className="h-full w-1/3 bg-indigo-500 animate-infinite-scroll rounded-full"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full">
      
      {/* FEATURE 4: CYBERPUNK GLOW AI ADVISOR INSIGHT CARD */}
      <div className="relative overflow-hidden rounded-2xl border border-purple-500/30 bg-slate-900/60 p-5 backdrop-blur-xl shadow-[0_0_20px_rgba(147,51,234,0.12)]">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 h-16 w-16 rounded-full bg-purple-500/10 blur-xl"></div>
        <div className="flex items-start space-x-3">
          <div className="text-xl animate-pulse">🔮</div>
          <div>
            <h4 className="text-xs font-bold tracking-wider text-purple-400 uppercase">
              AI Financial Advisor Insight
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-slate-200 font-medium">
              {metrics?.ai_insight || "Tracking architecture stable. Engine standing by."}
            </p>
          </div>
        </div>
      </div>

      {/* FEATURE 3: LIVE PROGRESS BARS WITH INTELLIGENT CAP STATUS */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-md">
        <h3 className="text-sm font-semibold tracking-wider text-slate-400 mb-4 flex items-center gap-2">
           Category Budget Velocity
        </h3>
        
        <div className="space-y-4">
          {metrics?.budget_rings.map((item) => {
            const isOver = item.percentage >= 100;
            const isWarning = item.percentage >= 80 && item.percentage < 100;
            
            const colorClass = isOver 
              ? "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.4)]" 
              : isWarning 
              ? "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.4)]" 
              : "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]";

            const textClass = isOver ? "text-rose-400" : isWarning ? "text-amber-400" : "text-emerald-400";

            return (
              <div key={item.category} className="p-4 rounded-xl border border-slate-800/50 bg-slate-950/40 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-slate-300">{item.category}</span>
                  <span className={`text-xs font-bold ${textClass}`}>
                    {item.percentage}%
                  </span>
                </div>

                {/* Cyberpunk Loading Bar */}
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800/60">
                  <div 
                    className={`h-full rounded-full transition-all duration-700 ease-out ${colorClass}`}
                    style={{ width: `${Math.min(item.percentage, 100)}%` }}
                  ></div>
                </div>

                <div className="flex justify-between items-center text-[10px] font-medium tracking-wide text-slate-500">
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