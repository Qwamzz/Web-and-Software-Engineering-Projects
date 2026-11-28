import React, { useState } from 'react';
import { Sparkles, Image as ImageIcon, MessageSquare, Loader2, X, Maximize2, Palette } from 'lucide-react';
import { AISode } from '../types';

interface AIPanelProps {
  onDescribe: () => void;
  onReimagine: (prompt: string) => void;
  onUseImage?: (base64: string) => void;
  isLoading: boolean;
  aiDescription: string | null;
  aiImage: string | null;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const AIPanel: React.FC<AIPanelProps> = ({
  onDescribe,
  onReimagine,
  onUseImage,
  isLoading,
  aiDescription,
  aiImage,
  isOpen,
  setIsOpen,
}) => {
  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<AISode>(AISode.DESCRIBE);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed right-6 top-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 rounded-full shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-105 transition-all z-50 flex items-center gap-2"
      >
        <Sparkles size={24} />
        <span className="font-semibold hidden md:inline">Ask Gemini</span>
      </button>
    );
  }

  return (
    <>
      <div className="fixed right-0 top-0 h-full w-full md:w-96 bg-slate-800/95 backdrop-blur-xl border-l border-slate-700 shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-in-out">
        {/* Header */}
        <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800">
          <div className="flex items-center gap-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
            <Sparkles size={24} className="text-blue-400" />
            <h2 className="text-xl font-bold">Gemini Assistant</h2>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 hover:bg-slate-700 rounded-full text-slate-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 bg-slate-900/50 p-1 rounded-xl">
            <button
              onClick={() => setMode(AISode.DESCRIBE)}
              className={`py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                mode === AISode.DESCRIBE
                  ? 'bg-slate-700 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Describe
            </button>
            <button
              onClick={() => setMode(AISode.REIMAGINE)}
              className={`py-2 px-4 rounded-lg text-sm font-medium transition-all ${
                mode === AISode.REIMAGINE
                  ? 'bg-slate-700 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Reimagine
            </button>
          </div>

          {mode === AISode.DESCRIBE ? (
            <div className="space-y-4">
              <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/50">
                <p className="text-sm text-slate-400 mb-4">
                  Gemini will analyze your current canvas and describe what it sees.
                </p>
                <button
                  onClick={onDescribe}
                  disabled={isLoading}
                  className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <MessageSquare size={20} />
                  )}
                  {isLoading ? 'Analyzing...' : 'Analyze Sketch'}
                </button>
              </div>

              {aiDescription && (
                <div className="bg-slate-700/30 rounded-xl p-4 border border-slate-600/50 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <h3 className="text-sm font-semibold text-blue-300 mb-2">Gemini says:</h3>
                  <p className="text-slate-200 leading-relaxed text-sm">
                    {aiDescription}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/50">
                <p className="text-sm text-slate-400 mb-4">
                  Transform your sketch into a finished artwork based on your prompt.
                </p>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="E.g., A cyberpunk city at night, realistic style..."
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg p-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none h-24 mb-3 text-sm"
                />
                <button
                  onClick={() => onReimagine(prompt)}
                  disabled={isLoading || !prompt.trim()}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <ImageIcon size={20} />
                  )}
                  {isLoading ? 'Generating...' : 'Generate Art'}
                </button>
              </div>

              {aiImage && (
                <div className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="relative group rounded-xl overflow-hidden border border-slate-600/50 bg-black/50">
                    <img
                      src={aiImage}
                      alt="AI Generated"
                      className="w-full h-auto object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                       <button 
                        onClick={() => setIsImageModalOpen(true)}
                        className="p-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full text-white transition-colors"
                        title="View Fullscreen"
                       >
                         <Maximize2 size={24} />
                       </button>
                       {onUseImage && (
                         <button 
                          onClick={() => onUseImage(aiImage)}
                          className="p-2 bg-indigo-500/80 hover:bg-indigo-500 backdrop-blur-sm rounded-full text-white transition-colors"
                          title="Import to Canvas"
                         >
                           <Palette size={24} />
                         </button>
                       )}
                    </div>
                  </div>
                  {aiDescription && (
                      <p className="text-xs text-slate-400 italic">"{aiDescription}"</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Image Modal */}
      {isImageModalOpen && aiImage && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-in fade-in duration-200">
          <button
            onClick={() => setIsImageModalOpen(false)}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
          >
            <X size={32} />
          </button>
          <img
            src={aiImage}
            alt="Full Size AI Art"
            className="max-w-full max-h-full rounded-lg shadow-2xl"
          />
        </div>
      )}
    </>
  );
};