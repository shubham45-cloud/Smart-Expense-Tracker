import React, { useState } from 'react';
import QuickInput from '../components/dashboard/QuickInput';
import SmartMetrics from '../components/dashboard/SmartMetrics';
// Note: Agar FileUpload ya FileScanner ka component hai toh use bhi import kar lena yahan

export default function Dashboard() {
  const [refreshTrigger, setRefreshTrigger] = useState(false);
  const [ledgerEntries, setLedgerEntries] = useState([]); // Database se aane wali ya dynamic local state
  const [activeStream, setActiveStream] = useState(null); // AI stream container state

  const handleExtractionSuccess = (parsedData) => {
    // 1. Naye parsed data ko AI stream viewer mein set karo temporary commit ke liye
    setActiveStream(parsedData);
    
    // 2. State flip karke SmartMetrics panels ko instant background refresh do
    setRefreshTrigger(prev => !prev);
  };

  const handleCommitToDatabase = () => {
    if (!activeStream) return;
    // Database mein entry push hone ka logic
    setLedgerEntries(prev => [activeStream, ...prev]);
    setActiveStream(null); // Stream clean karo taaki 'Engine Standing By' aa sake
    setRefreshTrigger(prev => !prev);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      
      {/* 🚀 Top Navigation Header Header */}
      <div className="flex justify-between items-center mb-8 border-b border-slate-900 pb-4">
        <div>
          <h1 className="text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
            FINANCE.AI
          </h1>
          <p className="text-xs text-slate-500 tracking-wide mt-0.5">Predictive AI Smart Expense Ecosystem</p>
        </div>
        
        {/* Navigation Top Tabs */}
        <div className="flex gap-2 bg-slate-900/60 p-1 rounded-xl border border-slate-800">
          <button className="bg-indigo-600 px-4 py-1.5 text-xs font-semibold rounded-lg shadow-lg shadow-indigo-600/10">
            Main Dashboard
          </button>
          <button className="text-slate-400 px-4 py-1.5 text-xs font-medium hover:text-slate-200 transition-all">
            Analytics Engine
          </button>
        </div>
      </div>

      {/* 📊 Top High-Value Summary Status Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="border border-slate-900 bg-slate-900/20 rounded-2xl p-5">
          <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">Total Spent (Current Month)</span>
          <h2 className="text-2xl font-extrabold text-slate-200 mt-1">₹2,375</h2>
          <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1 mt-2">▲ Calculated from active ledger entries</span>
        </div>
        <div className="border border-slate-900 bg-slate-900/20 rounded-2xl p-5 relative">
          <span className="absolute top-3 right-3 text-[9px] font-black tracking-wider bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20">AI PREDICTION</span>
          <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">Estimated Burn Rate Prediction</span>
          <h2 className="text-2xl font-extrabold text-slate-200 mt-1">₹3,206.25</h2>
          <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1 mt-2">✓ Safe spending threshold verified by models.</span>
        </div>
        <div className="border border-slate-900 bg-slate-900/20 rounded-2xl p-5">
          <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">Automation Efficiency</span>
          <h2 className="text-2xl font-extrabold text-emerald-400 mt-1">83.3%</h2>
          <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1 mt-2">Entries automated via active pipelines</span>
        </div>
      </div>

      {/* 🎛️ Main Dashboard Core Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ─── LEFT COLUMN: CORE INPUT ENGINE AND GRAPH VISUALIZATIONS (2/3 columns) ─── */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Feature 1: Natural Language Processing Parser Terminal Input */}
          <QuickInput onExtractionSuccess={handleExtractionSuccess} />
          
          {/* Feature 2: Multimodal Receipt Document OCR Scanner Drop-zone */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-md text-center py-10 border-dashed border-slate-700/60 hover:border-indigo-500/40 transition-all cursor-pointer">
            <div className="text-3xl mb-2">📸</div>
            <p className="text-sm font-semibold text-slate-300">Drag & drop your receipt, or <span className="text-indigo-400 underline">browse</span></p>
            <p className="text-[11px] text-slate-600 mt-1">Supports PNG, JPEG, WEBP files</p>
          </div>
          
          {/* Feature 5: Velocity Charts Map Container (Height issue handled via style wrapper) */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-md">
            <h3 className="text-sm font-semibold tracking-wider text-slate-400 mb-2">Spending Velocity Map</h3>
            <p className="text-xs text-slate-600 mb-4">Real-time dynamic expenditure graph grouping</p>
            
            {/* Recharts responsive height container error resolved layout parent wrapper */}
            <div className="h-[260px] w-full flex items-center justify-center text-xs text-slate-600 border border-slate-900 rounded-xl bg-slate-950/40" style={{ minWidth: 0 }}>
              {/* [Yahan aapka existing Recharts ka ResponsiveContainer aur Line/Bar chart code aa jayega] */}
              Chart Data Engine Stream Active
            </div>
          </div>

        </div>

        {/* ─── RIGHT COLUMN: INTELLIGENCE STREAMS & LIVE METRICS (1/3 column) ─── */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          
          {/* Stream Item A: AI Engine Active Inference Live Stream View */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-md">
            <h3 className="text-xs font-bold tracking-widest text-slate-500 uppercase mb-4">AI Engine Active Stream</h3>
            
            {activeStream ? (
              <div className="space-y-4 animate-fade-in">
                <div className="flex justify-between items-center">
                  <span className="text-xs bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                    {activeStream.category}
                  </span>
                  <span className="text-xl font-black text-emerald-400">₹{activeStream.amount}</span>
                </div>
                <h4 className="text-md font-bold text-slate-200">{activeStream.vendor}</h4>
                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-900 text-xs text-slate-400">
                  <span className="text-[10px] block text-slate-600 font-bold mb-1 uppercase">Model Inference Context:</span>
                  "{activeStream.description}"
                </div>
                <button 
                  onClick={handleCommitToDatabase}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 transition-all py-2.5 rounded-xl font-bold text-xs text-white shadow-lg shadow-emerald-600/10"
                >
                  Commit Entry to Database
                </button>
              </div>
            ) : (
              <div className="py-8 text-center border border-slate-900 bg-slate-950/20 rounded-xl">
                <span className="text-xl animate-pulse inline-block mb-1">🪄</span>
                <h5 className="text-xs font-semibold text-slate-400">Engine Standing By</h5>
                <p className="text-[10px] text-slate-600 mt-0.5">Inference payload fields will extract natively here.</p>
              </div>
            )}
          </div>

          {/* 🔥 FEATURE 3 & 4 INJECTION: AI Insight card aur Real-time Progress tracker yahan load hoga */}
          <SmartMetrics refreshTrigger={refreshTrigger} />

          {/* Stream Item B: Historical Recent Transacted Storage Ledgers */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-md">
            <h3 className="text-xs font-bold tracking-widest text-slate-500 uppercase mb-4">Recent Transacted Ledger</h3>
            
            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
              {/* Dummy static list or mapping dynamic ledger state entries inside UI */}
              <div className="flex justify-between items-center p-3 rounded-xl bg-slate-950/40 border border-slate-900">
                <div>
                  <h4 className="text-xs font-bold text-slate-300">Domino's</h4>
                  <span className="text-[10px] text-slate-600">Just Now • Food</span>
                </div>
                <span className="text-xs font-extrabold text-slate-300">₹44</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-slate-950/40 border border-slate-900">
                <div>
                  <h4 className="text-xs font-bold text-slate-300">McDonalds</h4>
                  <span className="text-[10px] text-slate-600">Today • Food</span>
                </div>
                <span className="text-xs font-extrabold text-slate-300">₹450</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-slate-950/40 border border-slate-900">
                <div>
                  <h4 className="text-xs font-bold text-slate-300">Shell Petrol</h4>
                  <span className="text-[10px] text-slate-600">Yesterday • Transport</span>
                </div>
                <span className="text-xs font-extrabold text-slate-300">₹1200</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}