export interface Position {
  x: number;
  y: number;
}

export interface Player {
  position: Position;
  size: number;
  speed: number;
}

export interface Obstacle {
  id: string;
  position: Position;
  size: number;
  speed: number;
  direction: 'up' | 'down' | 'left' | 'right';
}

export type GameStatus = 'start' | 'countdown' | 'playing' | 'paused' | 'gameover';

export interface GameState {
  status: GameStatus;
  countdown: number;
  score: number;
  survivalTime: number;
  difficulty: number;
  highScore: number;
  player: Player;
  obstacles: Obstacle[];
}

export interface DifficultyConfig {
  level: number;
  obstacleSpeed: number;
  spawnInterval: number;
  description: string;
}
