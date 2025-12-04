import { useState, useEffect, useCallback, useRef } from 'react';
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
};