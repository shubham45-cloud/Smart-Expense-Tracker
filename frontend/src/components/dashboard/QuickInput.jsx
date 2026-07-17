import React, { useState } from 'react';
import { aiService } from '../../services/api';

export default function QuickInput({ onExtractionSuccess }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || loading) return;

    setLoading(true);
    try {
      const parsedData = await aiService.parseText(text);

      // Parent component ko processed data bhej diya
      onExtractionSuccess(parsedData);
      setText('');
    } catch (err) {
      console.error("Text parsing error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/20 p-5 backdrop-blur-md shadow-inner">
      <h3 className="text-[10px] font-extrabold tracking-widest text-slate-400 mb-4 flex items-center gap-2 uppercase">
        <svg className="w-3.5 h-3.5 text-indigo-405 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
        Natural Language AI Input
      </h3>
      <form onSubmit={handleSubmit} className="flex gap-3 items-center w-full">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={loading}
          placeholder="Try typing: 'Spent 450 rupees on dinner with friends at McDonald's'"
          className="flex-1 bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all placeholder:text-slate-650 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={loading || !text.trim()}
          className="bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-455 text-white text-xs font-bold px-6 py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-600/10 disabled:shadow-none hover:shadow-indigo-505/20 hover:scale-[1.02] active:scale-[0.98] disabled:bg-slate-800/80 shrink-0"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Parsing...
            </span>
          ) : 'Analyze'}
        </button>
      </form>
    </div>
  );
}