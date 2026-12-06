// Extras for running Tetris inside the portfolio's pop-up:
// arrow keys alongside A/D/S/Q/E, and Esc to close the pop-up.
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { parent.postMessage('tetris:close', '*'); return; }
  const moves = {
    ArrowLeft: () => playerMove(-1),
    ArrowRight: () => playerMove(1),
    ArrowDown: () => playerDrop(),
    ArrowUp: () => playerRotate(1),
  };
  if (moves[e.key]) { e.preventDefault(); moves[e.key](); }
});
