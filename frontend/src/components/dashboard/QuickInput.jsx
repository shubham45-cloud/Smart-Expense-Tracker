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
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-md">
      <h3 className="text-sm font-semibold tracking-wider text-slate-400 mb-4 flex items-center gap-2">
        ✨ Natural Language Processing Input
      </h3>
      <form onSubmit={handleSubmit} className="flex gap-3 items-center w-full">
        <input 
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={loading}
          placeholder="Try typing: 'Spent 450 rupees on dinner with friends at McDonald's'"
          className="flex-1 bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition-all placeholder:text-slate-600 disabled:opacity-50"
        />
        <button 
          type="submit"
          disabled={loading || !text.trim()}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white text-sm font-semibold px-5 py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/20 disabled:shadow-none shrink-0"
        >
          {loading ? 'Parsing...' : 'Ask AI ✨'}
        </button>
      </form>
    </div>
  );
}