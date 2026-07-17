import React from 'react';

export default function ExpenseLedger({
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    filteredExpenses,
    onDelete
}) {
    const categoryColors = {
        Food: 'border-emerald-500/20 bg-emerald-500/5 text-emerald-400',
        Transport: 'border-blue-500/20 bg-blue-500/5 text-blue-400',
        Entertainment: 'border-purple-500/20 bg-purple-505/5 text-purple-400',
        Shopping: 'border-pink-500/20 bg-pink-505/5 text-pink-400',
        Utilities: 'border-yellow-500/20 bg-yellow-505/5 text-yellow-405 text-yellow-400',
        Other: 'border-slate-800/60 bg-slate-900/10 text-slate-400'
    };

    return (
        <div className="rounded-2xl border border-slate-800/80 p-5 bg-slate-900/20 backdrop-blur-xl shadow-lg">
            <div className="flex flex-col gap-3 mb-4">
                <h2 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    Recent Transacted Ledger
                </h2>

                {/* Search & Category Filter Controls */}
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search merchant..."
                        className="flex-1 min-w-0 bg-slate-950/80 border border-slate-800 rounded-xl px-2.5 py-2 text-[10px] text-slate-250 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all font-semibold"
                    />
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="bg-slate-950/80 border border-slate-800 rounded-xl px-2.5 py-2 text-[10px] focus:outline-none focus:border-indigo-500 text-slate-350 transition-all cursor-pointer font-bold uppercase text-slate-400"
                    >
                        <option value="All">All Categories</option>
                        <option value="Food">Food</option>
                        <option value="Transport">Transport</option>
                        <option value="Entertainment">Entertainment</option>
                        <option value="Shopping">Shopping</option>
                        <option value="Utilities">Utilities</option>
                        <option value="Other">Other</option>
                    </select>
                </div>
            </div>

            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
                {filteredExpenses.length > 0 ? (
                    filteredExpenses.map((expense) => {
                        const colorClass = categoryColors[expense.category] || categoryColors.Other;

                        return (
                            <div key={expense.id} className="flex justify-between items-center p-3 bg-slate-950/40 border border-slate-900 rounded-xl group hover:border-rose-500/20 transition-all duration-300">
                                <div>
                                    <p className="text-xs font-bold text-slate-202 text-slate-200 tracking-wide">{expense.merchant}</p>
                                    <div className="flex items-center gap-1.5 mt-1 text-[9px] text-slate-500 font-semibold uppercase">
                                        <span>{expense.date}</span>
                                        <span className="w-1 h-1 rounded-full bg-slate-800"></span>
                                        <span className={`px-1.5 py-0.5 rounded-md border text-[8px] font-black uppercase ${colorClass}`}>{expense.category}</span>
                                        {expense.account && (
                                            <>
                                                <span className="w-1 h-1 rounded-full bg-slate-800"></span>
                                                <span className="px-1.5 py-0.5 rounded-md border border-slate-800 bg-slate-950/40 text-indigo-400 text-[8px] font-black uppercase">💳 {expense.account}</span>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-extrabold text-slate-300">₹{expense.amount}</span>
                                    <button
                                        onClick={() => onDelete(expense)}
                                        className="text-slate-600 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer"
                                        title="Purge Transaction"
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="text-center py-6 text-[10px] text-slate-600 font-bold uppercase tracking-wider">
                        No matching transaction entries
                    </div>
                )}
            </div>
        </div>
    );
}
