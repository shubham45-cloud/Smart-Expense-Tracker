import React from 'react';

export default function RecurringSubscriptions({
    recurringExpenses,
    newSubName,
    setNewSubName,
    newSubAmount,
    setNewSubAmount,
    newSubCategory,
    setNewSubCategory,
    newSubFrequency,
    setNewSubFrequency,
    onSubmitNewRecurring
}) {
    return (
        <div className="rounded-2xl border border-slate-800/80 p-5 bg-slate-900/20 backdrop-blur-xl shadow-lg space-y-4">
            <h2 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0" />
                </svg>
                Recurring Subscriptions Tracker
            </h2>

            {/* List of active subscriptions */}
            <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
                {recurringExpenses.length > 0 ? (
                    recurringExpenses.map(sub => (
                        <div key={sub._id} className="flex justify-between items-center p-2.5 bg-slate-950/40 border border-slate-900 rounded-xl">
                            <div>
                                <p className="text-[11px] font-bold text-slate-205 text-slate-200">{sub.name}</p>
                                <p className="text-[8px] text-indigo-400/85 font-bold uppercase tracking-wider mt-0.5">{sub.frequency} • Next: {sub.next_due}</p>
                            </div>
                            <span className="text-[11px] font-black text-slate-350">₹{sub.amount}</span>
                        </div>
                    ))
                ) : (
                    <p className="text-[9px] text-slate-600 font-bold uppercase text-center py-4 tracking-wider">No active recurring bills logged</p>
                )}
            </div>

            {/* Inline Quick Add Form */}
            <form onSubmit={onSubmitNewRecurring} className="border-t border-slate-850/60 pt-3 space-y-2">
                <p className="text-[8px] font-extrabold text-slate-500 uppercase tracking-wider">Add New Subscription</p>
                <div className="grid grid-cols-2 gap-2">
                    <input
                        type="text"
                        placeholder="Netflix, Spotify..."
                        value={newSubName}
                        onChange={e => setNewSubName(e.target.value)}
                        className="bg-slate-950/80 border border-slate-800 rounded-xl px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-650"
                    />
                    <input
                        type="number"
                        placeholder="Amount ₹"
                        value={newSubAmount}
                        onChange={e => setNewSubAmount(e.target.value)}
                        className="bg-slate-950/80 border border-slate-800 rounded-xl px-2.5 py-1.5 text-[10px] text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-655"
                    />
                </div>
                <button type="submit" className="w-full bg-indigo-600/20 border border-indigo-500/30 hover:bg-indigo-600/30 text-indigo-400 font-bold text-[9px] py-2 rounded-xl transition-all uppercase tracking-wider cursor-pointer">
                    Register Subscription
                </button>
            </form>
        </div>
    );
}
