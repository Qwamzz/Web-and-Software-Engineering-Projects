
import React, { useState } from 'react';
import { Calculator as CalcIcon, RefreshCw, Sparkles, History, Github, LayoutGrid, Coins } from 'lucide-react';
import Calculator from './components/Calculator';
import CurrencyConverter from './components/CurrencyConverter';
import { AppMode, HistoryItem } from './types';
import { processSmartQuery } from './services/geminiService';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.CALCULATOR);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [smartQuery, setSmartQuery] = useState('');
  const [smartResult, setSmartResult] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const addHistory = (type: 'calc' | 'conv' | 'smart', result: string, query?: string) => {
    const newItem: HistoryItem = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      result,
      query,
      timestamp: new Date()
    };
    setHistory(prev => [newItem, ...prev].slice(0, 15));
  };

  const handleSmartQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!smartQuery.trim()) return;
    
    setIsProcessing(true);
    setSmartResult('');
    try {
      const response = await processSmartQuery(smartQuery);
      setSmartResult(response);
      addHistory('smart', response, smartQuery);
    } catch (error) {
      setSmartResult("Error communicating with AI assistant.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 selection:bg-indigo-500/30">
      {/* Dynamic Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
      </div>

      <header className="sticky top-0 z-50 border-b border-slate-800/50 bg-slate-950/60 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-tr from-indigo-600 to-blue-500 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/20 rotate-3">
              <LayoutGrid className="text-white" size={26} />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tighter leading-none">SMART<span className="text-indigo-400">NEXUS</span></span>
              <span className="text-[10px] font-bold text-slate-500 tracking-[0.2em] uppercase">Intelligence Engine</span>
            </div>
          </div>

          <nav className="flex items-center gap-1 bg-slate-900/50 p-1 rounded-2xl border border-slate-800 shadow-inner">
            <button
              onClick={() => setMode(AppMode.CALCULATOR)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${mode === AppMode.CALCULATOR ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'text-slate-500 hover:text-slate-200'}`}
            >
              <CalcIcon size={18} />
              Calculator
            </button>
            <button
              onClick={() => setMode(AppMode.CONVERTER)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${mode === AppMode.CONVERTER ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'text-slate-500 hover:text-slate-200'}`}
            >
              <Coins size={18} />
              Converter
            </button>
          </nav>

          <a href="#" className="hidden sm:flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
            <Github size={20} />
          </a>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
        {/* Workspace */}
        <div className="lg:col-span-8 space-y-12">
          <section className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest">
              <Sparkles size={12} />
              Next-Gen Toolset
            </div>
            <h1 className="text-5xl sm:text-6xl font-black text-white tracking-tight leading-tight">
              {mode === AppMode.CALCULATOR ? 'Precision Calculating.' : 'Grounded Exchange.'}
            </h1>
            <p className="text-slate-400 text-xl max-w-2xl">
              Professional tools enhanced by real-time intelligence for complex financial and mathematical tasks.
            </p>
          </section>

          <div className="animate-in fade-in zoom-in-95 duration-500">
            {mode === AppMode.CALCULATOR ? <Calculator onResult={(exp, res) => addHistory('calc', res, exp)} /> : <CurrencyConverter />}
          </div>

          {/* AI Assistant Panel */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-1000">
              <Sparkles size={160} className="text-indigo-500" />
            </div>
            
            <div className="relative z-10 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-3 font-bold text-white text-lg">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                    <Sparkles size={18} />
                  </div>
                  Nexus Smart Solve
                </h3>
              </div>

              <form onSubmit={handleSmartQuery} className="flex gap-3">
                <input
                  type="text"
                  value={smartQuery}
                  onChange={(e) => setSmartQuery(e.target.value)}
                  placeholder="e.g., 'What is 15% of 800 USD in EUR today?'"
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-600 text-white"
                />
                <button 
                  disabled={isProcessing}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-95 whitespace-nowrap"
                >
                  {isProcessing ? <RefreshCw className="animate-spin" size={20} /> : 'Process'}
                </button>
              </form>

              {smartResult && (
                <div className="p-6 bg-slate-950 rounded-2xl border border-indigo-500/20 text-indigo-100 animate-in fade-in slide-in-from-bottom-2">
                  <p className="leading-relaxed text-lg">{smartResult}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-slate-900/60 border border-slate-800/50 rounded-[2.5rem] p-8 flex flex-col h-[700px] shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-lg font-bold flex items-center gap-3">
                <History className="text-indigo-400" size={22} />
                Recent Activity
              </h2>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin scrollbar-thumb-slate-700">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 text-center opacity-40">
                  <History size={64} className="mb-4" />
                  <p className="text-sm font-medium">Session is empty.</p>
                </div>
              ) : (
                history.map((item) => (
                  <div key={item.id} className="p-5 bg-slate-950/40 rounded-2xl border border-slate-800 hover:border-indigo-500/30 transition-all group">
                    <div className="flex justify-between items-start mb-3">
                      <span className={`text-[10px] px-2.5 py-1 rounded-lg uppercase font-black tracking-widest ${
                        item.type === 'calc' ? 'bg-blue-500/10 text-blue-400' : 
                        item.type === 'conv' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-indigo-500/10 text-indigo-400'
                      }`}>
                        {item.type}
                      </span>
                      <span className="text-[10px] font-bold text-slate-600">
                        {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {item.query && (
                      <div className="text-slate-500 text-xs mb-2 font-medium italic line-clamp-1">{item.query}</div>
                    )}
                    <div className="text-white font-mono font-bold text-lg truncate group-hover:text-indigo-400 transition-colors">
                      {item.result}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-600/20 to-transparent border border-indigo-500/20 rounded-[2rem] p-8">
            <h4 className="font-bold text-white mb-2">Did you know?</h4>
            <p className="text-slate-400 text-sm leading-relaxed">
              Every currency conversion is verified through live Google Search results, ensuring you get the most current and accurate market data available.
            </p>
          </div>
        </div>
      </main>

      <footer className="mt-12 border-t border-slate-900 bg-slate-950 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start gap-2">
            <span className="text-lg font-black tracking-tighter">SMART<span className="text-indigo-400">NEXUS</span></span>
            <p className="text-slate-600 text-xs">A world-class engineering showcase.</p>
          </div>
          <div className="flex gap-8 text-xs font-bold text-slate-500 uppercase tracking-widest">
            <a href="#" className="hover:text-indigo-400 transition-colors">Documentation</a>
            <a href="#" className="hover:text-indigo-400 transition-colors">API Keys</a>
            <a href="#" className="hover:text-indigo-400 transition-colors">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
