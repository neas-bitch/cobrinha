export const sourceCode: Record<string, string> = {
  "metadata.json": `{
  "name": "Snake Berry Rush",
  "description": "Um jogo da cobrinha moderno onde você deve coletar morangos e preencher a arena. Escolha entre diferentes tamanhos de mapa e tente bater seu recorde!"
}`,
  "index.html": `<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Snake Berry Rush</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600;700&display=swap');
      body {
        font-family: 'Fredoka', sans-serif;
        background-color: #f0f9ff;
        color: #1e293b; 
        overflow: hidden; 
      }
      /* Custom scrollbar for high scores */
      ::-webkit-scrollbar {
        width: 8px;
      }
      ::-webkit-scrollbar-track {
        background: #f1f5f9;
        border-radius: 4px;
      }
      ::-webkit-scrollbar-thumb {
        background: #cbd5e1;
        border-radius: 4px;
      }
      ::-webkit-scrollbar-thumb:hover {
        background: #94a3b8;
      }
    </style>
  <script type="importmap">
{
  "imports": {
    "react/": "https://aistudiocdn.com/react@^19.2.1/",
    "react": "https://aistudiocdn.com/react@^19.2.1",
    "react-dom/": "https://aistudiocdn.com/react-dom@^19.2.1/",
    "jszip": "https://esm.run/jszip"
  }
}
</script>
</head>
  <body>
    <div id="root"></div>
  </body>
</html>`,
  "index.tsx": `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`,
  "types.ts": `export enum ArenaSize {
  SMALL = 10,
  MEDIUM = 15,
  LARGE = 20
}

export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  WON = 'WON'
}

export interface Coordinate {
  x: number;
  y: number;
}

export interface ScoreEntry {
  points: number;
  date: string;
  size: string;
}

export const STORAGE_KEY = 'snake_game_scores_v1';`,
  "utils.ts": `import { Coordinate, ArenaSize, ScoreEntry, STORAGE_KEY } from './types';

export const getRandomPosition = (size: number, exclude: Coordinate[] = []): Coordinate => {
  let position: Coordinate;
  let isExcluded = true;

  // Safety break to prevent infinite loops if map is full
  let attempts = 0;
  const maxAttempts = size * size * 2;

  do {
    position = {
      x: Math.floor(Math.random() * size),
      y: Math.floor(Math.random() * size),
    };

    isExcluded = exclude.some(p => p.x === position.x && p.y === position.y);
    attempts++;
  } while (isExcluded && attempts < maxAttempts);

  return position;
};

export const saveScore = (score: number, size: ArenaSize) => {
  if (score === 0) return;
  
  const currentScores = getScores();
  let sizeLabel = 'Média';
  if (size === ArenaSize.SMALL) sizeLabel = 'Pequena';
  if (size === ArenaSize.LARGE) sizeLabel = 'Grande';

  const newEntry: ScoreEntry = {
    points: score,
    date: new Date().toLocaleDateString('pt-BR'),
    size: sizeLabel
  };

  const updatedScores = [newEntry, ...currentScores].slice(0, 10); // Keep top 10 recent
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedScores));
};

export const getScores = (): ScoreEntry[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};`,
  "hooks/useSnakeGame.ts": `import { useState, useEffect, useCallback, useRef } from 'react';
import { ArenaSize, Coordinate, GameStatus } from '../types';
import { getRandomPosition, saveScore } from '../utils';

// Movement directions
const UP = { x: 0, y: -1 };
const DOWN = { x: 0, y: 1 };
const LEFT = { x: -1, y: 0 };
const RIGHT = { x: 1, y: 0 };

export const useSnakeGame = (arenaSize: ArenaSize) => {
  const [snake, setSnake] = useState<Coordinate[]>([{ x: 5, y: 5 }]);
  const [food, setFood] = useState<Coordinate>({ x: 2, y: 2 });
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [score, setScore] = useState(0);
  const [direction, setDirection] = useState<Coordinate>(RIGHT);
  
  // Refs for mutable state inside interval to avoid closure staleness issues
  const directionRef = useRef<Coordinate>(RIGHT);
  const snakeRef = useRef<Coordinate[]>([{ x: 5, y: 5 }]);
  const gameLoopRef = useRef<number | null>(null);
  
  // Lock direction change until next tick to prevent self-collision on rapid key presses
  const canChangeDirection = useRef(true);

  const spawnFood = useCallback((currentSnake: Coordinate[]) => {
    const newFood = getRandomPosition(arenaSize, currentSnake);
    setFood(newFood);
  }, [arenaSize]);

  const startGame = useCallback(() => {
    const initialSnake = [{ x: Math.floor(arenaSize / 2), y: Math.floor(arenaSize / 2) }];
    setSnake(initialSnake);
    snakeRef.current = initialSnake;
    setScore(0);
    setDirection(RIGHT);
    directionRef.current = RIGHT;
    setStatus(GameStatus.PLAYING);
    spawnFood(initialSnake);
    canChangeDirection.current = true;
  }, [arenaSize, spawnFood]);

  const stopGame = useCallback(() => {
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
      gameLoopRef.current = null;
    }
  }, []);

  const handleGameOver = useCallback((won: boolean) => {
    stopGame();
    setStatus(won ? GameStatus.WON : GameStatus.GAME_OVER);
    saveScore(snakeRef.current.length - 1, arenaSize); // Score is length - 1 (initial)
  }, [stopGame, arenaSize]);

  // Game Loop
  useEffect(() => {
    if (status !== GameStatus.PLAYING) return;

    // Start speed: 350ms (slower than before which was 200ms)
    // Acceleration: decreases interval by 3ms per point (slow increase)
    // Max speed: 75ms (cap to prevent it from becoming unplayable)
    const speed = Math.max(75, 350 - (score * 3));

    gameLoopRef.current = window.setInterval(() => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const currentDir = directionRef.current;
        const newHead = { x: head.x + currentDir.x, y: head.y + currentDir.y };

        // 1. Check Wall Collision
        if (
          newHead.x < 0 || 
          newHead.x >= arenaSize || 
          newHead.y < 0 || 
          newHead.y >= arenaSize
        ) {
          handleGameOver(false);
          return prevSnake;
        }

        // 2. Check Self Collision (exclude tail because it will move unless we just ate)
        // If we are about to eat, the tail stays, so we check everything.
        // If we are moving freely, the tail pops, so collision with current tail is fine.
        const isAboutToEat = newHead.x === food.x && newHead.y === food.y;
        
        // We check against prevSnake except the last element if we are NOT eating
        const snakeBodyToCheck = isAboutToEat ? prevSnake : prevSnake.slice(0, -1);
        
        const selfCollision = snakeBodyToCheck.some(
          (segment) => segment.x === newHead.x && segment.y === newHead.y
        );

        if (selfCollision) {
          handleGameOver(false);
          return prevSnake;
        }

        // 3. Move Snake
        const newSnake = [newHead, ...prevSnake];

        // 4. Check Food
        if (isAboutToEat) {
          setScore(s => s + 1);
          // Check Win
          if (newSnake.length === arenaSize * arenaSize) {
             handleGameOver(true);
             return newSnake;
          }
          spawnFood(newSnake);
        } else {
          newSnake.pop(); // Remove tail
        }

        snakeRef.current = newSnake;
        canChangeDirection.current = true; // Unlock input for next frame
        return newSnake;
      });
    }, speed);

    return () => stopGame();
  }, [status, arenaSize, food, handleGameOver, spawnFood, stopGame, score]);

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== GameStatus.PLAYING) return;
      
      // Prevent scrolling
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (!canChangeDirection.current) return;

      const currentDir = directionRef.current;
      let newDir = currentDir;

      switch (e.key.toLowerCase()) {
        case 'w':
        case 'arrowup':
          if (currentDir.y !== 1) newDir = UP;
          break;
        case 's':
        case 'arrowdown':
          if (currentDir.y !== -1) newDir = DOWN;
          break;
        case 'a':
        case 'arrowleft':
          if (currentDir.x !== 1) newDir = LEFT;
          break;
        case 'd':
        case 'arrowright':
          if (currentDir.x !== -1) newDir = RIGHT;
          break;
      }

      if (newDir !== currentDir) {
        directionRef.current = newDir;
        setDirection(newDir); // Force re-render for UI (optional)
        canChangeDirection.current = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status]);

  return {
    snake,
    food,
    status,
    score,
    startGame,
    setStatus // Exposed to go back to menu
  };
};`,
  "components/GameBoard.tsx": `import React from 'react';
import { ArenaSize, Coordinate } from '../types';

interface GameBoardProps {
  size: ArenaSize;
  snake: Coordinate[];
  food: Coordinate;
}

const rainbowColors = [
  'bg-red-400 border-red-500',
  'bg-orange-400 border-orange-500',
  'bg-yellow-400 border-yellow-500',
  'bg-lime-400 border-lime-500',
  'bg-green-400 border-green-500',
  'bg-cyan-400 border-cyan-500',
  'bg-blue-400 border-blue-500',
  'bg-indigo-400 border-indigo-500',
  'bg-purple-400 border-purple-500',
  'bg-pink-400 border-pink-500',
];

const GameBoard: React.FC<GameBoardProps> = ({ size, snake, food }) => {
  // Helper to check what is in a cell
  const getCellClass = (x: number, y: number) => {
    const isFood = food.x === x && food.y === y;
    const snakeIndex = snake.findIndex(s => s.x === x && s.y === y);
    const isHead = snakeIndex === 0;
    const isBody = snakeIndex > 0;

    let baseClass = "w-full h-full rounded-lg transition-all duration-150 border-2 flex items-center justify-center ";

    if (isHead) {
      // Distinct head color (Purple/Deep Blue)
      return baseClass + "bg-violet-600 border-violet-800 z-10 scale-110 shadow-lg";
    }
    if (isBody) {
      // Rainbow pattern for body
      const colorClass = rainbowColors[snakeIndex % rainbowColors.length];
      return baseClass + \`\${colorClass} scale-95\`;
    }
    if (isFood) {
      // Light pink background to make the strawberry emoji pop
      return baseClass + "bg-rose-100 border-rose-200 animate-bounce shadow-lg scale-110";
    }
    
    return baseClass + "bg-white border-slate-100";
  };

  return (
    <div 
      className="grid gap-[2px] bg-white p-3 rounded-3xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] border-4 border-white ring-4 ring-blue-100"
      style={{
        gridTemplateColumns: \`repeat(\${size}, minmax(0, 1fr))\`,
        width: 'min(90vw, 600px)',
        height: 'min(90vw, 600px)', // Square aspect ratio
      }}
    >
      {Array.from({ length: size * size }).map((_, i) => {
        const x = i % size;
        const y = Math.floor(i / size);
        
        const isFood = food.x === x && food.y === y;
        const isHead = snake[0].x === x && snake[0].y === y;

        return (
          <div 
            key={\`\${x}-\${y}\`} 
            className={\`text-sm sm:text-2xl leading-none select-none relative \${getCellClass(x, y)}\`}
          >
            {isHead && '👀'}
            {isFood && '🍓'}
          </div>
        );
      })}
    </div>
  );
};

export default GameBoard;`,
  "components/GameOverModal.tsx": `import React from 'react';

interface GameOverModalProps {
  isWin: boolean;
  score: number;
  onRestart: () => void;
  onMenu: () => void;
}

const GameOverModal: React.FC<GameOverModalProps> = ({ isWin, score, onRestart, onMenu }) => {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-sm p-4 animate-in fade-in duration-300 rounded-3xl">
      <div className="bg-white border-4 border-yellow-300 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl transform scale-100 relative overflow-hidden">
        {/* Decorative Circles */}
        <div className="absolute -top-10 -left-10 w-24 h-24 bg-pink-200 rounded-full opacity-50"></div>
        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-cyan-200 rounded-full opacity-50"></div>

        <h2 className={\`text-4xl font-black mb-2 mt-4 relative z-10 drop-shadow-sm \${isWin ? 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500' : 'text-slate-700'}\`}>
          {isWin ? 'PARABÉNS!' : 'AH NÃO!'}
        </h2>
        <p className="text-slate-500 mb-8 font-bold text-lg relative z-10">
          Você pegou <span className="text-pink-500 text-2xl">{score}</span> morangos!
        </p>
        
        <div className="flex flex-col gap-3 relative z-10">
          <button
            onClick={onRestart}
            className="w-full py-4 bg-green-400 hover:bg-green-300 text-white font-black text-xl rounded-xl border-b-4 border-green-600 active:border-b-0 active:translate-y-1 transition-all"
          >
            Jogar De Novo
          </button>
          <button
            onClick={onMenu}
            className="w-full py-4 bg-blue-400 hover:bg-blue-300 text-white font-black text-xl rounded-xl border-b-4 border-blue-600 active:border-b-0 active:translate-y-1 transition-all"
          >
            Sair
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameOverModal;`,
  "App.tsx": `import React, { useState, useEffect } from 'react';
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

export default App;`
};
