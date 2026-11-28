import React from 'react';
import { Pencil, Eraser, Trash2, Download, Undo, Sparkles } from 'lucide-react';
import { ToolType } from '../types';

interface ToolbarProps {
  currentTool: ToolType;
  setTool: (tool: ToolType) => void;
  color: string;
  setColor: (color: string) => void;
  brushSize: number;
  setBrushSize: (size: number) => void;
  clearCanvas: () => void;
  downloadCanvas: () => void;
  undo: () => void;
  canUndo: boolean;
  palette: string[];
  onGeneratePalette: () => void;
  isGeneratingPalette: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  currentTool,
  setTool,
  color,
  setColor,
  brushSize,
  setBrushSize,
  clearCanvas,
  downloadCanvas,
  undo,
  canUndo,
  palette,
  onGeneratePalette,
  isGeneratingPalette,
}) => {
  return (
    <div className="fixed left-4 top-1/2 -translate-y-1/2 bg-slate-800/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-700 flex flex-col gap-6 z-50 w-20 items-center max-h-[90vh] overflow-y-auto no-scrollbar">
      {/* Tools */}
      <div className="flex flex-col gap-3 w-full">
        <button
          onClick={() => setTool(ToolType.PEN)}
          className={`p-3 rounded-xl transition-all ${
            currentTool === ToolType.PEN
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'bg-slate-700 text-slate-400 hover:bg-slate-600 hover:text-white'
          }`}
          title="Pencil"
        >
          <Pencil size={24} />
        </button>
        <button
          onClick={() => setTool(ToolType.ERASER)}
          className={`p-3 rounded-xl transition-all ${
            currentTool === ToolType.ERASER
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'bg-slate-700 text-slate-400 hover:bg-slate-600 hover:text-white'
          }`}
          title="Eraser"
        >
          <Eraser size={24} />
        </button>
      </div>

      <div className="h-px w-full bg-slate-700" />

      {/* Brush Size */}
      <div className="flex flex-col gap-2 w-full items-center">
        <span className="text-xs text-slate-400 font-medium">Size</span>
        <input
          type="range"
          min="1"
          max="50"
          value={brushSize}
          onChange={(e) => setBrushSize(parseInt(e.target.value))}
          className="h-32 w-2 appearance-none bg-slate-700 rounded-full outline-none writing-mode-vertical"
          style={{ writingMode: 'vertical-lr', direction: 'rtl' }} 
        />
        <div 
            className="rounded-full bg-white transition-all duration-200"
            style={{ width: Math.min(brushSize, 24), height: Math.min(brushSize, 24) }}
        />
      </div>

      <div className="h-px w-full bg-slate-700" />

      {/* Colors */}
      <div className="flex flex-col gap-2 w-full items-center relative">
         <button
          onClick={onGeneratePalette}
          disabled={isGeneratingPalette}
          className={`p-2 rounded-full mb-2 transition-all ${isGeneratingPalette ? 'animate-pulse bg-indigo-500/50' : 'bg-slate-700 hover:bg-indigo-600 text-indigo-400 hover:text-white'}`}
          title="AI Magic Palette"
        >
          <Sparkles size={16} />
        </button>
        
        {palette.map((c) => (
          <button
            key={c}
            onClick={() => {
              setColor(c);
              setTool(ToolType.PEN);
            }}
            className={`w-6 h-6 rounded-full border-2 transition-transform ${
              color === c && currentTool === ToolType.PEN
                ? 'border-white scale-125'
                : 'border-transparent hover:scale-110'
            }`}
            style={{ backgroundColor: c }}
            title={c}
          />
        ))}
        <input
          type="color"
          value={color}
          onChange={(e) => {
             setColor(e.target.value);
             setTool(ToolType.PEN);
          }}
          className="w-8 h-8 rounded-full overflow-hidden cursor-pointer border-none bg-transparent mt-1"
        />
      </div>

      <div className="h-px w-full bg-slate-700" />

      {/* Actions */}
      <div className="flex flex-col gap-3 w-full">
         <button
          onClick={undo}
          disabled={!canUndo}
          className={`p-3 rounded-xl transition-all ${
             !canUndo
             ? 'opacity-50 cursor-not-allowed bg-slate-700/50 text-slate-500' 
             : 'bg-slate-700 text-slate-400 hover:bg-slate-600 hover:text-white'
          }`}
          title="Undo"
        >
          <Undo size={20} />
        </button>
        <button
          onClick={clearCanvas}
          className="p-3 rounded-xl bg-slate-700 text-slate-400 hover:bg-red-500/20 hover:text-red-400 transition-all"
          title="Clear Canvas"
        >
          <Trash2 size={20} />
        </button>
        <button
          onClick={downloadCanvas}
          className="p-3 rounded-xl bg-slate-700 text-slate-400 hover:bg-green-500/20 hover:text-green-400 transition-all"
          title="Save Image"
        >
          <Download size={20} />
        </button>
      </div>
    </div>
  );
};