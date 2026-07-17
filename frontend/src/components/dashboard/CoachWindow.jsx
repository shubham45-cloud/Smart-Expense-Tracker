import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

export default function CoachWindow({ onActionExecuted }) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { sender: 'coach', text: "Greetings user. I am your cybernetic AI Finance Coach. Ask me anything about your current budget limits, overall expenditures, or transaction speed trackers." }
    ]);
    const [inputVal, setInputVal] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!inputVal.trim() || loading) return;

        const userMsg = inputVal.trim();
        setInputVal('');
        setMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
        setLoading(true);

        try {
            const response = await axios.post("http://localhost:8000/api/ai/coach", {
                message: userMsg
            });
            const aiReply = response.data?.response || "Advisory feed failed to compute response node.";
            setMessages(prev => [...prev, { sender: 'coach', text: aiReply }]);

            if (response.data?.action_executed && response.data.action_executed !== 'none') {
                if (typeof onActionExecuted === 'function') {
                    onActionExecuted();
                }
            }
        } catch (err) {
            console.error("Coach prompt failed:", err);
            setMessages(prev => [...prev, { sender: 'coach', text: "Critical Alert: Secure connection to AI Advisor node was interrupted." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 font-mono">
            {/* Floating Toggle Bubble */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="w-14 h-14 rounded-full bg-gradient-to-tr from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white flex items-center justify-center shadow-xl hover:shadow-rose-600/30 cursor-pointer transition-all hover:scale-105 active:scale-95 border border-rose-500/25 relative group"
                >
                    {/* Neon pulse */}
                    <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-500 opacity-20 animate-ping"></span>
                    <svg className="w-6 h-6 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                </button>
            )}

            {/* Chat Window Panel */}
            {isOpen && (
                <div className="w-80 sm:w-96 h-[460px] bg-slate-950/95 backdrop-blur-xl border border-indigo-500/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-fadeIn">
                    {/* Header */}
                    <div className="bg-slate-900 border-b border-indigo-950 px-4 py-3 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <span className="relative flex h-2.5 w-2.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                            </span>
                            <span className="text-xs font-bold text-slate-350 text-indigo-400 uppercase tracking-widest">
                                AI Financial Coach
                            </span>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-slate-500 hover:text-rose-400 text-sm font-bold transition-all p-1 hover:bg-slate-800 rounded-lg cursor-pointer"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Messages Feed */}
                    <div
                        ref={scrollRef}
                        className="flex-1 p-4 overflow-y-auto space-y-3.5 scrollbar-thin scrollbar-thumb-slate-800"
                    >
                        {messages.map((m, idx) => (
                            <div
                                key={idx}
                                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
                            >
                                <div
                                    className={`max-w-[85%] rounded-xl px-3.5 py-2 text-xs leading-relaxed ${m.sender === 'user'
                                        ? 'bg-gradient-to-r from-rose-600 to-rose-700/80 text-white rounded-tr-none border border-rose-500/20'
                                        : 'bg-slate-900/90 text-slate-200 border border-slate-800 rounded-tl-none font-sans'
                                        }`}
                                >
                                    {m.text}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-slate-900/95 text-slate-400 border border-slate-800 rounded-xl rounded-tl-none px-3.5 py-2.5 text-xs flex items-center gap-1.5 font-bold">
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce"></span>
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.2s]"></span>
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.4s]"></span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Input Box Form */}
                    <form onSubmit={handleSend} className="p-3 border-t border-indigo-950/65 bg-slate-950/80 flex gap-2">
                        <input
                            type="text"
                            required
                            value={inputVal}
                            onChange={e => setInputVal(e.target.value)}
                            placeholder="Ask coach, e.g. How to save food budget?"
                            className="flex-1 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all"
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-3 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50 flex items-center justify-center"
                        >
                            <svg className="w-4 h-4 transform rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}
