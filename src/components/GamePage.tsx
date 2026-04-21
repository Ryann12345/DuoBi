import React, { useEffect, useRef, useCallback } from 'react';
import { GameState, Obstacle } from '../types/game';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  KEY_MAPPINGS,
  COUNTDOWN_SECONDS,
  PLAYER_SPEED,
  OBSTACLE_SIZE,
} from '../constants/game';
import {
  getInitialPlayer,
  getRandomEdgePosition,
  generateObstacleId,
  checkCollision,
  moveObstacle,
  isObstacleOutOfBounds,
  getDifficultyByTime,
  calculateScore,
  setHighScore,
} from '../utils/gameUtils';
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
  const gameStateRef = useRef<GameState>(initialState);
  const keysPressed = useRef<Set<string>>(new Set());
  const animationFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const obstacleSpawnTimerRef = useRef<number>(0);
  const countdownTimerRef = useRef<number>(0);
  const gameTimeRef = useRef<number>(0);

  const spawnObstacle = useCallback(() => {
    const { survivalTime } = gameStateRef.current;
    const difficulty = getDifficultyByTime(survivalTime);
    const { position, direction } = getRandomEdgePosition();
    
    const newObstacle: Obstacle = {
      id: generateObstacleId(),
      position,
      size: OBSTACLE_SIZE,
      speed: difficulty.obstacleSpeed,
      direction,
    };
    
    gameStateRef.current.obstacles.push(newObstacle);
  }, []);

  const updatePlayer = useCallback(() => {
    const { player } = gameStateRef.current;
    const newPosition = { ...player.position };
    
    if (keysPressed.current.has('up')) {
      newPosition.y -= PLAYER_SPEED;
    }
    if (keysPressed.current.has('down')) {
      newPosition.y += PLAYER_SPEED;
    }
    if (keysPressed.current.has('left')) {
      newPosition.x -= PLAYER_SPEED;
    }
    if (keysPressed.current.has('right')) {
      newPosition.x += PLAYER_SPEED;
    }
    
    newPosition.x = Math.max(0, Math.min(GAME_WIDTH - player.size, newPosition.x));
    newPosition.y = Math.max(0, Math.min(GAME_HEIGHT - player.size, newPosition.y));
    
    gameStateRef.current.player.position = newPosition;
  }, []);

  const updateObstacles = useCallback(() => {
    gameStateRef.current.obstacles = gameStateRef.current.obstacles
      .map(moveObstacle)
      .filter((obstacle) => !isObstacleOutOfBounds(obstacle));
  }, []);

  const checkGameOver = useCallback(() => {
    const { player, obstacles } = gameStateRef.current;
    
    for (const obstacle of obstacles) {
      if (checkCollision(player, obstacle)) {
        if (gameStateRef.current.score > gameStateRef.current.highScore) {
          setHighScore(gameStateRef.current.score);
          gameStateRef.current.highScore = gameStateRef.current.score;
        }
        onGameOver({ ...gameStateRef.current });
        return true;
      }
    }
    return false;
  }, [onGameOver]);

  const drawGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const { player, obstacles, countdown, status } = gameStateRef.current;
    
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    
    ctx.strokeStyle = '#00ff8833';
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
    
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, GAME_WIDTH - 4, GAME_HEIGHT - 4);
    
    obstacles.forEach((obstacle) => {
      const gradient = ctx.createRadialGradient(
        obstacle.position.x + obstacle.size / 2,
        obstacle.position.y + obstacle.size / 2,
        0,
        obstacle.position.x + obstacle.size / 2,
        obstacle.position.y + obstacle.size / 2,
        obstacle.size / 2
      );
      gradient.addColorStop(0, '#ff6b6b');
      gradient.addColorStop(1, '#ff3333');
      
      ctx.fillStyle = gradient;
      ctx.shadowColor = '#ff3333';
      ctx.shadowBlur = 10;
      ctx.fillRect(obstacle.position.x, obstacle.position.y, obstacle.size, obstacle.size);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 2;
      ctx.strokeRect(obstacle.position.x, obstacle.position.y, obstacle.size, obstacle.size);
    });
    
    const playerGradient = ctx.createRadialGradient(
      player.position.x + player.size / 2,
      player.position.y + player.size / 2,
      0,
      player.position.x + player.size / 2,
      player.position.y + player.size / 2,
      player.size / 2
    );
    playerGradient.addColorStop(0, '#4ecdc4');
    playerGradient.addColorStop(1, '#45b7aa');
    
    ctx.fillStyle = playerGradient;
    ctx.shadowColor = '#4ecdc4';
    ctx.shadowBlur = 15;
    ctx.fillRect(player.position.x, player.position.y, player.size, player.size);
    ctx.shadowBlur = 0;
    
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(player.position.x, player.position.y, player.size, player.size);
    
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
  }, [isPaused]);

  const gameLoop = useCallback((timestamp: number) => {
    if (gameStateRef.current.status === 'gameover') return;
    
    const deltaTime = timestamp - lastTimeRef.current;
    lastTimeRef.current = timestamp;
    
    const { status } = gameStateRef.current;
    
    if (status === 'countdown') {
      countdownTimerRef.current += deltaTime;
      if (countdownTimerRef.current >= 1000) {
        countdownTimerRef.current = 0;
        gameStateRef.current.countdown -= 1;
        
        if (gameStateRef.current.countdown <= 0) {
          gameStateRef.current.status = 'playing';
          gameTimeRef.current = 0;
          obstacleSpawnTimerRef.current = 0;
        }
      }
    }
    
    if (status === 'playing' && !isPaused) {
      gameTimeRef.current += deltaTime;
      obstacleSpawnTimerRef.current += deltaTime;
      
      if (gameTimeRef.current >= 1000) {
        gameTimeRef.current = 0;
        gameStateRef.current.survivalTime += 1;
        gameStateRef.current.score = calculateScore(gameStateRef.current.survivalTime);
        gameStateRef.current.difficulty = getDifficultyByTime(gameStateRef.current.survivalTime).level;
      }
      
      const difficulty = getDifficultyByTime(gameStateRef.current.survivalTime);
      if (obstacleSpawnTimerRef.current >= difficulty.spawnInterval) {
        obstacleSpawnTimerRef.current = 0;
        spawnObstacle();
      }
      
      updatePlayer();
      updateObstacles();
      
      if (checkGameOver()) {
        return;
      }
    }
    
    drawGame();
    animationFrameRef.current = requestAnimationFrame(gameLoop);
  }, [isPaused, spawnObstacle, updatePlayer, updateObstacles, checkGameOver, drawGame]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (gameStateRef.current.status === 'playing') {
          onPause();
        }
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
  }, [onPause]);

  useEffect(() => {
    gameStateRef.current = {
      ...initialState,
      player: getInitialPlayer(),
      obstacles: [],
      countdown: COUNTDOWN_SECONDS,
      status: 'countdown',
    };
    
    countdownTimerRef.current = 0;
    obstacleSpawnTimerRef.current = 0;
    gameTimeRef.current = 0;
    lastTimeRef.current = performance.now();
    keysPressed.current.clear();
    
    animationFrameRef.current = requestAnimationFrame(gameLoop);
    
    return () => {
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [initialState, gameLoop]);

  const { score, survivalTime, difficulty, highScore } = gameStateRef.current;

  return (
    <div className="game-page">
      <div className="game-page__header">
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
      
      <div className="game-page__canvas-container">
        <canvas
          ref={canvasRef}
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          className="game-page__canvas"
        />
      </div>
      
      <div className="game-page__footer">
        <span className="game-page__hint">WASD 或 方向键 移动 | ESC 暂停</span>
      </div>
    </div>
  );
};

export default GamePage;
