import { Coordinate, ArenaSize, ScoreEntry, STORAGE_KEY } from './types';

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
};