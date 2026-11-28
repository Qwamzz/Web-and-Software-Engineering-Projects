
import React, { useState } from 'react';
import { ArrowLeftRight, RefreshCw, ExternalLink, Info, Globe, Landmark } from 'lucide-react';
import { convertCurrency } from '../services/geminiService';
import { ConversionResult } from '../types';

const CURRENCIES = [
  { code: 'USD', name: 'US Dollar', flag: '🇺🇸' },
  { code: 'EUR', name: 'Euro', flag: '🇪🇺' },
  { code: 'GBP', name: 'British Pound', flag: '🇬🇧' },
  { code: 'NGN', name: 'Nigerian Naira', flag: '🇳🇬' },
  { code: 'GHS', name: 'Ghana Cedi', flag: '🇬🇭' },
  { code: 'ZAR', name: 'SA Rand', flag: '🇿🇦' },
  { code: 'KES', name: 'Kenyan Shilling', flag: '🇰🇪' },
  { code: 'JPY', name: 'Japanese Yen', flag: '🇯🇵' },
  { code: 'INR', name: 'Indian Rupee', flag: '🇮🇳' },
  { code: 'AED', name: 'UAE Dirham', flag: '🇦🇪' },
  { code: 'SAR', name: 'Saudi Riyal', flag: '🇸🇦' },
  { code: 'CAD', name: 'Canadian Dollar', flag: '🇨🇦' },
  { code: 'AUD', name: 'Australian Dollar', flag: '🇦🇺' },
  { code: 'CNY', name: 'Chinese Yuan', flag: '🇨🇳' },
  { code: 'BTC', name: 'Bitcoin', flag: '₿' },
];

const CurrencyConverter: React.FC = () => {
  const [amount, setAmount] = useState<string>('1');
  const [from, setFrom] = useState<string>('USD');
  const [to, setTo] = useState<string>('NGN');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ConversionResult | null>(null);

  const handleConvert = async () => {
    if (!amount || isNaN(Number(amount))) return;
    setLoading(true);
    try {
      const data = await convertCurrency(from, to, Number(amount));
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const swap = () => {
    setFrom(to);
    setTo(from);
    setResult(null);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="bg-slate-900/60 p-6 sm:p-10 rounded-[3rem] border border-slate-800/50 backdrop-blur-3xl shadow-2xl">
        <div className="flex justify-between items-center mb-10">
          <h2 className="text-2xl font-black flex items-center gap-3 text-white tracking-tight">
            <Globe className="text-indigo-400" />
            Global Markets
          </h2>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Grounding
          </div>
        </div>

        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-[1fr,auto,1fr] gap-6 items-end">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Transaction Amount</label>
              <div className="relative group">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-800/50 rounded-2xl px-6 py-5 text-2xl font-bold focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white shadow-inner"
                  placeholder="0.00"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 font-mono text-sm">{from}</div>
              </div>
            </div>

            <div className="flex justify-center pb-3">
              <button 
                onClick={swap} 
                className="p-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-indigo-400 transition-all active:rotate-180 border border-slate-700/50 shadow-xl"
                title="Swap Currencies"
              >
                <ArrowLeftRight size={22} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Source Currency</label>
                <select 
                  value={from} 
                  onChange={(e) => setFrom(e.target.value)} 
                  className="w-full bg-slate-950/60 border border-slate-800/50 rounded-2xl px-5 py-5 text-lg font-bold text-white appearance-none cursor-pointer focus:ring-2 focus:ring-indigo-500"
                >
                  {CURRENCIES.map(c => <option key={c.code} value={c.code} className="bg-slate-900">{c.flag} {c.code} — {c.name}</option>)}
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Target Currency</label>
                <select 
                  value={to} 
                  onChange={(e) => setTo(e.target.value)} 
                  className="w-full bg-slate-950/60 border border-slate-800/50 rounded-2xl px-5 py-5 text-lg font-bold text-white appearance-none cursor-pointer focus:ring-2 focus:ring-indigo-500"
                >
                  {CURRENCIES.map(c => <option key={c.code} value={c.code} className="bg-slate-900">{c.flag} {c.code} — {c.name}</option>)}
                </select>
              </div>
            </div>
          </div>

          <button
            onClick={handleConvert}
            disabled={loading}
            className="w-full group bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-4 transition-all active:scale-[0.98] shadow-2xl shadow-indigo-600/30 overflow-hidden relative"
          >
            <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            {loading ? <RefreshCw className="animate-spin" size={24} /> : (
              <>
                <Landmark size={20} />
                ANALYZE MARKET RATES
              </>
            )}
          </button>
        </div>

        {result && (
          <div className="mt-10 space-y-4 animate-in fade-in slide-in-from-top-6 duration-500">
            <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-[2rem] p-8 shadow-inner">
              <div className="prose prose-invert max-w-none text-indigo-50/90 text-lg leading-relaxed font-medium">
                {result.text}
              </div>
            </div>
          </div>
        )}
      </div>

      {result && result.sources.length > 0 && (
        <div className="bg-slate-900/40 p-8 rounded-[2.5rem] border border-slate-800/50 backdrop-blur-2xl">
          <h3 className="text-[10px] font-black text-slate-500 mb-6 flex items-center gap-2 uppercase tracking-[0.2em]">
            <Info size={14} className="text-indigo-400" /> Grounding Evidence
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {result.sources.map((source, i) => (
              <a
                key={i}
                href={source.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 rounded-2xl bg-slate-950/40 border border-slate-800/50 hover:border-indigo-500/40 transition-all group"
              >
                <div className="flex flex-col gap-0.5 overflow-hidden">
                  <span className="text-xs text-white font-bold truncate group-hover:text-indigo-400">{source.title}</span>
                  <span className="text-[10px] text-slate-600 truncate">{new URL(source.uri).hostname}</span>
                </div>
                <ExternalLink size={14} className="text-slate-700 group-hover:text-indigo-400 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CurrencyConverter;
