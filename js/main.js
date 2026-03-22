import { Game } from './Game.js';

document.addEventListener('DOMContentLoaded', () => {
  const scoreEl = document.getElementById('score');
  const startScreen = document.getElementById('start-screen');
  const gameOverScreen = document.getElementById('game-over');
  const finalScoreEl = document.getElementById('final-score');
  const startBtn = document.getElementById('startBtn');
  const restartBtn = document.getElementById('restartBtn');

  let canStart = true;
  let canRestart = false;

  const uiCallbacks = {
    updateScore: (score) => {
      scoreEl.textContent = score;
    },
    showGameOver: (score) => {
      finalScoreEl.textContent = `SCORE: ${score}`;
      gameOverScreen.style.display = 'flex';
      
      // Prevent instant restart from the death animation frame
      setTimeout(() => {
        canRestart = true;
      }, 500); 
    }
  };

  const game = new Game(uiCallbacks);

  function startGame() {
    canStart = false;
    canRestart = false;
    
    startScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    game.start();
  }

  startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (canStart) startGame();
  });

  restartBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (canRestart) startGame();
  });

  // Global keydown listener attached to document
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.key === ' ') {
      if (canStart) {
        e.preventDefault();
        startGame();
      } else if (canRestart) {
        e.preventDefault();
        startGame();
      }
    }
  });
});