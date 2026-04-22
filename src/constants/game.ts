import { DifficultyConfig, WaveConfig, ObstacleType, SkillType, PlayerStats, Upgrade, UpgradeId } from '../types/game';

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

export const SKILL_KEYS: Record<string, SkillType> = {
  'q': 'dash',
  'Q': 'dash',
  'e': 'shield',
  'E': 'shield',
  'r': 'slow',
  'R': 'slow',
  '1': 'dash',
  '2': 'shield',
  '3': 'slow',
};

export const STORAGE_KEY_HIGH_SCORE = 'duobi_high_score';
export const STORAGE_KEY_GAME_STATS = 'duobi_game_stats';

export const SKILL_CONFIGS: Record<SkillType, {
  name: string;
  icon: string;
  key: string;
  maxCooldown: number;
  activeDuration: number;
  description: string;
}> = {
  dash: {
    name: '冲刺',
    icon: '⚡',
    key: 'Q',
    maxCooldown: 5000,
    activeDuration: 200,
    description: '向当前移动方向快速冲刺，期间无敌',
  },
  shield: {
    name: '护盾',
    icon: '🛡️',
    key: 'E',
    maxCooldown: 8000,
    activeDuration: 3000,
    description: '生成护盾，可抵挡1次伤害',
  },
  slow: {
    name: '时停',
    icon: '⏱️',
    key: 'R',
    maxCooldown: 12000,
    activeDuration: 3000,
    description: '减缓所有障碍物的移动速度',
  },
};

export const UPGRADE_CONFIGS: Record<UpgradeId, Upgrade> = {
  movement_speed: {
    id: 'movement_speed',
    name: '疾风步',
    description: '移动速度 +15%',
    icon: '👟',
    rarity: 'common',
  },
  cooldown_reduction: {
    id: 'cooldown_reduction',
    name: '冷却缩减',
    description: '技能冷却时间 -15%',
    icon: '🔄',
    rarity: 'common',
  },
  shield_duration: {
    id: 'shield_duration',
    name: '持久护盾',
    description: '护盾持续时间 +1秒',
    icon: '🛡️',
    rarity: 'common',
  },
  shield_strength: {
    id: 'shield_strength',
    name: '强化护盾',
    description: '护盾可抵挡额外1次伤害',
    icon: '💎',
    rarity: 'rare',
  },
  slow_duration: {
    id: 'slow_duration',
    name: '时间延长',
    description: '时停持续时间 +1秒',
    icon: '⏳',
    rarity: 'common',
  },
  slow_strength: {
    id: 'slow_strength',
    name: '深度减速',
    description: '时停效果增强，减速更多',
    icon: '❄️',
    rarity: 'rare',
  },
  dash_distance: {
    id: 'dash_distance',
    name: '远程冲刺',
    description: '冲刺距离 +30%',
    icon: '💨',
    rarity: 'common',
  },
  dash_speed: {
    id: 'dash_speed',
    name: '极速冲刺',
    description: '冲刺速度 +50%',
    icon: '⚡',
    rarity: 'rare',
  },
  score_multiplier: {
    id: 'score_multiplier',
    name: '得分达人',
    description: '得分倍率 +25%',
    icon: '⭐',
    rarity: 'common',
  },
  collision_box_reduction: {
    id: 'collision_box_reduction',
    name: '身形灵巧',
    description: '碰撞判定范围 -20%',
    icon: '✨',
    rarity: 'rare',
  },
  extra_shield: {
    id: 'extra_shield',
    name: '双护盾',
    description: '护盾可抵挡2次伤害',
    icon: '🔰',
    rarity: 'epic',
  },
  double_dash: {
    id: 'double_dash',
    name: '连续冲刺',
    description: '可以连续冲刺2次',
    icon: '🔥',
    rarity: 'epic',
  },
};

export const getWaveConfigs = (): WaveConfig[] => {
  const waves: WaveConfig[] = [];
  const totalWaves = 20;
  
  for (let i = 1; i <= totalWaves; i++) {
    const isElite = i % 5 === 0;
    const baseSpeed = 3 + Math.floor((i - 1) / 4) * 0.5;
    const spawnInterval = Math.max(400, 1500 - (i - 1) * 50);
    
    let obstacleTypes: ObstacleType[] = ['normal'];
    if (i >= 3) obstacleTypes.push('charger');
    if (i >= 6) obstacleTypes.push('tracker');
    if (i >= 9) obstacleTypes.push('heavy');
    
    if (isElite) {
      obstacleTypes = ['normal', 'charger', 'tracker', 'heavy', 'elite'];
    }
    
    waves.push({
      waveNumber: i,
      duration: isElite ? 25 : 20,
      isElite,
      name: isElite ? `精英波 ${i}` : `第 ${i} 波`,
      description: isElite 
        ? '⚠️ 精英波次！小心更强的敌人！' 
        : getWaveDescription(i),
      obstacleTypes,
      spawnInterval: isElite ? spawnInterval * 0.7 : spawnInterval,
      baseSpeed: isElite ? baseSpeed * 1.3 : baseSpeed,
      eliteMultiplier: isElite ? 1.5 : 1,
    });
  }
  
  return waves;
};

const getWaveDescription = (wave: number): string => {
  if (wave <= 2) return '热身阶段，熟悉操作';
  if (wave <= 5) return '冲锋者出现，小心突袭！';
  if (wave <= 8) return '追踪者加入，它们会追踪你！';
  if (wave <= 12) return '重型障碍出现，体积更大！';
  if (wave <= 16) return '节奏加快，保持专注！';
  return '极限挑战，生存本能！';
};

export const UPGRADE_TRIGGER_WAVES = [3, 7, 12, 17];

export const INITIAL_PLAYER_STATS: PlayerStats = {
  movementSpeed: 1,
  skillCooldownReduction: 1,
  shieldDuration: 1,
  shieldStrength: 1,
  slowMotionDuration: 1,
  slowMotionStrength: 0.4,
  dashDistance: 1,
  dashSpeed: 1,
  scoreMultiplier: 1,
  collisionBoxReduction: 1,
};

export const OBSTACLE_BEHAVIOR_CONFIGS = {
  normal: {
    name: '普通',
    color: '#ff6b6b',
    glowColor: '#ff3333',
  },
  charger: {
    name: '冲锋者',
    chargeDelay: 1000,
    chargeSpeedMultiplier: 2.5,
    color: '#ff9f43',
    glowColor: '#ff6b00',
  },
  tracker: {
    name: '追踪者',
    trackDuration: 2000,
    color: '#ee5a24',
    glowColor: '#c23616',
  },
  heavy: {
    name: '重型',
    sizeMultiplier: 1.8,
    speedMultiplier: 0.6,
    color: '#e84393',
    glowColor: '#c44569',
  },
  elite: {
    name: '精英',
    sizeMultiplier: 1.3,
    speedMultiplier: 1.2,
    color: '#9b59b6',
    glowColor: '#8e44ad',
  },
};

export const WAVE_TRANSITION_DURATION = 1500;
