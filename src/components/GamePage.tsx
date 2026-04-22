import React, { useEffect, useRef, useCallback, useState } from 'react';
import {
  GameState,
  SkillType,
  Upgrade,
} from '../types/game';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  KEY_MAPPINGS,
  SKILL_KEYS,
  PLAYER_SPEED,
  UPGRADE_TRIGGER_WAVES,
  SKILL_CONFIGS,
  getWaveConfigs,
} from '../constants/game';
import {
  createObstacle,
  getRandomObstacleType,
  checkCollision,
  moveObstacle,
  isObstacleOutOfBounds,
  getCurrentWaveConfig,
  selectRandomUpgrades,
  calculateScore,
  setHighScore,
  getObstacleColor,
  clampPosition,
  getDirectionFromKeys,
} from '../utils/gameUtils';
import SkillBar from './SkillBar';
import WaveIndicator from './WaveIndicator';
import UpgradePanel from './UpgradePanel';
import '../styles/GamePage.css';

interface GamePageProps {
  initialState: GameState;
  onGameOver: (finalState: GameState) => void;
  onPause: () => void;
  isPaused: boolean;
}

const GamePage: React.FC<GamePageProps> = ({
  initialState,
  onGameOver,
  onPause,
  isPaused,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keysPressed = useRef<Set<string>>(new Set());
  const animationFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const obstacleSpawnTimerRef = useRef<number>(0);
  const countdownTimerRef = useRef<number>(0);
  const gameTimeRef = useRef<number>(0);
  const waveTimerRef = useRef<number>(0);
  
  const gameStateRef = useRef<GameState>({ ...initialState });
  const propsRef = useRef({ isPaused, onPause, onGameOver });
  const initializedRef = useRef(false);
  
  const [showUpgradePanel, setShowUpgradePanel] = useState(false);
  const [pendingUpgrades, setPendingUpgrades] = useState<Upgrade[]>([]);
  const [, forceUpdate] = useState({});

  useEffect(() => {
    propsRef.current = { isPaused, onPause, onGameOver };
  }, [isPaused, onPause, onGameOver]);

  const spawnObstacle = useCallback(() => {
    const state = gameStateRef.current;
    const waveConfig = getCurrentWaveConfig(state.waveState);
    
    if (!waveConfig) return;
    
    const obstacleType = getRandomObstacleType(waveConfig.obstacleTypes);
    const newObstacle = createObstacle(
      obstacleType,
      waveConfig.baseSpeed,
      obstacleType === 'elite'
    );
    
    gameStateRef.current.obstacles.push(newObstacle);
  }, []);

  const updatePlayer = useCallback((_deltaTime: number) => {
    const state = gameStateRef.current;
    const { player, playerStats, skillEffects } = state;
    
    if (skillEffects.dash.isDashing && skillEffects.dash.dashDirection) {
      const dashSpeed = PLAYER_SPEED * 4 * playerStats.dashSpeed;
      const direction = skillEffects.dash.dashDirection;
      
      const newPosition = {
        x: player.position.x + direction.x * dashSpeed,
        y: player.position.y + direction.y * dashSpeed,
      };
      
      gameStateRef.current.player.position = clampPosition(newPosition, player.size);
      return;
    }
    
    const direction = getDirectionFromKeys(keysPressed.current);
    if (!direction) return;
    
    const speed = PLAYER_SPEED * playerStats.movementSpeed;
    const newPosition = {
      x: player.position.x + direction.x * speed,
      y: player.position.y + direction.y * speed,
    };
    
    gameStateRef.current.player.position = clampPosition(newPosition, player.size);
  }, []);

  const updateObstacles = useCallback((_deltaTime: number) => {
    const state = gameStateRef.current;
    const { player, skillEffects, playerStats } = state;
    
    gameStateRef.current.obstacles = state.obstacles
      .map((obstacle) =>
        moveObstacle(
          obstacle,
          player.position,
          _deltaTime,
          skillEffects.slow.isSlowMotion,
          playerStats.slowMotionStrength
        )
      )
      .filter((obstacle) => !isObstacleOutOfBounds(obstacle));
  }, []);

  const updateSkills = useCallback((deltaTime: number) => {
    const state = gameStateRef.current;
    const { skills, skillEffects, playerStats } = state;
    
    const cooldownReduction = playerStats.skillCooldownReduction;
    
    (['dash', 'shield', 'slow'] as SkillType[]).forEach((type) => {
      const skill = skills[type];
      
      if (skill.currentCooldown > 0) {
        skill.currentCooldown = Math.max(0, skill.currentCooldown - deltaTime * cooldownReduction);
      }
      
      if (skill.isActive) {
        skill.remainingActiveTime -= deltaTime;
        if (skill.remainingActiveTime <= 0) {
          skill.isActive = false;
          skill.remainingActiveTime = 0;
          
          if (type === 'shield') {
            skillEffects.shield.hasShield = false;
            skillEffects.shield.shieldTimer = 0;
          }
          if (type === 'slow') {
            skillEffects.slow.isSlowMotion = false;
            skillEffects.slow.slowTimer = 0;
          }
        }
      }
    });
    
    if (skillEffects.dash.isDashing) {
      skillEffects.dash.dashTimer -= deltaTime;
      if (skillEffects.dash.dashTimer <= 0) {
        skillEffects.dash.isDashing = false;
        skillEffects.dash.invincible = false;
        skillEffects.dash.dashDirection = null;
        skills.dash.isActive = false;
      }
    }
  }, []);

  const advanceToNextWave = useCallback(() => {
    const state = gameStateRef.current;
    const waveConfigs = getWaveConfigs();
    const nextWaveNumber = state.waveState.currentWave + 1;
    const nextWaveConfig = waveConfigs.find((w) => w.waveNumber === nextWaveNumber);
    
    if (nextWaveConfig) {
      state.waveState.currentWave = nextWaveNumber;
      state.waveState.waveProgress = 0;
      state.waveState.waveDuration = nextWaveConfig.duration;
      state.waveState.isEliteWave = nextWaveConfig.isElite;
      state.waveState.waveTransition = true;
      
      setTimeout(() => {
        if (gameStateRef.current.waveState) {
          gameStateRef.current.waveState.waveTransition = false;
        }
      }, 100);
    }
  }, []);

  const updateWaveState = useCallback((deltaTime: number) => {
    const state = gameStateRef.current;
    const { waveState } = state;
    
    waveTimerRef.current += deltaTime;
    
    if (waveTimerRef.current >= 1000) {
      waveTimerRef.current = 0;
      waveState.waveProgress += 1;
      
      if (waveState.waveProgress >= waveState.waveDuration) {
        waveState.wavesCompleted += 1;
        
        if (UPGRADE_TRIGGER_WAVES.includes(waveState.wavesCompleted)) {
          const appliedIds = state.appliedUpgrades.map((u) => u.upgrade.id);
          const upgrades = selectRandomUpgrades(3, appliedIds);
          setPendingUpgrades(upgrades);
          setShowUpgradePanel(true);
          gameStateRef.current.status = 'upgrade';
          return;
        }
        
        advanceToNextWave();
      }
    }
  }, [advanceToNextWave]);

  const useSkill = useCallback((skillType: SkillType) => {
    const state = gameStateRef.current;
    const { skills, skillEffects, playerStats } = state;
    const skill = skills[skillType];
    
    if (skill.currentCooldown > 0 || skill.isActive) return;
    
    const config = SKILL_CONFIGS[skillType];
    
    switch (skillType) {
      case 'dash': {
        const direction = getDirectionFromKeys(keysPressed.current);
        if (!direction) {
          const lastDirection = skillEffects.dash.dashDirection;
          if (!lastDirection) return;
        }
        
        skill.isActive = true;
        skill.currentCooldown = skill.maxCooldown;
        skill.remainingActiveTime = config.activeDuration;
        
        skillEffects.dash.isDashing = true;
        skillEffects.dash.invincible = true;
        skillEffects.dash.dashDirection = direction || { x: 0, y: -1 };
        skillEffects.dash.dashTimer = config.activeDuration;
        break;
      }
      
      case 'shield': {
        const shieldDuration = (config.activeDuration * playerStats.shieldDuration);
        const shieldHealth = playerStats.shieldStrength;
        
        skill.isActive = true;
        skill.currentCooldown = skill.maxCooldown;
        skill.remainingActiveTime = shieldDuration;
        
        skillEffects.shield.hasShield = true;
        skillEffects.shield.shieldHealth = shieldHealth;
        skillEffects.shield.shieldTimer = shieldDuration;
        break;
      }
      
      case 'slow': {
        const slowDuration = (config.activeDuration * playerStats.slowMotionDuration);
        
        skill.isActive = true;
        skill.currentCooldown = skill.maxCooldown;
        skill.remainingActiveTime = slowDuration;
        
        skillEffects.slow.isSlowMotion = true;
        skillEffects.slow.slowTimer = slowDuration;
        skillEffects.slow.slowFactor = playerStats.slowMotionStrength;
        break;
      }
    }
  }, []);

  const checkGameOver = useCallback(() => {
    const state = gameStateRef.current;
    const { player, obstacles, skillEffects, playerStats } = state;
    
    for (const obstacle of obstacles) {
      if (checkCollision(player, obstacle, playerStats.collisionBoxReduction)) {
        if (skillEffects.dash.invincible) {
          continue;
        }
        
        if (skillEffects.shield.hasShield && skillEffects.shield.shieldHealth > 0) {
          skillEffects.shield.shieldHealth -= 1;
          if (skillEffects.shield.shieldHealth <= 0) {
            skillEffects.shield.hasShield = false;
            state.skills.shield.isActive = false;
            state.skills.shield.remainingActiveTime = 0;
          }
          
          const index = obstacles.indexOf(obstacle);
          if (index > -1) {
            obstacles.splice(index, 1);
          }
          continue;
        }
        
        if (state.score > state.highScore) {
          setHighScore(state.score);
          state.highScore = state.score;
        }
        propsRef.current.onGameOver({ ...state });
        return true;
      }
    }
    return false;
  }, []);

  const handleUpgradeSelect = useCallback((upgrade: Upgrade) => {
    const state = gameStateRef.current;
    
    const existingUpgrade = state.appliedUpgrades.find(
      (u) => u.upgrade.id === upgrade.id
    );
    
    if (existingUpgrade) {
      existingUpgrade.level += 1;
    } else {
      state.appliedUpgrades.push({
        upgrade,
        level: 1,
      });
    }
    
    let newStats = { ...state.playerStats };
    
    state.appliedUpgrades.forEach((applied) => {
      for (let i = 0; i < applied.level; i++) {
        switch (applied.upgrade.id) {
          case 'movement_speed':
            newStats.movementSpeed *= 1.15;
            break;
          case 'cooldown_reduction':
            newStats.skillCooldownReduction *= 0.85;
            break;
          case 'shield_duration':
            newStats.shieldDuration += 1;
            break;
          case 'shield_strength':
            newStats.shieldStrength += 1;
            break;
          case 'slow_duration':
            newStats.slowMotionDuration += 1;
            break;
          case 'slow_strength':
            newStats.slowMotionStrength = Math.max(0.1, newStats.slowMotionStrength - 0.15);
            break;
          case 'dash_distance':
            newStats.dashDistance *= 1.3;
            break;
          case 'dash_speed':
            newStats.dashSpeed *= 1.5;
            break;
          case 'score_multiplier':
            newStats.scoreMultiplier *= 1.25;
            break;
          case 'collision_box_reduction':
            newStats.collisionBoxReduction = Math.max(0.5, newStats.collisionBoxReduction * 0.8);
            break;
          case 'extra_shield':
            newStats.shieldStrength += 1;
            break;
          case 'double_dash':
            newStats.dashDistance *= 1.5;
            break;
        }
      }
    });
    
    state.playerStats = newStats;
    
    setShowUpgradePanel(false);
    setPendingUpgrades([]);
    state.status = 'playing';
    advanceToNextWave();
  }, [advanceToNextWave]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const state = gameStateRef.current;
      const { isPaused } = propsRef.current;
      
      if (e.key === 'Escape') {
        if (state.status === 'playing') {
          propsRef.current.onPause();
        }
        return;
      }
      
      const skillType = SKILL_KEYS[e.key];
      if (skillType && state.status === 'playing' && !isPaused) {
        useSkill(skillType);
        return;
      }
      
      const direction = KEY_MAPPINGS[e.key];
      if (direction) {
        e.preventDefault();
        keysPressed.current.add(direction);
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      const direction = KEY_MAPPINGS[e.key];
      if (direction) {
        e.preventDefault();
        keysPressed.current.delete(direction);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [useSkill]);

  useEffect(() => {
    const interval = setInterval(() => {
      forceUpdate({});
    }, 100);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // 只在第一次执行时初始化状态
    if (!initializedRef.current) {
      gameStateRef.current = {
        ...initialState,
        status: 'countdown',
      };
      
      countdownTimerRef.current = 0;
      waveTimerRef.current = 0;
      obstacleSpawnTimerRef.current = 0;
      gameTimeRef.current = 0;
      lastTimeRef.current = performance.now();
      keysPressed.current.clear();
      
      initializedRef.current = true;
    }
    
    const drawGame = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      const state = gameStateRef.current;
      const { player, obstacles, countdown, status, skillEffects } = state;
      const { isPaused } = propsRef.current;
      
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      
      ctx.strokeStyle = skillEffects.slow.isSlowMotion ? '#4a90d933' : '#00ff8833';
      ctx.lineWidth = 1;
      const gridSize = 30;
      for (let x = 0; x <= GAME_WIDTH; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, GAME_HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y <= GAME_HEIGHT; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(GAME_WIDTH, y);
        ctx.stroke();
      }
      
      const borderColor = skillEffects.slow.isSlowMotion ? '#4a90d9' : '#00ff88';
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, GAME_WIDTH - 4, GAME_HEIGHT - 4);
      
      obstacles.forEach((obstacle) => {
        const colors = getObstacleColor(obstacle.behavior.type);
        
        const gradient = ctx.createRadialGradient(
          obstacle.position.x + obstacle.size / 2,
          obstacle.position.y + obstacle.size / 2,
          0,
          obstacle.position.x + obstacle.size / 2,
          obstacle.position.y + obstacle.size / 2,
          obstacle.size / 2
        );
        gradient.addColorStop(0, colors.color);
        gradient.addColorStop(1, colors.glowColor);
        
        ctx.fillStyle = gradient;
        ctx.shadowColor = colors.glowColor;
        ctx.shadowBlur = obstacle.isElite ? 20 : 10;
        ctx.fillRect(obstacle.position.x, obstacle.position.y, obstacle.size, obstacle.size);
        ctx.shadowBlur = 0;
        
        ctx.strokeStyle = colors.glowColor;
        ctx.lineWidth = obstacle.isElite ? 3 : 2;
        ctx.strokeRect(obstacle.position.x, obstacle.position.y, obstacle.size, obstacle.size);
        
        if (obstacle.behavior.type === 'tracker' && obstacle.behavior.isTracking) {
          ctx.strokeStyle = 'rgba(238, 90, 36, 0.3)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(
            obstacle.position.x + obstacle.size / 2,
            obstacle.position.y + obstacle.size / 2
          );
          ctx.lineTo(player.position.x + player.size / 2, player.position.y + player.size / 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        
        if (obstacle.behavior.type === 'charger' && !obstacle.behavior.hasCharged) {
          const flashOpacity = 0.3 + Math.sin(Date.now() / 100) * 0.2;
          ctx.fillStyle = `rgba(255, 159, 67, ${flashOpacity})`;
          ctx.fillRect(obstacle.position.x, obstacle.position.y, obstacle.size, obstacle.size);
        }
      });
      
      const playerGradient = ctx.createRadialGradient(
        player.position.x + player.size / 2,
        player.position.y + player.size / 2,
        0,
        player.position.x + player.size / 2,
        player.position.y + player.size / 2,
        player.size / 2
      );
      
      if (skillEffects.dash.isDashing) {
        playerGradient.addColorStop(0, '#00ffff');
        playerGradient.addColorStop(1, '#0088ff');
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 30;
      } else if (skillEffects.shield.hasShield) {
        playerGradient.addColorStop(0, '#ffd700');
        playerGradient.addColorStop(1, '#ffaa00');
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 20;
      } else {
        playerGradient.addColorStop(0, '#4ecdc4');
        playerGradient.addColorStop(1, '#45b7aa');
        ctx.shadowColor = '#4ecdc4';
        ctx.shadowBlur = 15;
      }
      
      ctx.fillStyle = playerGradient;
      ctx.fillRect(player.position.x, player.position.y, player.size, player.size);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = skillEffects.dash.isDashing ? '#00ffff' : (skillEffects.shield.hasShield ? '#ffd700' : '#00ffff');
      ctx.lineWidth = 2;
      ctx.strokeRect(player.position.x, player.position.y, player.size, player.size);
      
      if (skillEffects.shield.hasShield) {
        const shieldRadius = player.size * 0.8;
        const shieldOpacity = 0.3 + Math.sin(Date.now() / 200) * 0.1;
        
        ctx.strokeStyle = `rgba(255, 215, 0, ${shieldOpacity})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(
          player.position.x + player.size / 2,
          player.position.y + player.size / 2,
          shieldRadius,
          0,
          Math.PI * 2
        );
        ctx.stroke();
        
        ctx.fillStyle = `rgba(255, 215, 0, ${shieldOpacity * 0.3})`;
        ctx.fill();
      }
      
      if (skillEffects.slow.isSlowMotion) {
        ctx.fillStyle = 'rgba(74, 144, 217, 0.1)';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      }
      
      if (status === 'countdown') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        
        ctx.font = 'bold 120px Courier New';
        ctx.fillStyle = '#00ff88';
        ctx.shadowColor = '#00ff88';
        ctx.shadowBlur = 20;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(countdown.toString(), GAME_WIDTH / 2, GAME_HEIGHT / 2);
        ctx.shadowBlur = 0;
        
        ctx.font = 'bold 24px Courier New';
        ctx.fillStyle = '#888';
        ctx.fillText('准备开始...', GAME_WIDTH / 2, GAME_HEIGHT / 2 + 80);
      }
      
      if (isPaused && status === 'playing') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        
        ctx.font = 'bold 48px Courier New';
        ctx.fillStyle = '#ffd700';
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 15;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('游戏暂停', GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20);
        ctx.shadowBlur = 0;
        
        ctx.font = 'bold 18px Courier New';
        ctx.fillStyle = '#888';
        ctx.fillText('按 ESC 继续', GAME_WIDTH / 2, GAME_HEIGHT / 2 + 40);
      }
    };
    
    const gameLoop = (timestamp: number) => {
      if (gameStateRef.current.status === 'gameover') {
        return;
      }
      
      const { isPaused } = propsRef.current;
      
      const deltaTime = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;
      
      const state = gameStateRef.current;
      const { status } = state;
      
      if (status === 'countdown') {
        countdownTimerRef.current += deltaTime;
        if (countdownTimerRef.current >= 1000) {
          countdownTimerRef.current = 0;
          state.countdown -= 1;
          
          if (state.countdown <= 0) {
            state.status = 'playing';
            gameTimeRef.current = 0;
            waveTimerRef.current = 0;
            obstacleSpawnTimerRef.current = 0;
          }
        }
      }
      
      if (status === 'playing' && !isPaused) {
        gameTimeRef.current += deltaTime;
        obstacleSpawnTimerRef.current += deltaTime;
        
        if (gameTimeRef.current >= 1000) {
          gameTimeRef.current = 0;
          state.survivalTime += 1;
          state.score = calculateScore(state.survivalTime, state.playerStats.scoreMultiplier);
        }
        
        const waveConfig = getCurrentWaveConfig(state.waveState);
        if (waveConfig && obstacleSpawnTimerRef.current >= waveConfig.spawnInterval) {
          obstacleSpawnTimerRef.current = 0;
          spawnObstacle();
        }
        
        updatePlayer(deltaTime);
        updateObstacles(deltaTime);
        updateSkills(deltaTime);
        updateWaveState(deltaTime);
        
        if (checkGameOver()) {
          return;
        }
      }
      
      if (status === 'playing' || status === 'countdown' || status === 'paused' || status === 'upgrade') {
        drawGame();
      }
      
      animationFrameRef.current = requestAnimationFrame(gameLoop);
    };
    
    animationFrameRef.current = requestAnimationFrame(gameLoop);
    
    return () => {
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  const { score, survivalTime, difficulty, highScore, skills, waveState } = gameStateRef.current;
  const appliedUpgradeIds = gameStateRef.current.appliedUpgrades.map((u) => u.upgrade.id);

  return (
    <div className="game-page">
      <div className="game-page__top-bar">
        <WaveIndicator 
          waveState={waveState} 
          showTransition={true}
        />
        
        <div className="game-page__stats-group">
          <div className="game-page__stat">
            <span className="game-page__stat-label">分数</span>
            <span className="game-page__stat-value">{score}</span>
          </div>
          <div className="game-page__stat">
            <span className="game-page__stat-label">时间</span>
            <span className="game-page__stat-value">{survivalTime}s</span>
          </div>
          <div className="game-page__stat">
            <span className="game-page__stat-label">难度</span>
            <span className="game-page__stat-value game-page__stat-value--difficulty">
              Lv.{difficulty}
            </span>
          </div>
          <div className="game-page__stat">
            <span className="game-page__stat-label">最高分</span>
            <span className="game-page__stat-value game-page__stat-value--high">{highScore}</span>
          </div>
        </div>
      </div>
      
      <div className="game-page__canvas-container">
        <canvas
          ref={canvasRef}
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          className="game-page__canvas"
        />
      </div>
      
      <div className="game-page__bottom-bar">
        <SkillBar 
          skills={skills} 
          onSkillUse={useSkill}
        />
        <div className="game-page__controls-hint">
          <span className="game-page__hint">
            WASD/方向键 移动 | Q/E/R 技能 | ESC 暂停
          </span>
        </div>
      </div>
      
      {showUpgradePanel && (
        <UpgradePanel
          upgrades={pendingUpgrades}
          onSelect={handleUpgradeSelect}
          appliedUpgradeIds={appliedUpgradeIds}
        />
      )}
    </div>
  );
};

export default GamePage;
