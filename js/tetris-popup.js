// Tetris pop-up: the Play button in "Earlier work" opens the game in a modal.
(() => {
  const egg = document.getElementById('egg');
  const frame = document.getElementById('egg-frame');
  const play = document.getElementById('tetris-play');

  function open() {
    if (egg.classList.contains('open')) return;
    frame.src = 'tetris/index.html';
    egg.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    if (!egg.classList.contains('open')) return;
    egg.classList.remove('open');
    frame.src = 'about:blank'; // stops the game and its music
    document.body.style.overflow = '';
    play.focus();
  }

  play.addEventListener('click', open);
  frame.addEventListener('load', () => { if (egg.classList.contains('open')) frame.contentWindow.focus(); });
  document.getElementById('egg-close').addEventListener('click', close);
  egg.addEventListener('click', (e) => { if (e.target === egg) close(); });
  addEventListener('message', (e) => { if (e.source === frame.contentWindow && e.data === 'tetris:close') close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();
