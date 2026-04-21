import { Position, Obstacle, Player, DifficultyConfig } from '../types/game';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  OBSTACLE_SIZE,
  PLAYER_SIZE,
  DIFFICULTY_CONFIGS,
  STORAGE_KEY_HIGH_SCORE,
} from '../constants/game';

export const getInitialPlayer = (): Player => ({
  position: {
    x: GAME_WIDTH / 2 - PLAYER_SIZE / 2,
    y: GAME_HEIGHT / 2 - PLAYER_SIZE / 2,
  },
  size: PLAYER_SIZE,
  speed: PLAYER_SIZE,
});

export const getRandomEdgePosition = (): { position: Position; direction: 'up' | 'down' | 'left' | 'right' } => {
  const edge = Math.floor(Math.random() * 4);
  
  switch (edge) {
    case 0: // Top edge, direction down
      return {
        position: {
          x: Math.random() * (GAME_WIDTH - OBSTACLE_SIZE),
          y: -OBSTACLE_SIZE,
        },
        direction: 'down',
      };
    case 1: // Bottom edge, direction up
      return {
        position: {
          x: Math.random() * (GAME_WIDTH - OBSTACLE_SIZE),
          y: GAME_HEIGHT,
        },
        direction: 'up',
      };
    case 2: // Left edge, direction right
      return {
        position: {
          x: -OBSTACLE_SIZE,
          y: Math.random() * (GAME_HEIGHT - OBSTACLE_SIZE),
        },
        direction: 'right',
      };
    case 3: // Right edge, direction left
    default:
      return {
        position: {
          x: GAME_WIDTH,
          y: Math.random() * (GAME_HEIGHT - OBSTACLE_SIZE),
        },
        direction: 'left',
      };
  }
};

export const generateObstacleId = (): string => {
  return `obstacle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const checkCollision = (player: Player, obstacle: Obstacle): boolean => {
  return (
    player.position.x < obstacle.position.x + obstacle.size &&
    player.position.x + player.size > obstacle.position.x &&
    player.position.y < obstacle.position.y + obstacle.size &&
    player.position.y + player.size > obstacle.position.y
  );
};

export const moveObstacle = (obstacle: Obstacle): Obstacle => {
  const newPosition = { ...obstacle.position };
  
  switch (obstacle.direction) {
    case 'up':
      newPosition.y -= obstacle.speed;
      break;
    case 'down':
      newPosition.y += obstacle.speed;
      break;
    case 'left':
      newPosition.x -= obstacle.speed;
      break;
    case 'right':
      newPosition.x += obstacle.speed;
      break;
  }
  
  return { ...obstacle, position: newPosition };
};

export const isObstacleOutOfBounds = (obstacle: Obstacle): boolean => {
  return (
    obstacle.position.x < -obstacle.size * 2 ||
    obstacle.position.x > GAME_WIDTH + obstacle.size ||
    obstacle.position.y < -obstacle.size * 2 ||
    obstacle.position.y > GAME_HEIGHT + obstacle.size
  );
};

export const getDifficultyByTime = (time: number): DifficultyConfig => {
  const configs = [...DIFFICULTY_CONFIGS].sort((a, b) => b.level - a.level);
  
  for (const config of configs) {
    if (time >= (config.level - 1) * 10) {
      return config;
    }
  }
  
  return DIFFICULTY_CONFIGS[0];
};

export const calculateScore = (time: number): number => {
  return Math.floor(time * 10);
};

export const getHighScore = (): number => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_HIGH_SCORE);
    return stored ? parseInt(stored, 10) : 0;
  } catch {
    return 0;
  }
};

export const setHighScore = (score: number): void => {
  try {
    localStorage.setItem(STORAGE_KEY_HIGH_SCORE, score.toString());
  } catch {
    console.error('Failed to save high score to localStorage');
  }
};
