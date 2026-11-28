
import React from 'react';
import { DetectedObject } from '../types';

interface DetectionOverlayProps {
  objects: DetectedObject[];
  hoveredId: string | null;
}

const DetectionOverlay: React.FC<DetectionOverlayProps> = ({ objects, hoveredId }) => {
  return (
    <svg 
      className="absolute inset-0 w-full h-full pointer-events-none" 
      viewBox="0 0 1000 1000" 
      preserveAspectRatio="none"
    >
      {objects.map((obj, i) => {
        if (!obj.boundingBox) return null;
        const { ymin, xmin, ymax, xmax } = obj.boundingBox;
        const width = xmax - xmin;
        const height = ymax - ymin;
        const isFace = obj.type === 'face';
        const isHovered = hoveredId === `${obj.name}-${i}`;
        
        const color = isFace ? '#ff007f' : '#00f2ff';
        const opacity = isHovered ? 0.8 : 0.4;

        return (
          <g key={i}>
            {/* Bounding Box */}
            <rect
              x={xmin}
              y={ymin}
              width={width}
              height={height}
              fill="transparent"
              stroke={color}
              strokeWidth={isHovered ? "4" : "2"}
              strokeDasharray={isFace ? "10,5" : "none"}
              style={{ transition: 'all 0.3s ease', opacity }}
            />
            
            {/* Corners */}
            <path d={`M ${xmin} ${ymin+20} L ${xmin} ${ymin} L ${xmin+20} ${ymin}`} stroke={color} strokeWidth="4" fill="none" />
            <path d={`M ${xmax-20} ${ymin} L ${xmax} ${ymin} L ${xmax} ${ymin+20}`} stroke={color} strokeWidth="4" fill="none" />
            <path d={`M ${xmin} ${ymax-20} L ${xmin} ${ymax} L ${xmin+20} ${ymax}`} stroke={color} strokeWidth="4" fill="none" />
            <path d={`M ${xmax-20} ${ymax} L ${xmax} ${ymax} L ${xmax} ${ymax-20}`} stroke={color} strokeWidth="4" fill="none" />

            {/* Label */}
            <g transform={`translate(${xmin}, ${ymin - 25})`}>
              <rect 
                x="0" 
                y="0" 
                width={obj.name.length * 10 + 20} 
                height="20" 
                fill={color} 
                rx="4" 
                style={{ opacity: isHovered ? 1 : 0.7 }}
              />
              <text 
                x="10" 
                y="14" 
                fill="white" 
                fontSize="12" 
                fontWeight="bold" 
                fontFamily="monospace"
              >
                {obj.name.toUpperCase()}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
};

export default DetectionOverlay;
