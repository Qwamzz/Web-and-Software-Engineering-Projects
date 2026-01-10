
import React, { useState, useCallback, useRef } from 'react';
import { Chess, Square } from 'chess.js';
import { Play, RotateCcw, Trophy, User, AlertCircle, Trash2 } from 'lucide-react';
import ChessPiece from './components/ChessPiece';
import { Color, PieceSymbol } from './types';

const App: React.FC = () => {
  const [game, setGame] = useState(new Chess());
  // Using Square type from chess.js to ensure type safety with library methods
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [playerColorPreference, setPlayerColorPreference] = useState<Color>('w');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Core Game Logic
  const makeMove = useCallback((move: string | { from: string; to: string; promotion?: string }) => {
    try {
      const result = game.move(move);
      if (result) {
        setGame(new Chess(game.fen()));
        setMoveHistory(game.history());
        setSelectedSquare(null);
        setErrorMessage(null);
        return true;
      }
    } catch (e) {
      console.error("Invalid Move:", e);
      setErrorMessage("Illegal move attempt.");
    }
    return false;
  }, [game]);

  const handleSquareClick = (squareStr: string) => {
    const square = squareStr as Square;
    if (game.isGameOver()) return;

    if (selectedSquare === square) {
      setSelectedSquare(null);
      return;
    }

    // Try to make move
    if (selectedSquare) {
      const moves = game.moves({ square: selectedSquare, verbose: true });
      const isValidMove = moves.some(m => m.to === square);

      if (isValidMove) {
        // Handle promotion
        const moveData: any = { from: selectedSquare, to: square };
        const piece = game.get(selectedSquare);
        if (piece?.type === 'p' && (square[1] === '8' || square[1] === '1')) {
          moveData.promotion = 'q'; // Auto-promote to queen
        }
        
        makeMove(moveData);
      } else {
        const pieceOnSquare = game.get(square);
        if (pieceOnSquare && pieceOnSquare.color === game.turn()) {
          setSelectedSquare(square);
        } else {
          setSelectedSquare(null);
        }
      }
    } else {
      const pieceOnSquare = game.get(square);
      if (pieceOnSquare && pieceOnSquare.color === game.turn()) {
        setSelectedSquare(square);
      }
    }
  };

  const resetGame = () => {
    const newGame = new Chess();
    setGame(newGame);
    setMoveHistory([]);
    setSelectedSquare(null);
    setErrorMessage(null);
  };

  const undoMove = () => {
    game.undo();
    setGame(new Chess(game.fen()));
    setMoveHistory(game.history());
    setSelectedSquare(null);
  };

  const renderBoard = () => {
    const squares = [];
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

    // Orientation depends on preference
    const displayRanks = playerColorPreference === 'w' ? ranks : [...ranks].reverse();
    const displayFiles = playerColorPreference === 'w' ? files : [...files].reverse();

    const lastMove = game.history({ verbose: true }).pop();
    const legalMoves = selectedSquare ? game.moves({ square: selectedSquare, verbose: true }).map(m => m.to) : [];

    for (const rank of displayRanks) {
      for (const file of displayFiles) {
        // Construct the square identifier and cast to Square for library compatibility
        const square = `${file}${rank}` as Square;
        const piece = game.get(square);
        const isDark = (files.indexOf(file) + ranks.indexOf(rank)) % 2 === 1;
        const isSelected = selectedSquare === square;
        const isLastMove = lastMove && (lastMove.from === square || lastMove.to === square);
        const isLegalTarget = legalMoves.includes(square);
        const inCheck = game.inCheck() && piece?.type === 'k' && piece?.color === game.turn();

        squares.push(
          <div
            key={square}
            onClick={() => handleSquareClick(square)}
            className={`
              relative flex items-center justify-center w-full h-full cursor-pointer transition-colors duration-200 aspect-square
              ${isDark ? 'bg-slate-700' : 'bg-slate-300'}
              ${isSelected ? 'ring-4 ring-emerald-400 ring-inset z-10' : ''}
              ${isLastMove ? 'bg-amber-200/40' : ''}
              ${inCheck ? 'bg-red-500/60' : ''}
              hover:bg-slate-400/50
            `}
          >
            {/* Coordinates */}
            {file === displayFiles[0] && (
              <span className={`absolute top-0.5 left-0.5 text-[10px] font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {rank}
              </span>
            )}
            {rank === displayRanks[displayRanks.length - 1] && (
              <span className={`absolute bottom-0.5 right-0.5 text-[10px] font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {file}
              </span>
            )}

            {/* Legal Move Indicators */}
            {isLegalTarget && (
              <div className={`absolute rounded-full w-3 h-3 bg-black/10 pointer-events-none ${piece ? 'ring-4 ring-black/10 ring-offset-0 bg-transparent w-full h-full' : ''}`} />
            )}

            {/* Piece Rendering */}
            {piece && (
              <ChessPiece 
                type={piece.type as PieceSymbol} 
                color={piece.color as Color} 
                className="w-4/5 h-4/5 transform transition-transform hover:scale-105 active:scale-95"
              />
            )}
          </div>
        );
      }
    }
    return squares;
  };

  const getGameStatus = () => {
    if (game.isCheckmate()) return `Checkmate! ${game.turn() === 'w' ? 'Black' : 'White'} wins.`;
    if (game.isDraw()) return "Draw!";
    if (game.isStalemate()) return "Stalemate!";
    if (game.inCheck()) return "Check!";
    return game.turn() === 'w' ? "White's Turn" : "Black's Turn";
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8 flex flex-col items-center">
      {/* Header */}
      <header className="w-full max-w-6xl flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-600 p-2 rounded-lg shadow-lg shadow-emerald-600/20">
            <Trophy className="text-white" size={24} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Elite Classic Chess
          </h1>
        </div>
        
        <div className="flex items-center gap-2">
           <button 
             onClick={resetGame}
             className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-full border border-slate-700 transition-all text-slate-300 text-sm font-medium"
           >
             <RotateCcw size={16} /> New Game
           </button>
        </div>
      </header>

      {/* Main Game Container */}
      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Board Section */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full bg-slate-800 p-3 rounded-2xl shadow-2xl border border-slate-700/50">
             {/* Player Top (Black if White preferred) */}
             <div className="flex justify-between items-center mb-4 px-2">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${game.turn() === 'b' ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                    <User size={20} className="text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Opponent</p>
                    <p className="font-bold text-sm">Black Pieces</p>
                  </div>
                </div>
             </div>

             {/* The Board */}
             <div 
                className="grid grid-cols-8 grid-rows-8 w-full aspect-square border-4 border-slate-900 rounded-sm overflow-hidden shadow-inner"
                style={{ userSelect: 'none' }}
              >
               {renderBoard()}
             </div>

             {/* Player Bottom (White if White preferred) */}
             <div className="flex justify-between items-center mt-4 px-2">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${game.turn() === 'w' ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                    <User size={20} className="text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">You</p>
                    <p className="font-bold text-sm">White Pieces</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                    <button 
                      onClick={undoMove}
                      disabled={moveHistory.length === 0}
                      className="text-xs font-bold text-slate-400 hover:text-white disabled:opacity-30 flex items-center gap-1 transition-colors"
                    >
                      <RotateCcw size={12} /> UNDO
                    </button>
                </div>
             </div>
          </div>
        </div>

        {/* Sidebar / Info Section */}
        <div className="lg:col-span-5 flex flex-col gap-6 w-full">
          {/* Status Card */}
          <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700/50 shadow-xl">
            <h2 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4">Match Status</h2>
            <div className={`flex items-center gap-4 p-4 rounded-xl ${game.inCheck() ? 'bg-red-500/10 border border-red-500/20' : 'bg-slate-900/50 border border-slate-700'}`}>
                {game.isCheckmate() ? (
                  <Trophy className="text-amber-400" size={32} />
                ) : (
                  <Play className={game.inCheck() ? "text-red-400" : "text-emerald-500"} size={32} />
                )}
                <div>
                  <p className="text-lg font-bold leading-tight">{getGameStatus()}</p>
                  <p className="text-xs text-slate-500 mt-1">Move {Math.floor(moveHistory.length / 2) + 1}</p>
                </div>
            </div>
            
            {errorMessage && (
              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-400 text-sm">
                <AlertCircle size={16} />
                {errorMessage}
              </div>
            )}
          </div>

          {/* Move History */}
          <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700/50 shadow-xl flex-grow flex flex-col">
             <div className="flex justify-between items-center mb-4">
                <h2 className="text-slate-400 text-xs font-bold uppercase tracking-widest">Move Log</h2>
                <span className="text-[10px] text-slate-500 font-mono">{moveHistory.length} Total</span>
             </div>
             
             <div className="grid grid-cols-2 gap-x-4 gap-y-2 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
                {Array.from({ length: Math.ceil(moveHistory.length / 2) }).map((_, i) => (
                  <React.Fragment key={i}>
                    <div className="flex items-center justify-between p-2 bg-slate-900/40 rounded border border-slate-700/30">
                      <span className="text-[10px] font-mono text-slate-500">{i + 1}.</span>
                      <span className="text-sm font-semibold text-slate-200">{moveHistory[i * 2]}</span>
                    </div>
                    {moveHistory[i * 2 + 1] && (
                      <div className="flex items-center justify-between p-2 bg-slate-900/40 rounded border border-slate-700/30">
                        <span className="text-[10px] font-mono text-slate-500 invisible">{i + 1}.</span>
                        <span className="text-sm font-semibold text-slate-200">{moveHistory[i * 2 + 1]}</span>
                      </div>
                    )}
                  </React.Fragment>
                ))}
                {moveHistory.length === 0 && (
                  <div className="col-span-2 py-12 flex flex-col items-center justify-center text-slate-600">
                    <Play size={32} className="mb-2 opacity-10" />
                    <p className="text-sm italic">Waiting for first move...</p>
                  </div>
                )}
             </div>
          </div>

          {/* Perspective Settings */}
          <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700/50 shadow-xl">
             <h2 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4">Board Perspective</h2>
             <button 
                onClick={() => setPlayerColorPreference(playerColorPreference === 'w' ? 'b' : 'w')}
                className="w-full px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-xl text-sm font-bold transition-all border border-slate-600 flex items-center justify-center gap-3"
              >
                <Trash2 size={16} className="rotate-45" />
                Flip Board View
              </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-8 text-slate-600 text-xs font-medium tracking-wide">
        &bull; Elite Classic Chess &bull; Professional Edition &bull;
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(30, 41, 59, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(71, 85, 105, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(148, 163, 184, 0.5);
        }
      `}</style>
    </div>
  );
};

export default App;
