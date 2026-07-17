import React, { useState } from 'react';
import axios from 'axios';

export default function AuthPage({ onLoginSuccess }) {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setLoading(true);

        try {
            if (isLogin) {
                // Handle Login
                const response = await axios.post("http://localhost:8000/api/auth/login", {
                    username,
                    password
                });
                const { access_token, username: loggedUser } = response.data;
                onLoginSuccess(access_token, loggedUser);
            } else {
                // Handle Register
                await axios.post("http://localhost:8000/api/auth/register", {
                    username,
                    email,
                    password
                });
                // Auto convert to login view on successful registration
                setIsLogin(true);
                setErrorMsg("Registration successful! Please login to your new session.");
                setUsername('');
                setPassword('');
                setEmail('');
            }
        } catch (err) {
            console.error(err);
            setErrorMsg(err.response?.data?.detail || "Authentication sequence failed.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-radial-gradient py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-slate-900/60 backdrop-blur-xl border border-rose-500/20 p-8 rounded-2xl shadow-2xl relative overflow-hidden shadow-rose-500/5">

                {/* Glow aesthetics */}
                <div className="absolute -top-10 -left-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-rose-500/10 rounded-full blur-3xl"></div>

                <div>
                    <div className="text-center font-mono">
                        <h1 className="text-4xl font-extrabold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-rose-400 via-fuchsia-500 to-indigo-400 font-mono drop-shadow-[0_2px_15px_rgba(244,63,94,0.3)]">
                            FINANCE.AI
                        </h1>
                        <p className="mt-2 text-sm text-slate-400">
                            {isLogin ? "Cybernetic Ledger Authorization Session" : "Deploy New Account Identifier"}
                        </p>
                    </div>
                </div>

                <form className="mt-8 space-y-6 font-mono" onSubmit={handleSubmit}>
                    {errorMsg && (
                        <div className={`p-3 rounded-lg border text-sm text-center ${errorMsg.includes("successful") ? "bg-emerald-950/45 border-emerald-500/35 text-emerald-400" : "bg-rose-950/45 border-rose-500/35 text-rose-400"}`}>
                            {errorMsg}
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className="text-xs text-indigo-400 uppercase tracking-widest block mb-1">Username</label>
                            <input
                                type="text"
                                required
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full bg-slate-950/80 border border-slate-700/60 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-all font-mono"
                                placeholder="node_identifier"
                            />
                        </div>

                        {!isLogin && (
                            <div>
                                <label className="text-xs text-indigo-400 uppercase tracking-widest block mb-1">Email Address</label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-slate-950/80 border border-slate-700/60 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-all font-mono"
                                    placeholder="name@domain.com"
                                />
                            </div>
                        )}

                        <div>
                            <label className="text-xs text-indigo-400 uppercase tracking-widest block mb-1">Passkey</label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-slate-950/80 border border-slate-700/60 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-all font-mono"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="group relative w-full flex justify-center py-3.5 px-4 border border-rose-500/40 text-sm font-medium rounded-xl text-white bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 transition-all transform hover:-translate-y-0.5 shadow-lg shadow-rose-600/10 active:translate-y-0 disabled:opacity-50"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                isLogin ? "INITIALIZE SESSION" : "DEPLOY PROFILE"
                            )}
                        </button>
                    </div>
                </form>

                <div className="text-center font-mono mt-4">
                    <button
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setErrorMsg('');
                        }}
                        className="text-xs text-slate-400 hover:text-rose-400 transition-all underline decoration-slate-600"
                    >
                        {isLogin ? "Need a new security node? Create account" : "Exist in directory? Authorize here"}
                    </button>
                </div>
            </div>
        </div>
    );
}
