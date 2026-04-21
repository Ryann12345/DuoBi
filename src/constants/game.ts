import { DifficultyConfig } from '../types/game';

export const GAME_WIDTH = 600;
export const GAME_HEIGHT = 600;

export const PLAYER_SIZE = 30;
export const PLAYER_SPEED = 5;

export const OBSTACLE_SIZE = 25;
export const BASE_OBSTACLE_SPEED = 3;
export const BASE_SPAWN_INTERVAL = 1500;

export const DIFFICULTY_CONFIGS: DifficultyConfig[] = [
  { level: 1, obstacleSpeed: 3, spawnInterval: 1500, description: '简单' },
  { level: 2, obstacleSpeed: 4, spawnInterval: 1200, description: '普通' },
  { level: 3, obstacleSpeed: 5, spawnInterval: 1000, description: '困难' },
  { level: 4, obstacleSpeed: 6, spawnInterval: 800, description: '地狱' },
  { level: 5, obstacleSpeed: 8, spawnInterval: 600, description: '疯狂' },
];

export const COUNTDOWN_SECONDS = 3;

export const KEY_MAPPINGS: Record<string, 'up' | 'down' | 'left' | 'right'> = {
  'ArrowUp': 'up',
  'ArrowDown': 'down',
  'ArrowLeft': 'left',
  'ArrowRight': 'right',
  'w': 'up',
  'W': 'up',
  's': 'down',
  'S': 'down',
  'a': 'left',
  'A': 'left',
  'd': 'right',
  'D': 'right',
};

export const STORAGE_KEY_HIGH_SCORE = 'duobi_high_score';
