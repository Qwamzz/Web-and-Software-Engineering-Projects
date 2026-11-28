
import React from 'react';
import { VisionAnalysis } from '../types';

interface AnalysisDisplayProps {
  analysis: VisionAnalysis | null;
  isLoading: boolean;
  onHoverObject: (id: string | null) => void;
}

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis, isLoading, onHoverObject }) => {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 space-y-4">
        <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
                <i className="fas fa-brain text-blue-500 animate-pulse"></i>
            </div>
        </div>
        <p className="text-slate-400 font-medium animate-pulse">Neural Mapping in Progress...</p>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center text-slate-500 space-y-4">
        <i className="fas fa-expand text-5xl opacity-20"></i>
        <p className="max-w-[200px]">Waiting for visual telemetry. Scan a subject to continue.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-[fadeIn_0.5s_ease-out]">
      <section>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center">
          <i className="fas fa-satellite mr-2 text-blue-400"></i>
          Spatial Analysis
        </h3>
        <p className="text-sm font-semibold text-slate-100 leading-relaxed bg-blue-500/5 p-3 rounded-xl border border-blue-500/10">
          {analysis.summary}
        </p>
      </section>

      <section>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center">
          <i className="fas fa-crosshairs mr-2 text-emerald-400"></i>
          Entity Classification
        </h3>
        <div className="grid grid-cols-1 gap-2">
          {analysis.objects.map((obj, i) => {
            const id = `${obj.name}-${i}`;
            const isFace = obj.type === 'face';
            return (
              <div 
                key={id} 
                onMouseEnter={() => onHoverObject(id)}
                onMouseLeave={() => onHoverObject(null)}
                className={`group glass px-4 py-3 rounded-xl transition-all border-l-4 ${
                  isFace ? 'border-pink-500 hover:bg-pink-500/10' : 'border-emerald-500 hover:bg-emerald-500/10'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-bold text-slate-200 flex items-center">
                    <i className={`fas ${isFace ? 'fa-user' : 'fa-cube'} mr-2 text-xs opacity-50`}></i>
                    {obj.name}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono ${
                    isFace ? 'text-pink-400 bg-pink-400/10' : 'text-emerald-400 bg-emerald-400/10'
                  }`}>
                    {Math.round(obj.confidence * 100)}%
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-tight">{obj.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {analysis.textExtracted && (
        <section>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center">
            <i className="fas fa-paragraph mr-2 text-amber-400"></i>
            Text Stream
          </h3>
          <div className="glass p-4 rounded-2xl bg-slate-950/60 font-mono text-xs border-l-4 border-amber-500/50 whitespace-pre-wrap">
            {analysis.textExtracted}
          </div>
        </section>
      )}

      <section>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center">
          <i className="fas fa-list-check mr-2 text-purple-400"></i>
          Heuristic Actions
        </h3>
        <div className="space-y-2">
          {analysis.suggestedActions?.map((action, i) => (
            <div key={i} className="flex items-center space-x-3 text-[11px] text-slate-300 glass p-2 rounded-lg border-slate-800">
              <i className="fas fa-chevron-right text-purple-500 text-[8px]"></i>
              <span>{action}</span>
            </div>
          ))}
        </div>
      </section>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  );
};

export default AnalysisDisplay;
