import React from 'react';

export default function BudgetSettingsModal({
    isOpen,
    onClose,
    inputFood,
    setInputFood,
    inputShopping,
    setInputShopping,
    inputEntertainment,
    setInputEntertainment,
    inputTransport,
    setInputTransport,
    inputUtilities,
    setInputUtilities,
    inputOther,
    setInputOther,
    onSave
}) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md animate-fadeIn p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl relative animate-scaleUp">
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-500 hover:text-slate-200 transition-colors cursor-pointer"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <h3 className="text-lg font-black tracking-tight text-slate-100 flex items-center gap-2 mb-1">
                    <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    </svg>
                    Configure Budget Thresholds
                </h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-5">Persist custom category thresholds in MongoDB</p>

                <form onSubmit={onSave} className="space-y-4">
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
                                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 mt-1 transition-all"
                            />
                        </div>
                        <div>
                            <label className="text-[9px] uppercase tracking-widest font-extrabold text-slate-500">Utilities (₹)</label>
                            <input
                                type="number"
                                value={inputUtilities}
                                onChange={e => setInputUtilities(e.target.value)}
                                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 mt-1 transition-all"
                            />
                        </div>
                        <div>
                            <label className="text-[9px] uppercase tracking-widest font-extrabold text-slate-500">Other Limit (₹)</label>
                            <input
                                type="number"
                                value={inputOther}
                                onChange={e => setInputOther(e.target.value)}
                                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 mt-1 transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex gap-3 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 bg-slate-950/60 border border-slate-800 text-slate-400 hover:text-slate-200 font-bold text-xs py-3 rounded-xl transition-all cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-3 rounded-xl shadow-lg transition-all cursor-pointer"
                        >
                            Save Limits
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
