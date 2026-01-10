
import React, { useState, useCallback } from 'react';
import { analyzeImage } from './services/geminiService';
import { VisionAnalysis, HistoryItem, VisionMode } from './types';
import CameraView from './components/CameraView';
import AnalysisDisplay from './components/AnalysisDisplay';
import DetectionOverlay from './components/DetectionOverlay';

const App: React.FC = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<VisionAnalysis | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [lastImage, setLastImage] = useState<string | null>(null);
  const [mode, setMode] = useState<VisionMode>('general');
  const [hoveredObjectId, setHoveredObjectId] = useState<string | null>(null);

  const handleCapture = useCallback(async (base64: string) => {
    setIsAnalyzing(true);
    setLastImage(base64);
    setCurrentAnalysis(null);
    try {
      const result = await analyzeImage(base64, mode);
      setCurrentAnalysis(result);
      setHistory(prev => [{
        id: Date.now().toString(),
        image: base64,
        analysis: result
      }, ...prev].slice(0, 8));
    } catch (err) {
      console.error(err);
      alert("Analysis engine failure. The model may be overloaded. Please try again.");
      setLastImage(null);
    } finally {
      setIsAnalyzing(false);
    }
  }, [mode]);

  const toggleMode = (newMode: VisionMode) => {
    setMode(newMode);
    setCurrentAnalysis(null);
    setLastImage(null);
  };

  return (
    <div className="min-h-screen h-[100dvh] bg-[#020617] text-slate-200 selection:bg-blue-500/30 overflow-x-hidden flex flex-col">
      {/* HUD Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-900/90 backdrop-blur-xl px-4 py-3 md:px-6 md:py-4 flex justify-between items-center border-b border-slate-800/80 shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="absolute -inset-1 bg-blue-500 rounded-xl blur opacity-30"></div>
            <div className="relative w-8 h-8 md:w-10 md:h-10 bg-slate-950 rounded-lg md:rounded-xl flex items-center justify-center border border-slate-700">
              <i className="fas fa-radar text-blue-400 text-sm md:text-lg"></i>
            </div>
          </div>
          <div className="leading-tight">
            <h1 className="font-black text-sm md:text-xl tracking-tighter italic text-white">VISION<span className="text-blue-500">QUEST</span></h1>
            <div className="flex items-center space-x-1">
              <span className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></span>
              <span className="text-[8px] uppercase tracking-[0.2em] text-emerald-400 font-black">Online</span>
            </div>
          </div>
        </div>

        {/* TOP RIGHT MODE SWITCHER */}
        <div className="flex items-center">
          <div className="flex bg-black/60 p-1 rounded-xl border border-slate-700/50 shadow-inner">
            {[
              { id: 'general', icon: 'fa-shapes', label: 'STD' },
              { id: 'face_detect', icon: 'fa-user-focus', label: 'FACE' },
              { id: 'ocr_pro', icon: 'fa-file-lines', label: 'OCR' }
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => toggleMode(m.id as VisionMode)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black transition-all duration-200 ${
                  mode === m.id 
                  ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)] scale-105 ring-1 ring-blue-400' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <i className={`fas ${m.icon} ${mode === m.id ? 'text-white' : 'text-slate-400'} text-xs`}></i>
                <span className="hidden sm:inline tracking-widest">{m.label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex-1 pt-20 md:pt-28 pb-6 px-4 md:px-6 max-w-[1600px] mx-auto w-full grid grid-cols-1 xl:grid-cols-12 gap-4 md:gap-6 overflow-y-auto">
        
        {/* Primary Viewport */}
        <div className="xl:col-span-8 flex flex-col space-y-4">
          <div className="relative aspect-[4/5] md:aspect-video xl:aspect-auto xl:h-[62vh] group bg-slate-950 rounded-[1.5rem] md:rounded-[2.5rem] border-2 border-slate-800/50 overflow-hidden shadow-2xl">
            {lastImage ? (
              <div className="relative w-full h-full animate-[zoomIn_0.3s_ease-out]">
                <img src={lastImage} className={`w-full h-full object-cover transition-opacity duration-500 ${isAnalyzing ? 'opacity-40' : 'opacity-85'}`} alt="Captured Feed" />
                {currentAnalysis && (
                  <DetectionOverlay 
                    objects={currentAnalysis.objects} 
                    hoveredId={hoveredObjectId}
                  />
                )}
                {isAnalyzing && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <div className="flex flex-col items-center space-y-4">
                      <div className="w-12 h-12 border-[3px] border-blue-500 border-t-transparent rounded-full animate-spin shadow-[0_0_20px_rgba(37,99,235,0.3)]"></div>
                      <span className="text-blue-400 font-mono text-[11px] font-black uppercase tracking-[0.3em] animate-pulse">Neural Mapping...</span>
                    </div>
                  </div>
                )}
                {!isAnalyzing && (
                  <button 
                    onClick={() => { setLastImage(null); setCurrentAnalysis(null); }}
                    className="absolute top-5 right-5 w-12 h-12 rounded-2xl bg-slate-900 border-2 border-slate-700 flex items-center justify-center text-white hover:border-blue-500 hover:bg-slate-800 active:scale-95 transition-all shadow-xl z-20"
                    aria-label="Reset Camera"
                  >
                    <i className="fas fa-rotate-left text-sm"></i>
                  </button>
                )}
              </div>
            ) : (
              <CameraView onCapture={handleCapture} isAnalyzing={isAnalyzing} />
            )}
            
            {/* Viewport Decoration */}
            <div className="absolute top-5 left-5 pointer-events-none flex flex-col space-y-2">
              <div className="bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg text-[9px] font-black font-mono border border-blue-500/30 text-blue-100 flex items-center w-fit shadow-lg">
                <div className="w-1.5 h-1.5 bg-red-600 rounded-full mr-2 animate-pulse shadow-[0_0_8px_rgba(220,38,38,0.8)]"></div>
                LIVE // {mode.toUpperCase()}
              </div>
            </div>
          </div>

          {/* Telemetry Grid */}
          <div className="hidden sm:grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Mode', value: mode.split('_')[0].toUpperCase(), color: 'text-blue-400' },
              { label: 'Intelligence', value: '3.0 PRO', color: 'text-emerald-400' },
              { label: 'Spatial', value: currentAnalysis ? 'Mapped' : 'Idle', color: 'text-amber-400' },
              { label: 'History', value: history.length, color: 'text-purple-400' }
            ].map((stat, i) => (
              <div key={i} className="bg-slate-900/40 backdrop-blur border border-slate-800/60 p-4 rounded-2xl">
                <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</div>
                <div className={`text-base font-mono ${stat.color} font-black`}>{stat.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Intelligence Panel */}
        <aside className="xl:col-span-4 h-full">
          <div className="bg-slate-900/30 backdrop-blur-md rounded-[2rem] border border-slate-800/80 flex flex-col max-h-[50vh] xl:max-h-[calc(100dvh-140px)] overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-slate-800/80 bg-slate-950/40">
              <h2 className="font-black text-[11px] tracking-[0.2em] uppercase flex items-center text-slate-300">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-3 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></span>
                Analysis Stream
              </h2>
            </div>
            
            <div className="flex-1 overflow-y-auto p-5 md:p-7 scrollbar-hide space-y-8">
              <AnalysisDisplay 
                analysis={currentAnalysis} 
                isLoading={isAnalyzing} 
                onHoverObject={setHoveredObjectId}
              />
            </div>

            {/* Visual History */}
            {history.length > 0 && (
              <div className="p-4 bg-slate-950/60 border-t border-slate-800/80">
                <div className="flex space-x-3 overflow-x-auto pb-1 scrollbar-hide">
                  {history.map((item) => (
                    <button 
                      key={item.id} 
                      onClick={() => {
                        setCurrentAnalysis(item.analysis);
                        setLastImage(item.image);
                      }}
                      className={`flex-shrink-0 relative w-14 h-14 rounded-xl overflow-hidden transition-all duration-200 ${lastImage === item.image ? 'ring-2 ring-blue-500 scale-105' : 'opacity-60 hover:opacity-100'} border border-slate-700`}
                    >
                      <img src={item.image} className="w-full h-full object-cover" alt="History Entry" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </main>

      <style>{`
        @keyframes zoomIn {
          from { opacity: 0; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default App;
