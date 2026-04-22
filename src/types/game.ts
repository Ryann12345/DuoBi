export interface Position {
  x: number;
  y: number;
}

export interface Player {
  position: Position;
  size: number;
  speed: number;
  baseSpeed: number;
}

export interface PlayerStats {
  movementSpeed: number;
  skillCooldownReduction: number;
  shieldDuration: number;
  shieldStrength: number;
  slowMotionDuration: number;
  slowMotionStrength: number;
  dashDistance: number;
  dashSpeed: number;
  scoreMultiplier: number;
  collisionBoxReduction: number;
}

export type ObstacleType = 'normal' | 'charger' | 'tracker' | 'heavy' | 'elite';

export interface ObstacleBehavior {
  type: ObstacleType;
  chargeDelay?: number;
  chargeSpeed?: number;
  isCharging?: boolean;
  hasCharged?: boolean;
  trackDuration?: number;
  trackTimer?: number;
  isTracking?: boolean;
}

export interface Obstacle {
  id: string;
  position: Position;
  size: number;
  speed: number;
  baseSpeed: number;
  direction: 'up' | 'down' | 'left' | 'right';
  behavior: ObstacleBehavior;
  isElite?: boolean;
}

export type GameStatus = 'start' | 'countdown' | 'playing' | 'paused' | 'upgrade' | 'gameover';

export type SkillType = 'dash' | 'shield' | 'slow';

export interface SkillState {
  type: SkillType;
  name: string;
  icon: string;
  key: string;
  currentCooldown: number;
  maxCooldown: number;
  isActive: boolean;
  activeDuration: number;
  remainingActiveTime: number;
}

export interface SkillEffect {
  dash: {
    isDashing: boolean;
    dashDirection: Position | null;
    dashTimer: number;
    dashDistance: number;
    invincible: boolean;
  };
  shield: {
    hasShield: boolean;
    shieldHealth: number;
    shieldTimer: number;
  };
  slow: {
    isSlowMotion: boolean;
    slowTimer: number;
    slowFactor: number;
  };
}

export type UpgradeId = 
  | 'movement_speed'
  | 'cooldown_reduction'
  | 'shield_duration'
  | 'shield_strength'
  | 'slow_duration'
  | 'slow_strength'
  | 'dash_distance'
  | 'dash_speed'
  | 'score_multiplier'
  | 'collision_box_reduction'
  | 'extra_shield'
  | 'double_dash';

export interface Upgrade {
  id: UpgradeId;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic';
}

export interface AppliedUpgrade {
  upgrade: Upgrade;
  level: number;
}

export interface WaveConfig {
  waveNumber: number;
  duration: number;
  isElite: boolean;
  name: string;
  description: string;
  obstacleTypes: ObstacleType[];
  spawnInterval: number;
  baseSpeed: number;
  eliteMultiplier?: number;
}

export interface WaveState {
  currentWave: number;
  waveProgress: number;
  waveDuration: number;
  isEliteWave: boolean;
  wavesCompleted: number;
  nextWaveTimer: number;
  waveTransition: boolean;
}

export interface GameState {
  status: GameStatus;
  countdown: number;
  score: number;
  survivalTime: number;
  difficulty: number;
  highScore: number;
  player: Player;
  playerStats: PlayerStats;
  obstacles: Obstacle[];
  skills: Record<SkillType, SkillState>;
  skillEffects: SkillEffect;
  appliedUpgrades: AppliedUpgrade[];
  pendingUpgrades: Upgrade[];
  waveState: WaveState;
}

export interface DifficultyConfig {
  level: number;
  obstacleSpeed: number;
  spawnInterval: number;
  description: string;
}
