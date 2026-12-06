// Easter egg: Tetris in a pop-up.
// Opens on the Konami code (↑↑↓↓←→←→BA), on typing "tetris",
// or on tapping the name in the nav five times quickly (for phones).
(() => {
  const egg = document.getElementById('egg');
  const frame = document.getElementById('egg-frame');
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  const WORD = 'tetris';
  let keys = [], typed = '', lastFocus = null;

  function open() {
    if (egg.classList.contains('open')) return;
    lastFocus = document.activeElement;
    frame.src = 'tetris/index.html';
    egg.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    if (!egg.classList.contains('open')) return;
    egg.classList.remove('open');
    frame.src = 'about:blank'; // stops the game and its music
    document.body.style.overflow = '';
    lastFocus?.focus?.();
  }

  frame.addEventListener('load', () => { if (egg.classList.contains('open')) frame.contentWindow.focus(); });
  document.getElementById('egg-close').addEventListener('click', close);
  egg.addEventListener('click', (e) => { if (e.target === egg) close(); });
  addEventListener('message', (e) => { if (e.source === frame.contentWindow && e.data === 'tetris:close') close(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return close();
    if (egg.classList.contains('open') || e.target.closest?.('input, textarea')) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    keys = [...keys, k].slice(-KONAMI.length);
    typed = (typed + (e.key.length === 1 ? k : ' ')).slice(-WORD.length);
    if (keys.join() === KONAMI.join() || typed === WORD) { keys = []; typed = ''; open(); }
  });

  let taps = [];
  document.querySelector('nav .name')?.addEventListener('click', () => {
    const now = Date.now();
    taps = [...taps.filter((t) => now - t < 1500), now];
    if (taps.length >= 5) { taps = []; open(); }
  });
})();
