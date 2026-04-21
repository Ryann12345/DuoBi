import React, { useState, useEffect } from 'react';
import { WaveState } from '../types/game';
import '../styles/WaveIndicator.css';

interface WaveIndicatorProps {
  waveState: WaveState;
  showTransition?: boolean;
  transitionDuration?: number;
}

const WaveIndicator: React.FC<WaveIndicatorProps> = ({
  waveState,
  showTransition = false,
  transitionDuration = 1500,
}) => {
  const [showWaveStart, setShowWaveStart] = useState(false);
  const [previousWave, setPreviousWave] = useState(0);

  useEffect(() => {
    if (showTransition && waveState.currentWave !== previousWave && previousWave > 0) {
      setShowWaveStart(true);
      const timer = setTimeout(() => {
        setShowWaveStart(false);
      }, transitionDuration);
      return () => clearTimeout(timer);
    }
    setPreviousWave(waveState.currentWave);
  }, [waveState.currentWave, previousWave, showTransition, transitionDuration]);

  const progressPercent = Math.min(100, (waveState.waveProgress / waveState.waveDuration) * 100);

  return (
    <div className="wave-indicator">
      <div className={`wave-indicator__header ${waveState.isEliteWave ? 'wave-indicator__header--elite' : ''}`}>
        <span className="wave-indicator__wave-number">
          {waveState.isEliteWave && '⭐ '}
          第 {waveState.currentWave} 波
        </span>
        {waveState.isEliteWave && (
          <span className="wave-indicator__elite-badge">精英波</span>
        )}
      </div>
      
      <div className="wave-indicator__progress-container">
        <div
          className={`wave-indicator__progress-bar ${waveState.isEliteWave ? 'wave-indicator__progress-bar--elite' : ''}`}
          style={{ width: `${progressPercent}%` }}
        />
        <span className="wave-indicator__progress-text">
          {Math.floor(waveState.waveProgress)}s / {waveState.waveDuration}s
        </span>
      </div>
      
      {showWaveStart && (
        <div className="wave-indicator__wave-start-popup">
          <div className={`wave-indicator__popup-content ${waveState.isEliteWave ? 'wave-indicator__popup-content--elite' : ''}`}>
            <span className="wave-indicator__popup-number">
              第 {waveState.currentWave} 波
            </span>
            {waveState.isEliteWave && (
              <span className="wave-indicator__popup-elite">⚠️ 精英波次！</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default WaveIndicator;
