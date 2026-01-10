import React, { useState, useRef, useCallback } from 'react';
import { CanvasBoard, CanvasBoardRef } from './components/CanvasBoard';
import { Toolbar } from './components/Toolbar';
import { AIPanel } from './components/AIPanel';
import { ToolType } from './types';
import { describeSketch, reimagineSketch, generateColorPalette } from './services/geminiService';
import { CircleAlert } from 'lucide-react';

const MAX_HISTORY = 10;
const DEFAULT_PALETTE = [
  '#000000', // Black
  '#ffffff', // White
  '#ef4444', // Red
  '#f97316', // Orange
  '#eab308', // Yellow
  '#22c55e', // Green
  '#3b82f6', // Blue
  '#a855f7', // Purple
  '#ec4899', // Pink
  '#78716c', // Stone
];

function App() {
  const [tool, setTool] = useState<ToolType>(ToolType.PEN);
  const [color, setColor] = useState<string>('#000000');
  const [brushSize, setBrushSize] = useState<number>(5);
  const [palette, setPalette] = useState<string[]>(DEFAULT_PALETTE);
  const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);
  
  // AI State
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingPalette, setIsGeneratingPalette] = useState(false);
  const [aiDescription, setAiDescription] = useState<string | null>(null);
  const [aiImage, setAiImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Undo History
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const canvasRef = useRef<CanvasBoardRef>(null);

  const handleStrokeEnd = useCallback(() => {
    if (!canvasRef.current) return;
    const imageData = canvasRef.current.getImageData();
    if (imageData) {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(imageData);
      
      if (newHistory.length > MAX_HISTORY) {
        newHistory.shift();
      }
      
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    }
  }, [history, historyIndex]);

  const handleUndo = () => {
    if (historyIndex > 0 && canvasRef.current) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      canvasRef.current.restoreState(history[newIndex]);
    }
  };

  const handleClear = () => {
    if (canvasRef.current) {
      canvasRef.current.clear();
      setAiDescription(null);
      setAiImage(null);
    }
  };

  const handleDownload = () => {
    if (canvasRef.current) {
       const canvas = document.querySelector('canvas');
       if(canvas) {
           const link = document.createElement('a');
           link.download = 'gemini-sketch.png';
           link.href = canvas.toDataURL();
           link.click();
       }
    }
  };

  const handleDescribe = async () => {
    if (!canvasRef.current) return;
    setIsLoading(true);
    setError(null);
    setAiDescription(null);
    
    try {
      const base64 = canvasRef.current.getCanvasBase64();
      const description = await describeSketch(base64);
      setAiDescription(description);
    } catch (err) {
      setError("Failed to analyze sketch. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReimagine = async (prompt: string) => {
    if (!canvasRef.current) return;
    setIsLoading(true);
    setError(null);
    setAiImage(null);
    setAiDescription(null);
    
    try {
      const base64 = canvasRef.current.getCanvasBase64();
      const result = await reimagineSketch(base64, prompt);
      
      if (result.imageUrl) {
          setAiImage(result.imageUrl);
      }
      if (result.text) {
          setAiDescription(result.text);
      }
    } catch (err) {
      setError("Failed to generate image. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGeneratePalette = async () => {
    const theme = window.prompt("Enter a theme for your color palette (e.g., 'Cyberpunk', 'Pastel Beach', 'Forest'):");
    if (!theme) return;

    setIsGeneratingPalette(true);
    setError(null);
    
    try {
      const newPalette = await generateColorPalette(theme);
      if (newPalette && newPalette.length > 0) {
        setPalette(newPalette);
        setColor(newPalette[0]);
      } else {
        setError("Could not generate palette. Try a different theme.");
      }
    } catch (err) {
      setError("Error generating palette.");
    } finally {
      setIsGeneratingPalette(false);
    }
  };

  const handleUseImage = (base64Image: string) => {
    if (canvasRef.current) {
      // If it's a data URL, good.
      canvasRef.current.drawImage(base64Image);
      setIsAIPanelOpen(false); // Close panel to show result
    }
  };

  return (
    <div className="relative w-screen h-screen bg-slate-900 overflow-hidden flex">
      {/* Canvas Area */}
      <div className="flex-1 relative h-full bg-[#f0f0f0] flex items-center justify-center overflow-hidden">
        {/* Paper texture overlay (optional aesthetic) */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
            style={{backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%23000000' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")`}} 
        />
        
        <CanvasBoard 
          ref={canvasRef}
          tool={tool}
          color={color}
          brushSize={brushSize}
          onStrokeEnd={handleStrokeEnd}
        />
      </div>

      <Toolbar
        currentTool={tool}
        setTool={setTool}
        color={color}
        setColor={setColor}
        brushSize={brushSize}
        setBrushSize={setBrushSize}
        clearCanvas={handleClear}
        downloadCanvas={handleDownload}
        undo={handleUndo}
        canUndo={historyIndex > 0}
        palette={palette}
        onGeneratePalette={handleGeneratePalette}
        isGeneratingPalette={isGeneratingPalette}
      />

      <AIPanel
        isOpen={isAIPanelOpen}
        setIsOpen={setIsAIPanelOpen}
        isLoading={isLoading}
        onDescribe={handleDescribe}
        onReimagine={handleReimagine}
        onUseImage={handleUseImage}
        aiDescription={aiDescription}
        aiImage={aiImage}
      />

      {/* Error Toast */}
      {error && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-red-500 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 z-[60]">
          <CircleAlert size={18} />
          <span className="text-sm font-medium">{error}</span>
          <button onClick={() => setError(null)} className="ml-2 hover:bg-red-600 rounded-full p-1">
             <div className="w-3 h-3 bg-white/20 rounded-full" />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;