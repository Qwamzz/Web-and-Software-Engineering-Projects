
import React from 'react';
import { Color, PieceSymbol } from '../types';

interface ChessPieceProps {
  type: PieceSymbol;
  color: Color;
  className?: string;
}

const ChessPiece: React.FC<ChessPieceProps> = ({ type, color, className = "" }) => {
  const isWhite = color === 'w';
  const fill = isWhite ? "#ffffff" : "#000000";
  const stroke = isWhite ? "#000000" : "#ffffff";

  // Simplified high-quality SVG paths for chess pieces
  const getPiecePath = () => {
    switch (type) {
      case 'p':
        return <path d="M12 40s5-1.5 5-5.5V31c0-1.5-2.5-4.5-2.5-4.5s-2.5-3-2.5-4.5 2.5-4.5 2.5-4.5V14c0-2-2-4-2.5-4.5S9.5 8 12 8s5 1 4.5 1.5S14 12 14 14v3.5s2.5 0 2.5 4.5-2.5 4.5-2.5 4.5 2.5 3 2.5 4.5v3.5c0 4 5 5.5 5 5.5v3H7v-3z" transform="scale(1.2) translate(-2, -2)" />;
      case 'r':
        return <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" transform="scale(1.1) translate(-2, -2)" fill="none" stroke={stroke} strokeWidth="1.5" />;
      case 'n':
        return <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" transform="scale(1.1) translate(-2, -2)" />;
      case 'b':
        return <path d="M9 36c3.39-.97 10.11-1.25 13.5-1 3.39-.25 10.11.03 13.5 1s.81 1.03-.5 1.5c-3.39.97-10.11 1.25-13.5 1-3.39.25-10.11-.03-13.5-1-1.31-.47-.81-1.5-.5-1.5z" transform="scale(1.1) translate(-2, -2)" />;
      case 'q':
        return <path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-5.5-13.5V25l-7-11 2 12z" transform="scale(1.1) translate(-2, -2)" />;
      case 'k':
        return <path d="M22.5 11.5V8.5h-3v3h-3v3h3v3h3v-3h3v-3h-3zM9 36c3.39-.97 10.11-1.25 13.5-1 3.39-.25 10.11.03 13.5 1" transform="scale(1.1) translate(-2, -2)" />;
      default:
        return null;
    }
  };

  // Using standard Lucide-style or simplified representation for brevity and style
  const pieceMap: Record<string, string> = {
    'wp': '♙', 'wr': '♖', 'wn': '♘', 'wb': '♗', 'wq': '♕', 'wk': '♔',
    'bp': '♟', 'br': '♜', 'bn': '♞', 'bb': '♝', 'bq': '♛', 'bk': '♚'
  };

  return (
    <div className={`flex items-center justify-center select-none cursor-grab active:cursor-grabbing ${className}`}>
        <span className={`text-5xl md:text-6xl ${color === 'w' ? 'text-white' : 'text-slate-900'} drop-shadow-sm`}>
            {pieceMap[`${color}${type}`]}
        </span>
    </div>
  );
};

export default ChessPiece;
