
import React, { useRef, useEffect, useState, useCallback } from 'react';

interface CameraViewProps {
  onCapture: (base64: string) => void;
  isAnalyzing: boolean;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture, isAnalyzing }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [errorType, setErrorType] = useState<'permission' | 'notfound' | 'other' | null>(null);
  const [streamActive, setStreamActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');

  const startCamera = async () => {
    setStreamActive(false);
    setErrorType(null);
    
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
    }

    try {
      const constraints = { 
        video: { 
          facingMode: facingMode,
          width: { ideal: 1920 }, 
          height: { ideal: 1080 } 
        } 
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        try {
          await videoRef.current.play();
          // Short delay to allow hardware to stabilize
          setTimeout(() => setStreamActive(true), 600);
        } catch (playError) {
          console.error("Video play failed:", playError);
          setErrorType('other');
        }
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorType('permission');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setErrorType('notfound');
      } else {
        setErrorType('other');
      }
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
      }
    };
  }, [facingMode]);

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  const captureFrame = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (videoRef.current && canvasRef.current && streamActive) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        const width = videoRef.current.videoWidth;
        const height = videoRef.current.videoHeight;
        if (width === 0 || height === 0) return;

        canvasRef.current.width = width;
        canvasRef.current.height = height;
        context.drawImage(videoRef.current, 0, 0, width, height);
        
        const base64 = canvasRef.current.toDataURL('image/jpeg', 0.85);
        onCapture(base64);
      }
    }
  }, [onCapture, streamActive]);

  const renderError = () => {
    const messages = {
      permission: { title: "Permission Required", body: "Camera access is restricted. Please enable it in Settings > Privacy.", icon: "fa-lock" },
      notfound: { title: "Camera Missing", body: "No camera sensor found on this device.", icon: "fa-video-slash" },
      other: { title: "Sensor Error", body: "Failed to connect to video stream. Try refreshing.", icon: "fa-triangle-exclamation" }
    };
    const { title, body, icon } = messages[errorType!] || messages.other;

    return (
      <div className="absolute inset-0 flex items-center justify-center bg-[#020617] p-8 text-center z-20">
        <div className="max-w-xs animate-[fadeIn_0.4s_ease-out]">
          <i className={`fas ${icon} text-red-500 text-3xl mb-4`}></i>
          <h2 className="text-lg font-black text-white mb-2 italic tracking-tight">{title}</h2>
          <p className="text-slate-400 text-[10px] mb-6 leading-relaxed uppercase tracking-widest">{body}</p>
          <button onClick={startCamera} className="w-full py-3 bg-blue-600 rounded-xl text-[10px] font-black tracking-widest">RETRY SENSOR INITIALIZATION</button>
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full h-full bg-black rounded-[1.5rem] md:rounded-[2.5rem] overflow-hidden shadow-inner">
      {errorType ? renderError() : (
        <>
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted
            className={`w-full h-full object-cover transition-opacity duration-700 ${streamActive ? 'opacity-85' : 'opacity-0'}`}
          />
          <canvas ref={canvasRef} className="hidden" />
          
          {!streamActive && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950">
              <div className="w-8 h-8 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-3"></div>
              <span className="text-[9px] font-mono text-blue-400 uppercase tracking-widest animate-pulse">Initializing Lens...</span>
            </div>
          )}

          {/* Viewport Overlay */}
          <div className="absolute inset-0 pointer-events-none border-[20px] border-transparent">
              <div className="absolute inset-0 border border-white/5"></div>
              {isAnalyzing && (
                <div className="absolute top-0 left-0 w-full h-1 bg-cyan-400/50 shadow-[0_0_20px_rgba(34,211,238,1)] animate-[scan_2s_infinite]"></div>
              )}
          </div>

          {/* Optimized Controls Area */}
          <div className="absolute bottom-6 md:bottom-10 left-0 right-0 flex items-center justify-center space-x-6 md:space-x-12 px-8 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <button 
              onPointerDown={(e) => { e.stopPropagation(); toggleCamera(); }}
              disabled={isAnalyzing}
              className="w-10 h-10 md:w-12 md:h-12 rounded-full glass border border-slate-700/50 flex items-center justify-center text-slate-300 active:scale-90 transition-transform"
            >
              <i className="fas fa-camera-rotate text-sm md:text-lg"></i>
            </button>

            <button 
              onPointerDown={captureFrame}
              disabled={isAnalyzing || !streamActive}
              className={`relative flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full bg-slate-900 border-4 transition-all duration-200 transform active:scale-90 shadow-2xl ${
                isAnalyzing ? 'border-blue-900' : 'border-blue-500 shadow-[0_0_40px_rgba(37,99,235,0.4)]'
              }`}
              style={{ touchAction: 'manipulation' }}
            >
              {isAnalyzing ? (
                <i className="fas fa-circle-notch fa-spin text-blue-500 text-lg"></i>
              ) : (
                <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center transition-all ${
                  streamActive ? 'bg-gradient-to-br from-blue-600 to-cyan-400' : 'bg-slate-800'
                }`}>
                  <i className="fas fa-camera text-white text-base md:text-lg"></i>
                </div>
              )}
            </button>

            <div className="w-10 h-10 md:w-12 md:h-12 opacity-0 pointer-events-none"></div> 
          </div>
        </>
      )}

      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default CameraView;
