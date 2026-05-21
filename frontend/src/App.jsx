import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf'; 
import autoTable from 'jspdf-autotable'; 
import FileUpload from './components/expenses/FileUpload';
import QuickInput from './components/dashboard/QuickInput';
import SmartMetrics from './components/dashboard/SmartMetrics'; 
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function App() {
  const [extractedExpense, setExtractedExpense] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(false);
  const [chartData, setChartData] = useState([]);
  const [liveAlerts, setLiveAlerts] = useState([]);
  const [rawMetrics, setRawMetrics] = useState(null); 
  const [savedExpenses, setSavedExpenses] = useState([]); 
  const [pieData, setPieData] = useState([]); 
  const [isListening, setIsListening] = useState(false); 
  const [voiceText, setVoiceText] = useState('');

  const totalSpent = savedExpenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const monthlyLimit = 30000;
  const estimatedBurnRate = totalSpent * 1.35;

  const COLORS = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#64748b'];

  // 🔥 FEATURE 5 FIX: Zero-Prototype Clashing Audio Speech Engine (No Illegal Invocation)
  const handleVoiceListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Web Speech Architecture not supported inside current browser context.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-IN'; 
    recognition.interimResults = false;

    if (!isListening) {
      setIsListening(true);
      recognition.start();
      console.log("Speech hardware active...");
    } else {
      setIsListening(false);
      return;
    }

    recognition.onresult = (event) => {
      const speechToTextResult = event.results[0][0].transcript;
      setVoiceText(speechToTextResult);
      console.log("Captured vocal footprint:", speechToTextResult);
      
      // Target the QuickInput textarea natively without layout breaks
      const nlpInputBox = document.querySelector("textarea") || document.querySelector("input[type='text']");
      if (nlpInputBox) {
        // Safe value assignment matrix 
        nlpInputBox.value = speechToTextResult;
        
        // Force React internal fiber virtual DOM tracker to sync state smoothly
        const nativeInputTracker = nlpInputBox._valueTracker;
        if (nativeInputTracker) {
          nativeInputTracker.setValue("");
        }
        
        // Dispatch synthetic event to wake up React's active standard onChange hooks
        nlpInputBox.dispatchEvent(new Event('input', { bubbles: true }));
      }
      
      setIsListening(false);
    };

    recognition.onerror = (err) => {
      console.error("Voice pipeline exception captured:", err);
      setIsListening(false);
    };
    
    recognition.onend = () => {
      setIsListening(false);
    };
  };

  // Core Sync Pipeline to aggregate collections out of MongoDB
  useEffect(() => {
    const syncDataPipeline = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/ai/dashboard-metrics");
        setRawMetrics(res.data); 
        if (res.data.chart_velocity) setChartData(res.data.chart_velocity);
        if (res.data.alerts) setLiveAlerts(res.data.alerts);
        
        if (res.data.budget_rings) {
          const processedPieArray = res.data.budget_rings
            .filter(item => item.spent > 0)
            .map(item => ({ name: item.category, value: item.spent }));
          setPieData(processedPieArray);

          const liveSynchronizedRows = res.data.budget_rings
            .filter(item => item.spent > 0)
            .map((item, index) => ({
              id: `db-${index}-${Date.now()}`,
              _dbId: item._id || null, 
              merchant: item.category === "Food" ? "Zomato / Food Merchant" : 
                        item.category === "Shopping" ? "Zara / Retail Outlet" : "Local Merchant",
              amount: item.spent,
              category: item.category,
              date: 'Database Log'
            }));
            
          setSavedExpenses(liveSynchronizedRows);
        }

      } catch (err) {
        console.warn("Database sync deferred, loading backup structural cache maps.", err);
        setSavedExpenses([
          { id: 1, merchant: 'McDonalds Hub', amount: 450, category: 'Food', date: 'Cached Log' },
          { id: 2, merchant: 'Shell Petrol Station', amount: 1200, category: 'Transport', date: 'Cached Log' },
          { id: 3, merchant: 'Netflix Premium', amount: 649, category: 'Entertainment', date: 'Cached Log' }
        ]);
      }
    };
    syncDataPipeline();
  }, [refreshTrigger]);

  // FEATURE 6: Delete execution layer linked directly with MongoDB ObjectId
  const handleDeleteLog = async (expenseInstance) => {
    try {
      setSavedExpenses(prev => prev.filter(item => item.id !== expenseInstance.id));
      if (expenseInstance._dbId) {
        await axios.delete(`http://localhost:8000/api/ai/delete-expense/${expenseInstance._dbId}`);
      }
      setRefreshTrigger(prev => !prev);
    } catch (err) {
      console.error("Purge handler trace failure.", err);
      setRefreshTrigger(prev => !prev); 
    }
  };

  const handleExtractionSuccess = (parsedData) => {
    setExtractedExpense(parsedData);
  };

  const handleSaveLog = async () => {
    if (!extractedExpense) return;
    
    const finalMerchantName = extractedExpense.vendor || extractedExpense.merchant || "Unknown";
    const databasePayload = {
      vendor: finalMerchantName,
      amount: Number(extractedExpense.amount),
      category: extractedExpense.category || "Other",
      description: extractedExpense.description || "Parsed via Smart pipeline"
    };

    try {
      const serverResponse = await axios.post("http://localhost:8000/api/ai/save-expense", databasePayload);
      
      const uiRenderLog = {
        id: Date.now(),
        _dbId: serverResponse.data.inserted_id, 
        merchant: finalMerchantName,
        amount: databasePayload.amount,
        category: databasePayload.category,
        date: 'Just Now'
      };

      setSavedExpenses(prev => [uiRenderLog, ...prev]);
      setExtractedExpense(null);
      setRefreshTrigger(prev => !prev);
    } catch (err) {
      setRefreshTrigger(prev => !prev);
    }
  };

  const exportFinancialReport = () => {
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      doc.setFillColor(15, 23, 42); doc.rect(0, 0, 210, 297, 'F');
      doc.setFont("Helvetica", "bold"); doc.setFontSize(24); doc.setTextColor(99, 102, 241); doc.text("FINANCE.AI", 14, 25);
      doc.setDrawColor(51, 65, 85); doc.line(14, 38, 196, 38);
      
      const rawInsightText = rawMetrics?.ai_insight || "AI core metrics cataloging structural trends.";
      const cleanInsightText = typeof rawInsightText === 'string' ? rawInsightText : JSON.stringify(rawInsightText);
      const wrappedInsight = doc.splitTextToSize(cleanInsightText, 180);
      doc.setFontSize(10); doc.setTextColor(241, 245, 249); doc.text(wrappedInsight, 14, 80);

      const tableHeaders = [["Index", "Merchant / Vendor", "Expense Category", "Amount"]];
      const tableRows = savedExpenses.map((exp, i) => [i + 1, exp.merchant, exp.category, `INR ${exp.amount}`]);

      autoTable(doc, { head: tableHeaders, body: tableRows, startY: 98, theme: 'grid' });
      doc.save(`FinanceAI_Report_${Date.now()}.pdf`);
    } catch (pdfError) { console.error(pdfError); }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 text-slate-100 min-h-screen font-sans selection:bg-indigo-500/30">
      
      {/* Live Alerts Banner Center */}
      {liveAlerts.length > 0 && (
        <div className="mb-6 space-y-2 animate-fadeIn">
          {liveAlerts.map((alert, idx) => (
            <div key={idx} className="p-3.5 rounded-xl border border-rose-500/30 bg-rose-950/20 text-xs font-semibold text-rose-300 flex items-center gap-2 backdrop-blur-md shadow-lg">
              <span className="animate-ping h-2 w-2 rounded-full bg-rose-400"></span>
              {alert}
            </div>
          ))}
        </div>
      )}

      {/* Header Panel */}
      <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800/60 pb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tighter bg-gradient-to-r from-white via-slate-200 to-indigo-400 bg-clip-text text-transparent">FINANCE.AI</h1>
          <p className="text-slate-400 text-xs mt-0.5 font-medium uppercase tracking-widest">Predictive AI Smart Expense Ecosystem</p>
        </div>
        
        <div className="flex gap-2 bg-slate-950/40 backdrop-blur-md p-1.5 rounded-xl border border-slate-800/50 text-xs font-semibold text-slate-400">
          <span className="bg-gradient-to-r from-indigo-600 to-indigo-500 text-white px-3 py-1.5 rounded-lg shadow-lg border border-indigo-400/20 cursor-pointer">Main Dashboard</span>
          <button onClick={exportFinancialReport} className="px-3 py-1.5 cursor-pointer font-semibold text-slate-400 hover:text-indigo-400 active:scale-95 bg-slate-900/40 rounded-lg hover:bg-indigo-500/10 transition-all">
            📊 Analytics Engine (Export PDF)
          </button>
        </div>
      </header>

      {/* Grid Row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="rounded-2xl border border-slate-800/40 p-6 bg-gradient-to-br from-slate-900/40 to-indigo-950/10 backdrop-blur-xl shadow-lg">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Spent (Current Month)</p>
          <p className="text-3xl font-black text-white mt-2">₹{totalSpent.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-2xl border border-indigo-500/10 p-6 bg-gradient-to-br from-slate-900/40 to-slate-950/40 backdrop-blur-xl relative overflow-hidden shadow-lg">
          <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Estimated Burn Rate Prediction</p>
          <p className="text-3xl font-black text-slate-200 mt-2">₹{estimatedBurnRate.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-2xl border border-slate-800/40 p-6 bg-gradient-to-br from-slate-900/40 to-emerald-950/5 backdrop-blur-xl shadow-lg">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Automation Efficiency</p>
          <p className="text-3xl font-black text-emerald-400 mt-2">
            {savedExpenses.length > 0 ? ((savedExpenses.length / (savedExpenses.length + 1)) * 100).toFixed(1) : 0}%
          </p>
        </div>
      </div>

      {/* Grid Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-800/40 p-6 bg-slate-900/10 backdrop-blur-xl relative">
            
            {/* Dynamic Voice Module Button Container */}
            <div className="absolute top-4 right-4 z-10">
              <button 
                onClick={handleVoiceListening}
                className={`p-2 rounded-xl border text-xs font-bold transition-all duration-300 flex items-center gap-1.5 active:scale-95
                  ${isListening 
                    ? 'bg-rose-500/20 border-rose-500 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.3)] animate-pulse' 
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/30'}`}
              >
                {isListening ? '🛑 Listening...' : '🎙️ Voice Input'}
              </button>
            </div>

            <h2 className="text-xs font-extrabold text-slate-300 mb-4 uppercase tracking-widest flex items-center gap-2">
              <span className="text-indigo-400 text-sm">✨</span> Natural Language Processing Input
            </h2>
            
            {voiceText && (
              <p className="text-[10px] font-mono text-indigo-400 mb-2 bg-indigo-950/20 p-2 rounded-lg border border-indigo-500/20">
                <span className="font-bold uppercase text-slate-400">Captured Output:</span> {voiceText}
              </p>
            )}
            <QuickInput onExtractionSuccess={handleExtractionSuccess} />
          </div>

          <div className="rounded-2xl border border-slate-800/40 p-6 bg-slate-900/10 backdrop-blur-xl shadow-lg">
            <h2 className="text-xs font-extrabold text-slate-300 mb-4 uppercase tracking-widest flex items-center gap-2">
              <span className="text-indigo-400 text-sm">📸</span> Multimodal Receipt Document OCR Scanner
            </h2>
            <FileUpload onExtractionSuccess={handleExtractionSuccess} />
          </div>

          <div className="rounded-2xl border border-slate-800/40 p-6 bg-slate-900/10 backdrop-blur-xl shadow-lg">
            <h2 className="text-xs font-extrabold text-slate-300 uppercase tracking-widest">Spending Velocity Map</h2>
            <div className="w-full h-48 mt-4" style={{ minWidth: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <XAxis dataKey="name" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} dy={8} />
                  <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} dx={-8} />
                  <Tooltip contentStyle={{ backgroundColor: '#090d16', borderRadius: '12px', borderColor: '#1e293b', color: '#fff', fontSize: '11px' }} />
                  <Area type="monotone" dataKey="spent" stroke="#6366f1" fillOpacity={0.15} fill="url(#colorSpent)" strokeWidth={2.5} />
                  <defs>
                    <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/><stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Single Column Panel */}
        <div className="space-y-6 lg:col-span-1 flex flex-col gap-1">
          <div>
            <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">AI Engine Active Stream</h2>
            {extractedExpense ? (
              <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-slate-900/80 via-slate-950/90 to-indigo-950/20 p-6 shadow-2xl backdrop-blur-2xl animate-fadeIn">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[9px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-md font-black uppercase tracking-wider">{extractedExpense.category}</span>
                    <h3 className="text-base font-black text-slate-100 mt-2 tracking-tight">{extractedExpense.vendor || extractedExpense.merchant}</h3>
                  </div>
                  <span className="text-lg font-black text-emerald-400">₹{extractedExpense.amount}</span>
                </div>
                <div className="bg-slate-950/80 border border-slate-900/60 rounded-xl p-3 mb-4 text-xs font-medium">
                  <p className="text-slate-500 text-[10px] uppercase tracking-wider font-bold">Model Inference Context:</p>
                  <p className="text-slate-300 mt-1 italic">"{extractedExpense.description}"</p>
                </div>
                <button onClick={handleSaveLog} className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white font-bold text-xs py-3 rounded-xl shadow-lg uppercase tracking-wider transition-all">
                  Commit Entry to Database
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-800/60 p-8 text-center backdrop-blur-sm bg-slate-900/5">
                <div className="text-2xl opacity-40 mb-2">🪄</div>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Engine Standing By</p>
              </div>
            )}
          </div>

          <SmartMetrics refreshTrigger={refreshTrigger} />

          {/* Wallet Capital Distribution */}
          {pieData.length > 0 && (
            <div className="rounded-2xl border border-slate-800/40 p-5 bg-slate-900/10 backdrop-blur-xl shadow-lg">
              <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Wallet Capital Distribution</h2>
              <div className="w-full h-36 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={28} outerRadius={42} paddingAngle={4} dataKey="value">
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#090d16', borderRadius: '8px', border: 'none', fontSize: '10px', color: '#fff' }} />
                  </PieChart>
                </ResponsiveContainer>
                
                <div className="text-[10px] text-slate-400 space-y-1 pl-2 w-1/2 font-medium">
                  {pieData.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 truncate">
                      <span className="w-2 h-2 rounded-full inline-block shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                      <span className="text-slate-200">{item.name}:</span> ₹{item.value}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Dynamic Wallet Ledger Container with Purge Controls */}
          <div className="rounded-2xl border border-slate-800/40 p-5 bg-slate-900/10 backdrop-blur-xl shadow-lg">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Recent Transacted Ledger</h2>
            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
              {savedExpenses.length > 0 ? (
                savedExpenses.map((expense) => (
                  <div key={expense.id} className="flex justify-between items-center p-3 bg-slate-950/40 border border-slate-900/60 rounded-xl group hover:border-rose-500/30 transition-all duration-300">
                    <div>
                      <p className="text-xs font-bold text-slate-200 tracking-wide">{expense.merchant}</p>
                      <p className="text-[9px] text-slate-500 mt-0.5 font-semibold">{expense.date} • <span className="text-slate-400">{expense.category}</span></p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-slate-300">₹{expense.amount}</span>
                      <button 
                        onClick={() => handleDeleteLog(expense)}
                        className="text-slate-600 hover:text-rose-400 p-1 rounded-md hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all duration-200 text-[11px]"
                        title="Purge Transaction"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-[10px] text-slate-600 font-bold uppercase tracking-wider">
                  No active transaction matrix found
                </div>
              )}
            </div>
          </div>
          
          {/* AI Financial Advisor Insight Card */}
          <div className="rounded-2xl border border-slate-800/40 p-5 bg-slate-900/10 backdrop-blur-xl shadow-lg mt-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm">🔮</span>
              <h2 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">AI Financial Advisor Insight</h2>
            </div>
            <p className="text-xs font-medium text-slate-200 italic leading-relaxed">
              "{rawMetrics?.ai_insight ? rawMetrics.ai_insight : "AI core metrics cataloging structural trends. Continue parsing live transactions."}"
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}