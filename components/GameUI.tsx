
import React from 'react';
import { GameLog, Player } from '../types';
import { Trophy, History, PlayCircle, RotateCcw, Swords } from 'lucide-react';

interface GameUIProps {
  players: Player[];
  currentPlayerIndex: number;
  logs: GameLog[];
  onRoll: () => void;
  onReset: () => void;
  isRolling: boolean;
  diceValue: number;
  gameOver: boolean;
  winner: Player | null;
}

const GameUI: React.FC<GameUIProps> = ({ 
  players, 
  currentPlayerIndex, 
  logs, 
  onRoll, 
  onReset,
  isRolling,
  diceValue,
  gameOver,
  winner
}) => {
  const currentPlayer = players[currentPlayerIndex];

  return (
    <div className="w-full lg:w-[400px] flex flex-col gap-8 h-full min-h-[600px]">
      {/* Player Standing (Glassmorphism) */}
      <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-8 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
        <h2 className="text-2xl font-cinzel font-black text-amber-500 mb-6 flex items-center gap-3">
          <Swords className="w-6 h-6" /> THE ARENA
        </h2>
        <div className="space-y-6">
          {players.map((p, idx) => (
            <div 
              key={p.id} 
              className={`relative overflow-hidden p-5 rounded-2xl border transition-all duration-500 ${
                idx === currentPlayerIndex && !gameOver 
                  ? 'bg-white/10 border-white/40 scale-105 shadow-[0_0_30px_rgba(255,255,255,0.1)]' 
                  : 'bg-black/40 border-white/5 opacity-60'
              }`}
            >
              <div className="flex justify-between items-center relative z-10">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-5 h-5 rounded-full shadow-lg" 
                    style={{ backgroundColor: p.color, boxShadow: `0 0 15px ${p.color}` }} 
                  />
                  <span className={`font-black tracking-tight text-lg ${idx === currentPlayerIndex ? 'text-white' : 'text-slate-400'}`}>
                    {p.name}
                  </span>
                </div>
                <span className="text-amber-400 font-cinzel text-2xl font-black">SQ {p.position}</span>
              </div>
              <div className="w-full bg-black/40 h-3 rounded-full mt-4 overflow-hidden p-[2px]">
                <div 
                  className="h-full rounded-full transition-all duration-1000" 
                  style={{ width: `${p.position}%`, backgroundColor: p.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Controls & Logs */}
      <div className="bg-white/5 backdrop-blur-2xl rounded-3xl p-8 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex-1 flex flex-col overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-cinzel font-black text-amber-500 flex items-center gap-3">
            <History className="w-6 h-6" /> CHRONICLE
          </h2>
          {gameOver && (
             <button 
               onClick={onReset}
               className="p-3 bg-amber-600 hover:bg-amber-500 rounded-xl text-white transition-all shadow-xl active:scale-90"
             >
               <RotateCcw className="w-6 h-6" />
             </button>
          )}
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-3 pr-3 custom-scrollbar">
          {logs.slice().reverse().map((log) => (
            <div 
              key={log.id} 
              className={`text-sm py-3 px-4 rounded-xl border-l-4 animate-in slide-in-from-right-4 duration-500 ${
                log.type === 'SUCCESS' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-200' :
                log.type === 'DANGER' ? 'bg-rose-500/10 border-rose-500 text-rose-200' :
                log.type === 'WARNING' ? 'bg-amber-500/10 border-amber-500 text-amber-300 font-playfair italic' :
                'bg-white/5 border-slate-500 text-slate-300'
              }`}
            >
              {log.message}
            </div>
          ))}
        </div>

        {/* Dice Area */}
        <div className="mt-8 flex flex-col gap-6">
          <div className="flex items-center gap-6">
            <button
              onClick={onRoll}
              disabled={isRolling || gameOver || currentPlayer.id === 'BOT'}
              className={`flex-1 flex items-center justify-center gap-3 py-6 rounded-2xl font-black uppercase tracking-widest text-white transition-all shadow-2xl ${
                isRolling || gameOver || currentPlayer.id === 'BOT' 
                  ? 'bg-slate-800 cursor-not-allowed opacity-50' 
                  : 'bg-gradient-to-br from-amber-600 to-amber-400 hover:from-amber-500 hover:to-amber-300 hover:scale-[1.03] active:scale-95'
              }`}
            >
              <PlayCircle className="w-7 h-7" />
              {currentPlayer.id === 'HUMAN' ? 'INVOKE FATE' : 'OPPONENT THINKS...'}
            </button>

            {/* 3D-ish Dice Visual */}
            <div 
              className={`w-20 h-20 rounded-2xl flex items-center justify-center text-4xl font-black transition-all border-4 transform ${
                isRolling ? 'animate-bounce rotate-12 scale-110' : 'rotate-0 scale-100'
              }`}
              style={{
                backgroundColor: isRolling ? '#334155' : 'white',
                color: isRolling ? '#94a3b8' : '#0f172a',
                borderColor: currentPlayer.color,
                boxShadow: `0 0 40px ${currentPlayer.color}66, inset 0 0 10px rgba(0,0,0,0.2)`
              }}
            >
              {diceValue || '?'}
            </div>
          </div>
        </div>
      </div>

      {/* Game Over Modal */}
      {gameOver && winner && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/95 backdrop-blur-xl p-6">
          <div className="bg-slate-900 border-2 border-amber-500/50 rounded-[40px] p-12 max-w-md w-full text-center shadow-[0_0_100px_rgba(245,158,11,0.3)] animate-in zoom-in-90 duration-700">
            <div className="relative mb-8">
              <Trophy className="w-32 h-32 text-amber-500 mx-auto animate-pulse" />
              <div className="absolute inset-0 bg-amber-500 blur-3xl opacity-20" />
            </div>
            <h2 className="text-5xl font-cinzel font-black text-white mb-6 uppercase tracking-tighter">ASCENDED</h2>
            <p className="text-slate-400 mb-10 text-xl font-playfair italic">
              The <span className="font-black not-italic text-2xl" style={{ color: winner.color }}>{winner.name}</span> has reached the divine peak.
            </p>
            <button 
              onClick={onReset}
              className="w-full py-5 bg-gradient-to-r from-amber-600 to-amber-500 text-white rounded-2xl font-black text-xl transition-all shadow-2xl hover:brightness-110 active:scale-95 uppercase tracking-[0.2em]"
            >
              NEW CRUSADE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameUI;
