import React from 'react';
import '../styles/StartPage.css';

interface StartPageProps {
  highScore: number;
  onStart: () => void;
}

const StartPage: React.FC<StartPageProps> = ({ highScore, onStart }) => {
  return (
    <div className="start-page">
      <div className="start-page__container">
        <h1 className="start-page__title">躲避障碍</h1>
        <p className="start-page__subtitle">街机经典</p>
        
        <div className="start-page__info">
          <div className="start-page__high-score">
            <span className="start-page__label">最高分</span>
            <span className="start-page__value">{highScore}</span>
          </div>
        </div>
        
        <div className="start-page__controls">
          <h3 className="start-page__controls-title">操作说明</h3>
          <div className="start-page__controls-grid">
            <div className="start-page__control-item">
              <div className="start-page__key-group">
                <span className="start-page__key">W</span>
              </div>
              <div className="start-page__key-group">
                <span className="start-page__key">A</span>
                <span className="start-page__key">S</span>
                <span className="start-page__key">D</span>
              </div>
              <span className="start-page__control-text">或</span>
              <div className="start-page__key-group">
                <span className="start-page__key">↑</span>
              </div>
              <div className="start-page__key-group">
                <span className="start-page__key">←</span>
                <span className="start-page__key">↓</span>
                <span className="start-page__key">→</span>
              </div>
            </div>
          </div>
          <p className="start-page__controls-desc">控制蓝色方块躲避红色障碍物</p>
          <p className="start-page__controls-desc">按 ESC 暂停游戏</p>
        </div>
        
        <button className="start-page__start-btn" onClick={onStart}>
          开始游戏
        </button>
      </div>
    </div>
  );
};

export default StartPage;
