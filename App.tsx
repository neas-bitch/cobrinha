import React, { useState, useEffect } from 'react';
import { ArenaSize, GameStatus } from './types';
import { getScores } from './utils';
import { useSnakeGame } from './hooks/useSnakeGame';
import Menu from './components/Menu';
import GameBoard from './components/GameBoard';
import GameOverModal from './components/GameOverModal';

const App: React.FC = () => {
  const [arenaSize, setArenaSize] = useState<ArenaSize>(ArenaSize.MEDIUM);
  const [view, setView] = useState<'MENU' | 'GAME'>('MENU');
  
  // Game Hook
  const { snake, food, status, score, startGame, setStatus } = useSnakeGame(arenaSize);

  // Load scores for menu
  const [scores, setScores] = useState(getScores());

  useEffect(() => {
    if (view === 'MENU') {
      setScores(getScores());
    }
  }, [view]);

  const handleStart = (size: ArenaSize) => {
    setArenaSize(size);
    setView('GAME');
  };

  // When view changes to GAME, start the game
  useEffect(() => {
    if (view === 'GAME') {
      startGame();
    }
  }, [view, startGame]);

  const handleReturnToMenu = () => {
    setStatus(GameStatus.IDLE);
    setView('MENU');
  };

  const handleRestart = () => {
    startGame();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-indigo-200 via-purple-200 to-pink-200 font-sans">
      
      {view === 'MENU' && (
        <Menu onStart={handleStart} scores={scores} />
      )}

      {view === 'GAME' && (
        <div className="relative flex flex-col items-center animate-in zoom-in-95 duration-300 w-full">
          <div className="flex justify-between w-full max-w-[600px] mb-6 px-4 items-center">
             <button 
               onClick={handleReturnToMenu}
               className="bg-white text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors text-sm font-black px-4 py-2 rounded-full shadow-sm flex items-center gap-2 border-2 border-slate-200"
             >
               MENU
             </button>
             <div className="bg-white px-6 py-2 rounded-full border-4 border-yellow-300 shadow-md flex items-center gap-2 transform rotate-1">
               <span className="text-slate-400 text-xs font-black uppercase tracking-widest">Placar</span>
               <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500">{score}</span>
             </div>
             <div className="w-[74px]" /> {/* Spacer for centering (adjusted width approx) */}
          </div>

          <GameBoard size={arenaSize} snake={snake} food={food} />
          
          <div className="mt-8 text-slate-600 font-bold text-center bg-white/50 px-6 py-3 rounded-2xl border-2 border-white/50 hidden md:block backdrop-blur-sm">
            Use <span className="inline-block bg-white text-slate-800 border-b-2 border-slate-300 px-2 py-1 rounded mx-1 text-sm shadow-sm">W</span>
            <span className="inline-block bg-white text-slate-800 border-b-2 border-slate-300 px-2 py-1 rounded mx-1 text-sm shadow-sm">A</span>
            <span className="inline-block bg-white text-slate-800 border-b-2 border-slate-300 px-2 py-1 rounded mx-1 text-sm shadow-sm">S</span>
            <span className="inline-block bg-white text-slate-800 border-b-2 border-slate-300 px-2 py-1 rounded mx-1 text-sm shadow-sm">D</span>
            para brincar!
          </div>
          <div className="mt-4 text-slate-500 font-semibold text-xs md:hidden text-center max-w-xs">
            Para jogar, use um teclado de computador!
          </div>

          {(status === GameStatus.GAME_OVER || status === GameStatus.WON) && (
            <GameOverModal 
              isWin={status === GameStatus.WON} 
              score={score} 
              onRestart={handleRestart}
              onMenu={handleReturnToMenu}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default App;