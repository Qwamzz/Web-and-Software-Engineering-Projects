import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { ToolType, DrawPoint } from '../types';

interface CanvasBoardProps {
  tool: ToolType;
  color: string;
  brushSize: number;
  onStrokeEnd?: () => void; // For undo history hook
}

export interface CanvasBoardRef {
  clear: () => void;
  getCanvasBase64: () => string;
  restoreState: (imageData: ImageData) => void;
  getImageData: () => ImageData | null;
  drawImage: (base64: string) => void;
}

// Custom Cursor SVGs encoded
const PENCIL_CURSOR = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" fill="white"/><path d="m15 5 4 4"/></svg>') 0 24, auto`;

const ERASER_CURSOR = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" fill="white"/><path d="M9 4v16"/><path d="M15 4v16"/><path d="M4 9h16"/><path d="M4 15h16"/></svg>') 12 12, auto`;

export const CanvasBoard = forwardRef<CanvasBoardRef, CanvasBoardProps>(
  ({ tool, color, brushSize, onStrokeEnd }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const lastPoint = useRef<DrawPoint | null>(null);

    // Initialize Canvas
    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth * window.devicePixelRatio;
        canvas.height = parent.clientHeight * window.devicePixelRatio;
        canvas.style.width = `${parent.clientWidth}px`;
        canvas.style.height = `${parent.clientHeight}px`;
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          // Initialize with white background
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, parent.clientWidth, parent.clientHeight);
        }
      }

      const handleResize = () => {
         // In a real app we'd need sophisticated resize handling to preserve content. 
         // For this demo, we'll keep it simple or avoid clearing on resize if possible.
         // Just preventing full reset on minor resizes for now.
      };

      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Helper to get coordinates
    const getPoint = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent): DrawPoint | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;

      const rect = canvas.getBoundingClientRect();
      let clientX, clientY;

      if ('touches' in e) {
         if (e.touches.length === 0) return null;
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        clientX = (e as React.MouseEvent).clientX;
        clientY = (e as React.MouseEvent).clientY;
      }

      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    };

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault(); // Prevent scrolling on touch
      const point = getPoint(e);
      if (!point) return;

      setIsDrawing(true);
      lastPoint.current = point;

      // Draw a single dot
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
          ctx.beginPath();
          ctx.fillStyle = tool === ToolType.ERASER ? '#ffffff' : color;
          ctx.arc(point.x, point.y, brushSize / 2, 0, Math.PI * 2);
          ctx.fill();
      }
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
      if (!isDrawing || !lastPoint.current) return;
      e.preventDefault();

      const point = getPoint(e);
      if (!point) return;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      ctx.beginPath();
      ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
      ctx.lineTo(point.x, point.y);
      
      ctx.strokeStyle = tool === ToolType.ERASER ? '#ffffff' : color;
      ctx.lineWidth = brushSize;
      ctx.stroke();

      lastPoint.current = point;
    };

    const stopDrawing = () => {
      if (isDrawing && onStrokeEnd) {
          onStrokeEnd();
      }
      setIsDrawing(false);
      lastPoint.current = null;
    };

    // Expose methods to parent
    useImperativeHandle(ref, () => ({
      clear: () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (canvas && ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width / window.devicePixelRatio, canvas.height / window.devicePixelRatio);
        }
        if (onStrokeEnd) onStrokeEnd();
      },
      getCanvasBase64: () => {
        const canvas = canvasRef.current;
        if (!canvas) return '';
        // Return without the data prefix for API ease
        return canvas.toDataURL('image/png').split(',')[1];
      },
      getImageData: () => {
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext('2d');
          if (!canvas || !ctx) return null;
          return ctx.getImageData(0, 0, canvas.width, canvas.height);
      },
      restoreState: (imageData: ImageData) => {
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext('2d');
          if (!canvas || !ctx) return;
          ctx.putImageData(imageData, 0, 0);
      },
      drawImage: (base64: string) => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;
        
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, canvas.width / window.devicePixelRatio, canvas.height / window.devicePixelRatio);
          if (onStrokeEnd) onStrokeEnd();
        };
        img.src = base64;
      }
    }));

    return (
      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        className="w-full h-full bg-white touch-none"
        style={{
          cursor: tool === ToolType.PEN ? PENCIL_CURSOR : ERASER_CURSOR
        }}
      />
    );
  }
);

CanvasBoard.displayName = 'CanvasBoard';