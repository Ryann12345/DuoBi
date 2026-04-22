import {
  Position,
  Obstacle,
  Player,
  DifficultyConfig,
  ObstacleType,
  SkillType,
  SkillState,
  SkillEffect,
  PlayerStats,
  WaveConfig,
  WaveState,
  Upgrade,
  UpgradeId,
  AppliedUpgrade,
  GameState,
} from '../types/game';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  OBSTACLE_SIZE,
  PLAYER_SIZE,
  PLAYER_SPEED,
  DIFFICULTY_CONFIGS,
  STORAGE_KEY_HIGH_SCORE,
  SKILL_CONFIGS,
  UPGRADE_CONFIGS,
  getWaveConfigs,
  OBSTACLE_BEHAVIOR_CONFIGS,
  INITIAL_PLAYER_STATS,
  WAVE_TRANSITION_DURATION,
} from '../constants/game';

export const getInitialPlayer = (): Player => ({
  position: {
    x: GAME_WIDTH / 2 - PLAYER_SIZE / 2,
    y: GAME_HEIGHT / 2 - PLAYER_SIZE / 2,
  },
  size: PLAYER_SIZE,
  speed: PLAYER_SPEED,
  baseSpeed: PLAYER_SPEED,
});

export const getInitialSkillState = (): Record<SkillType, SkillState> => {
  return {
    dash: {
      type: 'dash',
      ...SKILL_CONFIGS.dash,
      currentCooldown: 0,
      isActive: false,
      remainingActiveTime: 0,
    },
    shield: {
      type: 'shield',
      ...SKILL_CONFIGS.shield,
      currentCooldown: 0,
      isActive: false,
      remainingActiveTime: 0,
    },
    slow: {
      type: 'slow',
      ...SKILL_CONFIGS.slow,
      currentCooldown: 0,
      isActive: false,
      remainingActiveTime: 0,
    },
  };
};

export const getInitialSkillEffects = (): SkillEffect => ({
  dash: {
    isDashing: false,
    dashDirection: null,
    dashTimer: 0,
    dashDistance: 0,
    invincible: false,
  },
  shield: {
    hasShield: false,
    shieldHealth: 1,
    shieldTimer: 0,
  },
  slow: {
    isSlowMotion: false,
    slowTimer: 0,
    slowFactor: 0.4,
  },
});

export const getInitialWaveState = (): WaveState => {
  const waveConfigs = getWaveConfigs();
  const firstWave = waveConfigs[0];
  
  return {
    currentWave: 1,
    waveProgress: 0,
    waveDuration: firstWave.duration,
    isEliteWave: firstWave.isElite,
    wavesCompleted: 0,
    nextWaveTimer: 0,
    waveTransition: false,
  };
};

export const getRandomEdgePosition = (): {
  position: Position;
  direction: 'up' | 'down' | 'left' | 'right';
} => {
  const edge = Math.floor(Math.random() * 4);

  switch (edge) {
    case 0:
      return {
        position: {
          x: Math.random() * (GAME_WIDTH - OBSTACLE_SIZE),
          y: -OBSTACLE_SIZE,
        },
        direction: 'down',
      };
    case 1:
      return {
        position: {
          x: Math.random() * (GAME_WIDTH - OBSTACLE_SIZE),
          y: GAME_HEIGHT,
        },
        direction: 'up',
      };
    case 2:
      return {
        position: {
          x: -OBSTACLE_SIZE,
          y: Math.random() * (GAME_HEIGHT - OBSTACLE_SIZE),
        },
        direction: 'right',
      };
    case 3:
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

export const createObstacle = (
  type: ObstacleType,
  baseSpeed: number,
  isElite = false
): Obstacle => {
  const { position, direction } = getRandomEdgePosition();
  const behaviorConfig = OBSTACLE_BEHAVIOR_CONFIGS[type];
  
  let size = OBSTACLE_SIZE;
  let speed = baseSpeed;
  
  if (type === 'heavy' && behaviorConfig.sizeMultiplier) {
    size = OBSTACLE_SIZE * behaviorConfig.sizeMultiplier;
  }
  if (type === 'heavy' && behaviorConfig.speedMultiplier) {
    speed = baseSpeed * behaviorConfig.speedMultiplier;
  }
  
  if (type === 'elite' && behaviorConfig.sizeMultiplier) {
    size = OBSTACLE_SIZE * behaviorConfig.sizeMultiplier;
  }
  if (type === 'elite' && behaviorConfig.speedMultiplier) {
    speed = baseSpeed * behaviorConfig.speedMultiplier;
  }
  
  const behavior: Obstacle['behavior'] = {
    type,
  };
  
  if (type === 'charger') {
    behavior.chargeDelay = behaviorConfig.chargeDelay || 1000;
    behavior.chargeSpeed = speed * (behaviorConfig.chargeSpeedMultiplier || 2.5);
    behavior.isCharging = false;
    behavior.hasCharged = false;
  }
  
  if (type === 'tracker') {
    behavior.trackDuration = behaviorConfig.trackDuration || 2000;
    behavior.trackTimer = 0;
    behavior.isTracking = true;
  }
  
  return {
    id: generateObstacleId(),
    position,
    size,
    speed,
    baseSpeed: speed,
    direction,
    behavior,
    isElite,
  };
};

export const getRandomObstacleType = (
  availableTypes: ObstacleType[]
): ObstacleType => {
  return availableTypes[Math.floor(Math.random() * availableTypes.length)];
};

export const checkCollision = (
  player: Player,
  obstacle: Obstacle,
  collisionBoxReduction = 1
): boolean => {
  const playerSize = player.size * collisionBoxReduction;
  const playerOffset = (player.size - playerSize) / 2;
  
  return (
    player.position.x + playerOffset < obstacle.position.x + obstacle.size &&
    player.position.x + playerOffset + playerSize > obstacle.position.x &&
    player.position.y + playerOffset < obstacle.position.y + obstacle.size &&
    player.position.y + playerOffset + playerSize > obstacle.position.y
  );
};

export const moveObstacle = (
  obstacle: Obstacle,
  playerPosition: Position,
  deltaTime: number,
  isSlowMotion: boolean,
  slowFactor: number
): Obstacle => {
  const newPosition = { ...obstacle.position };
  const newBehavior = { ...obstacle.behavior };
  let currentSpeed = obstacle.speed;
  
  if (isSlowMotion) {
    currentSpeed = obstacle.speed * slowFactor;
  }
  
  if (obstacle.behavior.type === 'charger') {
    if (!obstacle.behavior.hasCharged) {
      if (obstacle.behavior.chargeDelay !== undefined && obstacle.behavior.chargeDelay > 0) {
        newBehavior.chargeDelay = obstacle.behavior.chargeDelay - deltaTime;
        currentSpeed = obstacle.speed * 0.3;
      } else {
        newBehavior.isCharging = true;
        newBehavior.hasCharged = true;
        currentSpeed = obstacle.behavior.chargeSpeed || obstacle.speed * 2.5;
        if (isSlowMotion) {
          currentSpeed = currentSpeed * slowFactor;
        }
      }
    } else if (obstacle.behavior.isCharging) {
      currentSpeed = obstacle.behavior.chargeSpeed || obstacle.speed * 2.5;
      if (isSlowMotion) {
        currentSpeed = currentSpeed * slowFactor;
      }
    }
  }
  
  if (obstacle.behavior.type === 'tracker' && obstacle.behavior.isTracking) {
    const trackTimer = (obstacle.behavior.trackTimer || 0) + deltaTime;
    const trackDuration = obstacle.behavior.trackDuration || 2000;
    
    if (trackTimer < trackDuration) {
      newBehavior.trackTimer = trackTimer;
      
      const dx = playerPosition.x - obstacle.position.x;
      const dy = playerPosition.y - obstacle.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance > 0) {
        const normalizedDx = dx / distance;
        const normalizedDy = dy / distance;
        newPosition.x += normalizedDx * currentSpeed;
        newPosition.y += normalizedDy * currentSpeed;
      }
    } else {
      newBehavior.isTracking = false;
    }
  } else {
    switch (obstacle.direction) {
      case 'up':
        newPosition.y -= currentSpeed;
        break;
      case 'down':
        newPosition.y += currentSpeed;
        break;
      case 'left':
        newPosition.x -= currentSpeed;
        break;
      case 'right':
        newPosition.x += currentSpeed;
        break;
    }
  }
  
  return {
    ...obstacle,
    position: newPosition,
    behavior: newBehavior,
  };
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

export const calculateScore = (
  time: number,
  scoreMultiplier: number = 1
): number => {
  return Math.floor(time * 10 * scoreMultiplier);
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

export const getWaveConfig = (waveNumber: number): WaveConfig | undefined => {
  const waveConfigs = getWaveConfigs();
  return waveConfigs.find((w) => w.waveNumber === waveNumber);
};

export const getCurrentWaveConfig = (
  waveState: WaveState
): WaveConfig | undefined => {
  return getWaveConfig(waveState.currentWave);
};

export const selectRandomUpgrades = (
  count: number,
  excludeIds: UpgradeId[] = []
): Upgrade[] => {
  const allUpgrades = Object.values(UPGRADE_CONFIGS);
  const availableUpgrades = allUpgrades.filter(
    (u) => !excludeIds.includes(u.id)
  );
  
  const shuffled = [...availableUpgrades].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

export const applyUpgradeToStats = (
  upgrade: Upgrade,
  stats: PlayerStats,
  level: number = 1
): PlayerStats => {
  const newStats = { ...stats };
  
  switch (upgrade.id) {
    case 'movement_speed':
      newStats.movementSpeed = stats.movementSpeed * (1 + 0.15 * level);
      break;
    case 'cooldown_reduction':
      newStats.skillCooldownReduction = stats.skillCooldownReduction * (1 - 0.15 * level);
      break;
    case 'shield_duration':
      newStats.shieldDuration = stats.shieldDuration + 1 * level;
      break;
    case 'shield_strength':
      newStats.shieldStrength = stats.shieldStrength + 1 * level;
      break;
    case 'slow_duration':
      newStats.slowMotionDuration = stats.slowMotionDuration + 1 * level;
      break;
    case 'slow_strength':
      newStats.slowMotionStrength = Math.max(0.1, stats.slowMotionStrength - 0.15 * level);
      break;
    case 'dash_distance':
      newStats.dashDistance = stats.dashDistance * (1 + 0.3 * level);
      break;
    case 'dash_speed':
      newStats.dashSpeed = stats.dashSpeed * (1 + 0.5 * level);
      break;
    case 'score_multiplier':
      newStats.scoreMultiplier = stats.scoreMultiplier * (1 + 0.25 * level);
      break;
    case 'collision_box_reduction':
      newStats.collisionBoxReduction = Math.max(0.5, stats.collisionBoxReduction * (1 - 0.2 * level));
      break;
    case 'extra_shield':
      newStats.shieldStrength = stats.shieldStrength + 1;
      break;
    case 'double_dash':
      newStats.dashDistance = stats.dashDistance * 1.5;
      break;
  }
  
  return newStats;
};

export const applyAllUpgrades = (
  appliedUpgrades: AppliedUpgrade[]
): PlayerStats => {
  let stats = { ...INITIAL_PLAYER_STATS };
  
  for (const applied of appliedUpgrades) {
    stats = applyUpgradeToStats(applied.upgrade, stats, applied.level);
  }
  
  return stats;
};

export const shouldTriggerUpgrade = (
  wavesCompleted: number,
  triggerWaves: number[]
): boolean => {
  return triggerWaves.includes(wavesCompleted + 1);
};

export const getObstacleColor = (type: ObstacleType): { color: string; glowColor: string } => {
  const config = OBSTACLE_BEHAVIOR_CONFIGS[type];
  return {
    color: config.color,
    glowColor: config.glowColor,
  };
};

export const getUpgradeRarityColor = (
  rarity: 'common' | 'rare' | 'epic'
): { border: string; bg: string; text: string } => {
  switch (rarity) {
    case 'common':
      return {
        border: '#4ecdc4',
        bg: 'rgba(78, 205, 196, 0.1)',
        text: '#4ecdc4',
      };
    case 'rare':
      return {
        border: '#6c5ce7',
        bg: 'rgba(108, 92, 231, 0.1)',
        text: '#a29bfe',
      };
    case 'epic':
      return {
        border: '#e17055',
        bg: 'rgba(225, 112, 85, 0.1)',
        text: '#fab1a0',
      };
  }
};

export const getUpgradeRarityName = (
  rarity: 'common' | 'rare' | 'epic'
): string => {
  switch (rarity) {
    case 'common':
      return '普通';
    case 'rare':
      return '稀有';
    case 'epic':
      return '史诗';
  }
};

export const clampPosition = (
  position: Position,
  size: number
): Position => {
  return {
    x: Math.max(0, Math.min(GAME_WIDTH - size, position.x)),
    y: Math.max(0, Math.min(GAME_HEIGHT - size, position.y)),
  };
};

export const getDirectionFromKeys = (
  keysPressed: Set<string>
): Position | null => {
  let dx = 0;
  let dy = 0;
  
  if (keysPressed.has('up')) dy -= 1;
  if (keysPressed.has('down')) dy += 1;
  if (keysPressed.has('left')) dx -= 1;
  if (keysPressed.has('right')) dx += 1;
  
  if (dx === 0 && dy === 0) return null;
  
  const length = Math.sqrt(dx * dx + dy * dy);
  return {
    x: dx / length,
    y: dy / length,
  };
};

export const getInitialGameState = (highScore: number): GameState => {
  return {
    status: 'start',
    countdown: 3,
    score: 0,
    survivalTime: 0,
    difficulty: 1,
    highScore,
    player: getInitialPlayer(),
    playerStats: { ...INITIAL_PLAYER_STATS },
    obstacles: [],
    skills: getInitialSkillState(),
    skillEffects: getInitialSkillEffects(),
    appliedUpgrades: [],
    pendingUpgrades: [],
    waveState: getInitialWaveState(),
  };
};
