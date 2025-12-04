import React from 'react';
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
      return baseClass + `${colorClass} scale-95`;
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
        gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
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
            key={`${x}-${y}`} 
            className={`text-sm sm:text-2xl leading-none select-none relative ${getCellClass(x, y)}`}
          >
            {isHead && '👀'}
            {isFood && '🍓'}
          </div>
        );
      })}
    </div>
  );
};

export default GameBoard;