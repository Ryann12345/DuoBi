import React from 'react';
import { GameState } from '../types/game';
import { getDifficultyByTime } from '../utils/gameUtils';
import '../styles/GameOverModal.css';

interface GameOverModalProps {
  gameState: GameState;
  onRestart: () => void;
  onBackToStart: () => void;
}

const GameOverModal: React.FC<GameOverModalProps> = ({
  gameState,
  onRestart,
  onBackToStart,
}) => {
  const { score, survivalTime, highScore, waveState, appliedUpgrades } = gameState;
  const difficultyConfig = getDifficultyByTime(survivalTime);
  const isNewHighScore = score === highScore && score > 0;

  return (
    <div className="game-over-modal__overlay">
      <div className="game-over-modal__container">
        <h2 className="game-over-modal__title">游戏结束</h2>
        
        {isNewHighScore && (
          <div className="game-over-modal__new-record">
            <span className="game-over-modal__new-record-text">🎉 新纪录！</span>
          </div>
        )}
        
        <div className="game-over-modal__stats">
          <div className="game-over-modal__stat">
            <span className="game-over-modal__stat-label">本次得分</span>
            <span className="game-over-modal__stat-value game-over-modal__stat-value--score">
              {score}
            </span>
          </div>
          
          <div className="game-over-modal__stat">
            <span className="game-over-modal__stat-label">存活时间</span>
            <span className="game-over-modal__stat-value game-over-modal__stat-value--time">
              {survivalTime}s
            </span>
          </div>
          
          <div className="game-over-modal__stat">
            <span className="game-over-modal__stat-label">到达波次</span>
            <span className={`game-over-modal__stat-value ${waveState.isEliteWave ? 'game-over-modal__stat-value--elite' : ''}`}>
              第 {waveState.currentWave} 波
              {waveState.isEliteWave && ' (精英)'}
            </span>
          </div>
          
          <div className="game-over-modal__stat">
            <span className="game-over-modal__stat-label">最高难度</span>
            <span className="game-over-modal__stat-value game-over-modal__stat-value--difficulty">
              Lv.{difficultyConfig.level} - {difficultyConfig.description}
            </span>
          </div>
          
          {appliedUpgrades.length > 0 && (
            <div className="game-over-modal__stat game-over-modal__stat--upgrades">
              <span className="game-over-modal__stat-label">获得强化</span>
              <div className="game-over-modal__upgrades-list">
                {appliedUpgrades.map((applied, index) => (
                  <span 
                    key={index} 
                    className="game-over-modal__upgrade-badge"
                    title={applied.upgrade.description}
                  >
                    {applied.upgrade.icon} {applied.upgrade.name}
                    {applied.level > 1 && ` x${applied.level}`}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          <div className="game-over-modal__stat game-over-modal__stat--highlight">
            <span className="game-over-modal__stat-label">历史最高分</span>
            <span className="game-over-modal__stat-value game-over-modal__stat-value--high-score">
              {highScore}
            </span>
          </div>
        </div>
        
        <div className="game-over-modal__buttons">
          <button
            className="game-over-modal__btn game-over-modal__btn--primary"
            onClick={onRestart}
          >
            再来一局
          </button>
          <button
            className="game-over-modal__btn game-over-modal__btn--secondary"
            onClick={onBackToStart}
          >
            返回首页
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameOverModal;
