import React, { useState, useCallback } from 'react';
import { GameState, GameStatus } from './types/game';
import { getInitialPlayer, getHighScore } from './utils/gameUtils';
import { COUNTDOWN_SECONDS } from './constants/game';
import StartPage from './components/StartPage';
import GamePage from './components/GamePage';
import GameOverModal from './components/GameOverModal';
import './App.css';

const App: React.FC = () => {
  const [gameStatus, setGameStatus] = useState<GameStatus>('start');
  const [isPaused, setIsPaused] = useState(false);
  const [highScore, setHighScore] = useState<number>(getHighScore());
  const [finalGameState, setFinalGameState] = useState<GameState | null>(null);
  const [gameKey, setGameKey] = useState(0);

  const getInitialGameState = useCallback((): GameState => {
    return {
      status: 'start',
      countdown: COUNTDOWN_SECONDS,
      score: 0,
      survivalTime: 0,
      difficulty: 1,
      highScore: highScore,
      player: getInitialPlayer(),
      obstacles: [],
    };
  }, [highScore]);

  const handleStart = useCallback(() => {
    setHighScore(getHighScore());
    setGameKey((prev) => prev + 1);
    setGameStatus('countdown');
    setIsPaused(false);
    setFinalGameState(null);
  }, []);

  const handleGameOver = useCallback((finalState: GameState) => {
    setFinalGameState(finalState);
    setHighScore(finalState.highScore);
    setGameStatus('gameover');
  }, []);

  const handlePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const handleRestart = useCallback(() => {
    handleStart();
  }, [handleStart]);

  const handleBackToStart = useCallback(() => {
    setGameStatus('start');
    setIsPaused(false);
    setFinalGameState(null);
  }, []);

  return (
    <div className="app">
      {gameStatus === 'start' && (
        <StartPage highScore={highScore} onStart={handleStart} />
      )}

      {(gameStatus === 'countdown' || gameStatus === 'playing' || gameStatus === 'paused') && (
        <GamePage
          key={gameKey}
          initialState={getInitialGameState()}
          onGameOver={handleGameOver}
          onPause={handlePause}
          isPaused={isPaused}
        />
      )}

      {gameStatus === 'gameover' && finalGameState && (
        <GameOverModal
          gameState={finalGameState}
          onRestart={handleRestart}
          onBackToStart={handleBackToStart}
        />
      )}
    </div>
  );
};

export default App;
