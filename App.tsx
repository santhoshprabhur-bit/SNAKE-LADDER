
import React, { useState, useCallback, useEffect } from 'react';
import Board from './components/Board';
import Token from './components/Token';
import GameUI from './components/GameUI';
import { Player, GameLog, SnakeOrLadder } from './types';
import { SNAKES_AND_LADDERS } from './constants';
import { generateCommentary } from './services/geminiService';

const INITIAL_PLAYERS: Player[] = [
  { id: 'HUMAN', name: 'Red Guardian', position: 1, color: '#dc2626', tokenType: 'knight' },
  { id: 'BOT', name: 'Blue Automaton', position: 1, color: '#2563eb', tokenType: 'robot' },
];

const App: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>(INITIAL_PLAYERS);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [logs, setLogs] = useState<GameLog[]>([]);
  const [isRolling, setIsRolling] = useState(false);
  const [diceValue, setDiceValue] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<Player | null>(null);
  const [targetPosition, setTargetPosition] = useState<number | null>(null);

  const addLog = useCallback((message: string, type: GameLog['type'] = 'INFO') => {
    setLogs(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), message, type }]);
  }, []);

  const movePlayerSmoothly = async (playerIndex: number, steps: number) => {
    const startPos = players[playerIndex].position;
    const finalDest = Math.min(startPos + steps, 100);
    setTargetPosition(finalDest);
    
    for (let i = 0; i < steps; i++) {
      if (players[playerIndex].position >= 100) break;
      await new Promise(r => setTimeout(r, 550)); // Match jump animation
      setPlayers(prev => {
        const newPlayers = [...prev];
        const p = newPlayers[playerIndex];
        if (p.position < 100) p.position += 1;
        return newPlayers;
      });
    }

    await new Promise(r => setTimeout(r, 600));
    setTargetPosition(null);

    const encounter = SNAKES_AND_LADDERS.find(s => s.start === players[playerIndex].position);
    
    if (encounter) {
      await new Promise(r => setTimeout(r, 1000)); 
      if (encounter.type === 'SNAKE') {
        addLog(`Calamity! ${players[playerIndex].name} was pulled into the abyss!`, 'DANGER');
      } else {
        addLog(`Fortune! ${players[playerIndex].name} was elevated by grace!`, 'SUCCESS');
      }
      setPlayers(prev => {
        const newPlayers = [...prev];
        newPlayers[playerIndex].position = encounter.end;
        return newPlayers;
      });
    }

    if (players[playerIndex].position >= 100) {
      setGameOver(true);
      setWinner(players[playerIndex]);
      addLog(`CHAMPION! ${players[playerIndex].name} claims the Eternal Crown!`, 'SUCCESS');
      return true;
    }
    return false;
  };

  const handleRoll = useCallback(async () => {
    if (isRolling || gameOver) return;
    setIsRolling(true);
    const roll = Math.floor(Math.random() * 6) + 1;
    
    for (let i = 0; i < 15; i++) {
      setDiceValue(Math.floor(Math.random() * 6) + 1);
      await new Promise(r => setTimeout(r, 60));
    }
    setDiceValue(roll);
    setIsRolling(false);

    const currentPlayer = players[currentPlayerIndex];
    addLog(`${currentPlayer.name} strikes for ${roll}.`, 'INFO');
    
    generateCommentary(`rolled a ${roll}`, currentPlayer.name).then(msg => {
       addLog(`The Oracle: "${msg}"`, 'WARNING');
    });

    const isWon = await movePlayerSmoothly(currentPlayerIndex, roll);
    if (!isWon) {
      setCurrentPlayerIndex(prev => (prev + 1) % players.length);
    }
  }, [currentPlayerIndex, players, isRolling, gameOver, addLog]);

  const resetGame = () => {
    setPlayers(INITIAL_PLAYERS.map(p => ({ ...p, position: 1 })));
    setCurrentPlayerIndex(0);
    setLogs([]);
    setDiceValue(0);
    setGameOver(false);
    setWinner(null);
    setTargetPosition(null);
    addLog("The cycle of fate restarts.", 'INFO');
  };

  useEffect(() => {
    if (players[currentPlayerIndex].id === 'BOT' && !gameOver && !isRolling) {
      const timeout = setTimeout(() => handleRoll(), 1800);
      return () => clearTimeout(timeout);
    }
  }, [currentPlayerIndex, gameOver, isRolling, handleRoll, players]);

  return (
    <div className="min-h-screen p-4 lg:p-12 flex flex-col items-center">
      <header className="mb-12 text-center">
        <h1 className="text-5xl lg:text-7xl font-cinzel font-black text-amber-500 drop-shadow-[0_0_30px_rgba(245,158,11,0.5)] tracking-tighter mb-4">
          ROYAL SNAKES <span className="text-amber-200 italic">&</span> GOLDEN COINS
        </h1>
        <div className="flex items-center justify-center gap-4">
          <span className="h-[2px] w-20 bg-gradient-to-r from-transparent to-amber-500/50" />
          <p className="text-amber-100/60 font-playfair italic text-lg lg:text-xl tracking-widest">
            3D Grand Tournament Edition
          </p>
          <span className="h-[2px] w-20 bg-gradient-to-l from-transparent to-amber-500/50" />
        </div>
      </header>

      <main className="w-full max-w-8xl flex flex-col xl:flex-row items-center justify-center gap-20">
        <div className="perspective-container">
          <div className="relative">
            <Board 
              highlightedCell={targetPosition} 
              highlightColor={players[currentPlayerIndex].color} 
            />
            {players.map((p, idx) => (
              <Token 
                key={p.id} 
                position={p.position} 
                type={p.tokenType} 
                color={p.color} 
                isTurn={idx === currentPlayerIndex}
              />
            ))}
          </div>
        </div>

        <GameUI 
          players={players}
          currentPlayerIndex={currentPlayerIndex}
          logs={logs}
          onRoll={handleRoll}
          onReset={resetGame}
          isRolling={isRolling}
          diceValue={diceValue}
          gameOver={gameOver}
          winner={winner}
        />
      </main>
    </div>
  );
};

export default App;
