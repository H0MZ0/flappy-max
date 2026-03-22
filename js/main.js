import { Game } from './Game.js';

document.addEventListener('DOMContentLoaded', () => {
  const scoreEl = document.getElementById('score');
  const startScreen = document.getElementById('start-screen');
  const gameOverScreen = document.getElementById('game-over');
  const finalScoreEl = document.getElementById('final-score');
  const startBtn = document.getElementById('startBtn');
  const restartBtn = document.getElementById('restartBtn');

  const uiCallbacks = {
    updateScore: (score) => {
      scoreEl.textContent = score;
    },
    showGameOver: (score) => {
      finalScoreEl.textContent = `SCORE: ${score}`;
      gameOverScreen.style.display = 'flex';
    }
  };

  const game = new Game(uiCallbacks);

  startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startScreen.style.display = 'none';
    game.start();
  });

  restartBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    gameOverScreen.style.display = 'none';
    game.start();
  });
});