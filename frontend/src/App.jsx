import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import FileUpload from './components/expenses/FileUpload';
import QuickInput from './components/dashboard/QuickInput';
import SmartMetrics from './components/dashboard/SmartMetrics';
import ForecastCard from './components/dashboard/ForecastCard';
import RecurringSubscriptions from './components/dashboard/RecurringSubscriptions';
import BudgetSettingsModal from './components/dashboard/BudgetSettingsModal';
import ExpenseLedger from './components/expenses/ExpenseLedger';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import AuthPage from './components/auth/AuthPage';
import CoachWindow from './components/dashboard/CoachWindow';

// Register global Axios interceptors synchronously to prevent React lifecycle mount race-conditions
axios.interceptors.request.use(
  (config) => {
    const savedToken = localStorage.getItem('token');
    if (savedToken && savedToken !== 'undefined' && savedToken !== 'null') {
      config.headers['Authorization'] = `Bearer ${savedToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

export default function App() {
  const [token, setToken] = useState(() => {
    const saved = localStorage.getItem('token');
    return (saved && saved !== 'undefined' && saved !== 'null') ? saved : '';
  });
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('username');
    return (saved && saved !== 'undefined' && saved !== 'null') ? saved : '';
  });
  const [activeTab, setActiveTab] = useState('overview');
  const [extractedExpense, setExtractedExpense] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(false);
  const [chartData, setChartData] = useState([]);
  const [liveAlerts, setLiveAlerts] = useState([]);
  const [rawMetrics, setRawMetrics] = useState(null);
  const [savedExpenses, setSavedExpenses] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const [wallets, setWallets] = useState([
    { name: "Bank", balance: 30000, icon: "bank" },
    { name: "Cash", balance: 5000, icon: "cash" },
    { name: "Credit Card", balance: 0, icon: "card" }
  ]);

  // Edit states for AI stream preview before committing to database
  const [editMerchant, setEditMerchant] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editAccount, setEditAccount] = useState('Cash');

  // Search & filter states for the ledger
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Budget configuration states
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [inputFood, setInputFood] = useState(5000);
  const [inputShopping, setInputShopping] = useState(7000);
  const [inputEntertainment, setInputEntertainment] = useState(3000);
  const [inputTransport, setInputTransport] = useState(5000);
  const [inputUtilities, setInputUtilities] = useState(5000);
  const [inputOther, setInputOther] = useState(4000);

  // Advanced features states
  const [forecastReport, setForecastReport] = useState("AI Model initializing forecast algorithms...");
  const [recurringExpenses, setRecurringExpenses] = useState([]);
  const [newSubName, setNewSubName] = useState("");
  const [newSubAmount, setNewSubAmount] = useState("");
  const [newSubCategory, setNewSubCategory] = useState("Other");
  const [newSubFrequency, setNewSubFrequency] = useState("Monthly");

  useEffect(() => {
    if (extractedExpense) {
      setEditMerchant(extractedExpense.vendor || extractedExpense.merchant || '');
      setEditAmount(extractedExpense.amount || '');
      setEditCategory(extractedExpense.category || 'Other');
      setEditDescription(extractedExpense.description || '');
      setEditAccount(extractedExpense.account || 'Cash');
    }
  }, [extractedExpense]);

  const totalSpent = savedExpenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const monthlyLimit = 30000;
  const estimatedBurnRate = totalSpent * 1.35;

  // Filtered expenses based on search query and category filter
  const filteredExpenses = savedExpenses.filter(expense => {
    const matchesMerchant = (expense.merchant || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || expense.category === selectedCategory;
    return matchesMerchant && matchesCategory;
  });

  const COLORS = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#64748b'];

  //  FEATURE 5 FIX: Zero-Prototype Clashing Audio Speech Engine (No Illegal Invocation)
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
    if (!token) return;
    const syncDataPipeline = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/ai/dashboard-metrics");
        setRawMetrics(res.data);
        if (res.data.chart_velocity) setChartData(res.data.chart_velocity);
        if (res.data.alerts) setLiveAlerts(res.data.alerts);
        if (res.data.wallets) setWallets(res.data.wallets);

        if (res.data.budget_rings) {
          const processedPieArray = res.data.budget_rings
            .filter(item => item.spent > 0)
            .map(item => ({ name: item.category, value: item.spent }));
          setPieData(processedPieArray);

          res.data.budget_rings.forEach(item => {
            if (item.category === "Food") setInputFood(item.limit);
            else if (item.category === "Shopping") setInputShopping(item.limit);
            else if (item.category === "Entertainment") setInputEntertainment(item.limit);
            else if (item.category === "Transport") setInputTransport(item.limit);
            else if (item.category === "Utilities") setInputUtilities(item.limit);
            else if (item.category === "Other") setInputOther(item.limit);
          });
        }

        if (res.data.raw_expenses) {
          const liveSynchronizedRows = res.data.raw_expenses.map((item, index) => ({
            id: item._id || `temp-${index}-${Date.now()}`,
            _dbId: item._id || null,
            merchant: item.vendor || "Unknown Merchant",
            amount: item.amount,
            category: item.category,
            account: item.account || 'Cash',
            date: 'Database Log'
          }));
          setSavedExpenses(liveSynchronizedRows);
        }

        // Fetch AI monthly financial forecast
        try {
          const fRes = await axios.get("http://localhost:8000/api/ai/forecast");
          if (fRes.data && fRes.data.forecast) {
            setForecastReport(fRes.data.forecast);
          }
        } catch (fErr) {
          console.warn("Forecast fetch skipped or failed:", fErr);
        }

        // Fetch recurring subscriptions
        try {
          const rRes = await axios.get("http://localhost:8000/api/ai/recurring-expenses");
          if (Array.isArray(rRes.data)) {
            setRecurringExpenses(rRes.data);
          }
        } catch (rErr) {
          console.warn("Recurring fetch failed:", rErr);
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
  }, [refreshTrigger, token]);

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

    const databasePayload = {
      vendor: editMerchant || "Unknown",
      amount: Number(editAmount),
      category: editCategory || "Other",
      description: editDescription || "Parsed via Smart pipeline",
      account: editAccount
    };

    try {
      const serverResponse = await axios.post("http://localhost:8000/api/ai/save-expense", databasePayload);

      const uiRenderLog = {
        id: Date.now(),
        _dbId: serverResponse.data.inserted_id,
        merchant: databasePayload.vendor,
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

  const handleSaveBudgets = async (e) => {
    e.preventDefault();
    const payload = {
      Food: Number(inputFood),
      Shopping: Number(inputShopping),
      Entertainment: Number(inputEntertainment),
      Transport: Number(inputTransport),
      Utilities: Number(inputUtilities),
      Other: Number(inputOther)
    };
    try {
      await axios.post("http://localhost:8000/api/ai/update-budgets", payload);
      setIsBudgetModalOpen(false);
      setRefreshTrigger(prev => !prev);
    } catch (err) {
      console.error("Failed to update budget configs:", err);
    }
  };

  const handleExportCSV = () => {
    try {
      window.open("http://localhost:8000/api/ai/export-csv", "_blank");
    } catch (err) {
      console.error("CSV Export failure:", err);
    }
  };

  const handleAddRecurring = async (e) => {
    e.preventDefault();
    if (!newSubName || !newSubAmount) return;
    try {
      await axios.post("http://localhost:8000/api/ai/recurring-expenses", {
        name: newSubName,
        amount: Number(newSubAmount),
        category: newSubCategory,
        frequency: newSubFrequency,
        next_due: "In 30 Days"
      });
      setNewSubName("");
      setNewSubAmount("");
      setRefreshTrigger(prev => !prev);
    } catch (err) {
      console.error("Failed to save recurring:", err);
    }
  };

  if (!token) {
    return (
      <AuthPage
        onLoginSuccess={(tok, usr) => {
          localStorage.setItem('token', tok);
          localStorage.setItem('username', usr);
          setToken(tok);
          setCurrentUser(usr);
        }}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 text-slate-100 min-h-screen font-sans selection:bg-indigo-500/30">

      {/* Live Alerts Banner Center */}
      {liveAlerts.length > 0 && (
        <div className="mb-6 space-y-2 animate-fadeIn">
          {liveAlerts.map((alert, idx) => (
            <div key={idx} className="p-3.5 rounded-xl border border-rose-500/20 bg-rose-950/20 text-xs font-semibold text-rose-300 flex items-center gap-2.5 backdrop-blur-md shadow-lg">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
              {alert}
            </div>
          ))}
        </div>
      )}

      {/* Header Panel */}
      <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800/60 pb-6 w-full">
        <div className="flex justify-between items-center w-full md:w-auto">
          <div>
            <h1 className="text-3xl font-black tracking-tighter bg-gradient-to-r from-white via-slate-200 to-indigo-400 bg-clip-text text-transparent font-mono">FINANCE.AI</h1>
            <p className="text-slate-400 text-[9px] mt-0.5 font-bold uppercase tracking-widest">Predictive AI Smart Expense Ecosystem</p>
          </div>
          <div className="md:hidden flex items-center gap-3">
            <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-550/20 px-2.5 py-1.5 rounded-lg uppercase tracking-wider font-mono">
              👤 {currentUser}
            </span>
            <button
              onClick={() => {
                setToken('');
                setCurrentUser('');
                localStorage.removeItem('token');
                localStorage.removeItem('username');
              }}
              className="text-[10px] bg-rose-500/10 text-rose-400 border border-rose-500/25 px-2.5 py-1.5 rounded-lg hover:bg-rose-500/20 transition-all font-mono"
            >
              LOGOUT
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto md:justify-end">
          <div className="hidden md:flex items-center gap-3">
            <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-550/20 px-2.5 py-1.5 rounded-lg uppercase tracking-wider font-mono">
              👤 {currentUser}
            </span>
            <button
              onClick={() => {
                setToken('');
                setCurrentUser('');
                localStorage.removeItem('token');
                localStorage.removeItem('username');
              }}
              className="text-[10px] border border-rose-500/25 bg-rose-500/10 text-rose-400 px-2.5 py-1.5 rounded-lg hover:bg-rose-500/20 transition-all font-mono cursor-pointer"
            >
              LOGOUT
            </button>
          </div>

          <div className="flex flex-wrap gap-2 bg-slate-950/60 backdrop-blur-md p-1.5 rounded-xl border border-slate-800/50 text-xs font-semibold text-slate-400">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer ${activeTab === 'overview' ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg' : 'hover:text-indigo-400'}`}
            >
              📊 Overview
            </button>
            <button
              onClick={() => setActiveTab('logger')}
              className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer ${activeTab === 'logger' ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg' : 'hover:text-indigo-400'}`}
            >
              ⚡ AI Logger
            </button>
            <button
              onClick={() => setActiveTab('ledger')}
              className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer ${activeTab === 'ledger' ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg' : 'hover:text-indigo-400'}`}
            >
              📒 Ledger Logs
            </button>
            <button
              onClick={() => setActiveTab('budgets')}
              className={`px-3.5 py-2 rounded-lg transition-all cursor-pointer ${activeTab === 'budgets' ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg' : 'hover:text-indigo-400'}`}
            >
              ⚙️ Budgets & Bills
            </button>
          </div>
        </div>
      </header>

      {activeTab === 'overview' && (
        <>
          {/* Wallet Balances Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {wallets.map((wallet, idx) => (
              <div key={idx} className="rounded-2xl border border-slate-800/60 p-5 bg-slate-950/40 backdrop-blur-xl relative overflow-hidden group hover:border-indigo-500/20 transition-all duration-300 shadow-md">
                <div className="absolute top-4 right-4 text-indigo-400/20 group-hover:text-indigo-400/40 transition-colors">
                  {wallet.name === "Bank" ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  ) : wallet.name === "Credit Card" ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{wallet.name} Balance</p>
                <p className={`text-2xl font-black mt-2 ${wallet.balance < 0 ? 'text-rose-400' : wallet.balance < 500 ? 'text-yellow-450 text-yellow-400' : 'text-slate-200'}`}>
                  ₹{wallet.balance.toLocaleString('en-IN')}
                </p>
              </div>
            ))}
          </div>

          {/* Grid Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="rounded-2xl border border-slate-800/55 p-6 bg-gradient-to-br from-slate-900/40 to-indigo-950/5 backdrop-blur-xl shadow-lg relative group transition-all duration-305 hover:border-indigo-550/20">
              <div className="absolute top-4 right-4 text-indigo-400/20 group-hover:text-indigo-400/45 transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Spent (Current Month)</p>
              <p className="text-3xl font-black text-white mt-2">₹{totalSpent.toLocaleString('en-IN')}</p>
            </div>
            <div className="rounded-2xl border border-indigo-500/10 p-6 bg-gradient-to-br from-slate-900/40 to-slate-950/40 backdrop-blur-xl relative overflow-hidden shadow-lg group hover:border-indigo-500/20 transition-all">
              <div className="absolute top-4 right-4 text-indigo-400/20">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <p className="text-[10px] font-bold text-indigo-405 text-indigo-400 uppercase tracking-widest">Estimated Burn Rate Prediction</p>
              <p className="text-3xl font-black text-slate-200 mt-2">₹{estimatedBurnRate.toLocaleString('en-IN')}</p>
            </div>
            <div className="rounded-2xl border border-slate-800/55 p-6 bg-gradient-to-br from-slate-900/40 to-emerald-950/5 backdrop-blur-xl shadow-lg relative group transition-all hover:border-emerald-500/20">
              <div className="absolute top-4 right-4 text-emerald-450 text-emerald-400/20 group-hover:text-emerald-400/45 transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Automation Efficiency</p>
              <p className="text-3xl font-black text-emerald-400 mt-2">
                {savedExpenses.length > 0 ? ((savedExpenses.length / (savedExpenses.length + 1)) * 100).toFixed(1) : 0}%
              </p>
            </div>
          </div>

          {/* Grid Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-2xl border border-slate-800/70 p-6 bg-slate-900/10 backdrop-blur-xl shadow-lg">
                <h2 className="text-[10px] font-extrabold text-slate-450 text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                  <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Spending Velocity Map
                </h2>
                <div className="w-full h-48 mt-4" style={{ minWidth: 0 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <XAxis dataKey="name" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} dy={8} />
                      <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} dx={-8} />
                      <Tooltip contentStyle={{ backgroundColor: '#090d16', borderRadius: '12px', borderColor: '#1e293b', color: '#fff', fontSize: '11px' }} />
                      <Area type="monotone" dataKey="spent" stroke="#6366f1" fillOpacity={0.15} fill="url(#colorSpent)" strokeWidth={2.5} />
                      <defs>
                        <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <ForecastCard forecastReport={forecastReport} />
            </div>

            {/* Right Single Column Panel */}
            <div className="space-y-6 lg:col-span-1 flex flex-col gap-1">
              <SmartMetrics refreshTrigger={refreshTrigger} token={token} />

              {/* Wallet Capital Distribution */}
              {pieData.length > 0 && (
                <div className="rounded-2xl border border-slate-800/80 p-5 bg-slate-900/20 backdrop-blur-xl shadow-lg">
                  <h2 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.003 9.003 0 1020.945 13H11V3.055z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                    </svg>
                    Wallet Capital Fuel Map
                  </h2>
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

                    <div className="text-[9px] text-slate-455 space-y-1.5 pl-2 w-1/2 font-bold tracking-wide text-slate-400 uppercase">
                      {pieData.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 truncate">
                          <span className="w-2 h-2 rounded-full inline-block shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                          <span className="text-slate-205 text-slate-200 font-semibold">{item.name}:</span>
                          <span className="text-slate-100">₹{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {activeTab === 'logger' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-slate-800/70 p-6 bg-slate-900/10 backdrop-blur-xl relative shadow-lg">
              {/* Dynamic Voice Module Button Container */}
              <div className="absolute top-5 right-5 z-10">
                <button
                  onClick={handleVoiceListening}
                  className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold transition-all duration-300 flex items-center gap-1.5 active:scale-95 cursor-pointer
                    ${isListening
                      ? 'bg-rose-500/20 border-rose-500 text-rose-450 shadow-[0_0_15px_rgba(244,63,94,0.3)] animate-pulse'
                      : 'bg-slate-950/80 border-slate-800 text-slate-450 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/30 hover:bg-slate-900'}`}
                >
                  {isListening ? (
                    <>
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-ping"></span>
                      Listening...
                    </>
                  ) : (
                    <>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                      </svg>
                      Voice Input
                    </>
                  )}
                </button>
              </div>

              <h2 className="text-[10px] font-extrabold text-slate-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Natural Language Processing Input
              </h2>

              {voiceText && (
                <p className="text-[10px] font-mono text-indigo-400 mb-2 bg-indigo-950/20 p-2 rounded-lg border border-indigo-500/20">
                  <span className="font-bold uppercase text-slate-400">Captured Output:</span> {voiceText}
                </p>
              )}
              <QuickInput onExtractionSuccess={handleExtractionSuccess} />
            </div>

            <div className="rounded-2xl border border-slate-800/70 p-6 bg-slate-900/10 backdrop-blur-xl shadow-lg">
              <h2 className="text-[10px] font-extrabold text-slate-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Multimodal Receipt Document OCR Scanner
              </h2>
              <FileUpload onExtractionSuccess={handleExtractionSuccess} />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-1 flex flex-col gap-1">
            <div>
              <h2 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-2.5 flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                AI Engine Inference Node
              </h2>
              {extractedExpense ? (
                <div className="rounded-2xl border border-indigo-505/20 border-indigo-500/20 bg-gradient-to-br from-slate-900/60 to-indigo-950/20 p-5 shadow-xl backdrop-blur-xl animate-fadeIn space-y-3">
                  <div className="space-y-3">
                    <div>
                      <label className="text-[9px] uppercase tracking-widest font-extrabold text-slate-500">Merchant / Vendor</label>
                      <input
                        type="text"
                        value={editMerchant}
                        onChange={e => setEditMerchant(e.target.value)}
                        className="w-full bg-slate-950/80 border border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 mt-1 transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="text-[9px] uppercase tracking-widest font-extrabold text-slate-500">Amount (₹)</label>
                        <input
                          type="number"
                          value={editAmount}
                          onChange={e => setEditAmount(e.target.value)}
                          className="w-full bg-slate-950/80 border border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 mt-1 transition-all"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] uppercase tracking-widest font-extrabold text-slate-500">Category</label>
                        <select
                          value={editCategory}
                          onChange={e => setEditCategory(e.target.value)}
                          className="w-full bg-slate-950/80 border border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 mt-1 transition-all cursor-pointer"
                        >
                          <option value="Food">Food</option>
                          <option value="Transport">Transport</option>
                          <option value="Entertainment">Entertainment</option>
                          <option value="Shopping">Shopping</option>
                          <option value="Utilities">Utilities</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[9px] uppercase tracking-widest font-extrabold text-slate-500">Wallet / Account</label>
                        <select
                          value={editAccount}
                          onChange={e => setEditAccount(e.target.value)}
                          className="w-full bg-slate-950/80 border border-slate-800/80 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 mt-1 transition-all cursor-pointer"
                        >
                          <option value="Cash">Cash</option>
                          <option value="Bank">Bank</option>
                          <option value="Credit Card">Credit Card</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[9px] uppercase tracking-widest font-extrabold text-slate-500">Model Inference Context</label>
                      <textarea
                        value={editDescription}
                        onChange={e => setEditDescription(e.target.value)}
                        className="w-full h-16 bg-slate-950/80 border border-slate-800/80 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 mt-1 transition-all resize-none italic"
                      />
                    </div>
                  </div>

                  <button onClick={handleSaveLog} className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-450 text-white font-bold text-xs py-3 rounded-xl shadow-lg hover:shadow-emerald-505/20 uppercase tracking-wider transition-all duration-200 mt-2 hover:scale-[1.01] active:scale-[0.99] cursor-pointer">
                    Commit Entry to Database
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-800/60 p-8 text-center backdrop-blur-sm bg-slate-900/10 flex flex-col items-center justify-center">
                  <svg className="w-8 h-8 text-slate-600 animate-pulse mb-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                  <p className="text-slate-500 text-[10px] font-extrabold uppercase tracking-widest">Engine Standing By</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ledger' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-905/70 bg-slate-900/10 border border-slate-800/80 p-5 rounded-2xl backdrop-blur-xl gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-200">Export Ledger Files</h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">Download backup spreadsheets or generated PDF reports</p>
            </div>
            <div className="flex gap-2.5">
              <button onClick={handleExportCSV} className="flex items-center gap-1.5 px-4 py-2 cursor-pointer font-bold text-xs bg-slate-950/80 border border-slate-800 text-slate-350 hover:text-indigo-400 active:scale-95 rounded-xl transition-all">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1" />
                </svg>
                Export CSV
              </button>
              <button onClick={exportFinancialReport} className="flex items-center gap-1.5 px-4 py-2 cursor-pointer font-bold text-xs bg-slate-950/80 border border-slate-800 text-slate-350 hover:text-indigo-400 active:scale-95 rounded-xl transition-all">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export PDF
              </button>
            </div>
          </div>

          <ExpenseLedger
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            filteredExpenses={filteredExpenses}
            onDelete={handleDeleteLog}
          />
        </div>
      )}

      {activeTab === 'budgets' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-slate-800/80 p-6 bg-slate-900/10 backdrop-blur-xl shadow-lg">
              <h3 className="text-sm font-semibold tracking-wider text-slate-400 mb-2 flex items-center gap-2">
                ⚙️ Configure Category Thresholds
              </h3>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-5">Persist dynamic limits inside MongoDB database collections</p>

              <form onSubmit={handleSaveBudgets} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[9px] uppercase tracking-widest font-extrabold text-slate-500">Food Limit (₹)</label>
                    <input
                      type="number"
                      value={inputFood}
                      onChange={e => setInputFood(e.target.value)}
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 mt-1 transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase tracking-widest font-extrabold text-slate-500">Shopping Limit (₹)</label>
                    <input
                      type="number"
                      value={inputShopping}
                      onChange={e => setInputShopping(e.target.value)}
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 mt-1 transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase tracking-widest font-extrabold text-slate-500">Entertainment (₹)</label>
                    <input
                      type="number"
                      value={inputEntertainment}
                      onChange={e => setInputEntertainment(e.target.value)}
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 mt-1 transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase tracking-widest font-extrabold text-slate-500">Transport Limit (₹)</label>
                    <input
                      type="number"
                      value={inputTransport}
                      onChange={e => setInputTransport(e.target.value)}
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-505 focus:border-indigo-500 mt-1 transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase tracking-widest font-extrabold text-slate-500">Utilities (₹)</label>
                    <input
                      type="number"
                      value={inputUtilities}
                      onChange={e => setInputUtilities(e.target.value)}
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-505 focus:border-indigo-500 mt-1 transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase tracking-widest font-extrabold text-slate-500">Other Limit (₹)</label>
                    <input
                      type="number"
                      value={inputOther}
                      onChange={e => setInputOther(e.target.value)}
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-505 focus:border-indigo-500 mt-1 transition-all"
                    />
                  </div>
                </div>

                <div className="flex justify-start">
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-lg transition-all cursor-pointer hover:scale-[1.01]"
                  >
                    Save Limits Settings
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-1 flex flex-col gap-1">
            <RecurringSubscriptions
              recurringExpenses={recurringExpenses}
              newSubName={newSubName}
              setNewSubName={setNewSubName}
              newSubAmount={newSubAmount}
              setNewSubAmount={setNewSubAmount}
              newSubCategory={newSubCategory}
              setNewSubCategory={setNewSubCategory}
              newSubFrequency={newSubFrequency}
              setNewSubFrequency={setNewSubFrequency}
              onSubmitNewRecurring={handleAddRecurring}
            />
          </div>
        </div>
      )}

      <BudgetSettingsModal
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
        inputFood={inputFood}
        setInputFood={setInputFood}
        inputShopping={inputShopping}
        setInputShopping={setInputShopping}
        inputEntertainment={inputEntertainment}
        setInputEntertainment={setInputEntertainment}
        inputTransport={inputTransport}
        setInputTransport={setInputTransport}
        inputUtilities={inputUtilities}
        setInputUtilities={setInputUtilities}
        inputOther={inputOther}
        setInputOther={setInputOther}
        onSave={handleSaveBudgets}
      />
      <CoachWindow onActionExecuted={() => setRefreshTrigger(prev => prev + 1)} />
    </div>
  );
}