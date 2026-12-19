/* =====================================================================
   game.js — the "brain" of the game.

   It keeps the game state (time, data stolen, code digits, score),
   runs the timer, reacts to clicks and answers, and decides when the
   player wins or loses. Drawing is done by ui.js, sounds by sound.js
   and the puzzle questions live in puzzles.js.

   Add ?debug to the address (e.g. index.html?debug) to see the
   frames-per-second panel and a console log of every state change.
   ===================================================================== */

const DEBUG = new URLSearchParams(window.location.search).has('debug');

const GAME_SECONDS = 300;   // 5 minutes
const TIME_PENALTY = 15;    // seconds lost for a wrong answer
const DATA_PENALTY = 20;    // % data stolen for a wrong answer

// Everything the game needs to remember, in one object.
const game = {
  started: false,          // true after START is clicked
  over: false,             // true after winning or losing
  easyMode: false,         // easy mode = no timer and no time penalty

  endTime: 0,              // the clock time (in ms) when the timer reaches 0:00
  timeLeft: GAME_SECONDS,  // seconds left, shown on the screens
  dataStolen: 0,           // 0 to 100 %
  wrongAnswers: 0,
  hintsUsed: 0,

  code: makeRandomCode(),  // the 5-digit door code, e.g. [3, 7, 1, 9, 4]
  solved: [false, false, false, false, false],     // which puzzles are fixed
  hintSeen: [false, false, false, false, false],   // which hints were used
  typedCode: '',           // digits typed on the keypad so far
  message: '🔒 Hacker is watching...'              // bottom line of the wall screen
};


/* =========================== Small helpers =========================== */

// 5 random digits from 0 to 9, so every game has a different code.
function makeRandomCode() {
  const digits = [];
  for (let i = 0; i < 5; i++) {
    digits.push(Math.floor(Math.random() * 10));
  }
  return digits;
}

// 125 seconds -> "02:05"
function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return String(minutes).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
}

// The code collected so far, e.g. "3 _ 1 _ _" (puzzle 1 gives digit 1, and so on).
function codeText() {
  const parts = [];
  for (let i = 0; i < 5; i++) {
    parts.push(game.solved[i] ? game.code[i] : '_');
  }
  return parts.join(' ');
}

// score = 100 − (20 × wrong answers) − (5 × hints used), never below 0.
function getScore() {
  return Math.max(0, 100 - 20 * game.wrongAnswers - 5 * game.hintsUsed);
}

// In debug mode, writes the whole state to the browser console (F12).
function logState(event) {
  if (!DEBUG) return;
  console.log('[Zero-Day Escape] ' + event +
    ' | time: ' + (game.easyMode ? 'easy mode' : formatTime(game.timeLeft)) +
    ' | data: ' + game.dataStolen + '%' +
    ' | code: ' + codeText() +
    ' | wrong: ' + game.wrongAnswers +
    ' | hints: ' + game.hintsUsed +
    ' | score: ' + getScore());
}

// Turns walking on or off (looking around always works).
function setMovement(enabled) {
  document.getElementById('player').setAttribute('wasd-controls', 'enabled', enabled);
}

// Redraws the wall screen and the HUD with the current state.
function updateDisplays() {
  const timeText = game.easyMode ? 'EASY' : formatTime(game.timeLeft);
  drawWallScreen(timeText, game.dataStolen, codeText(), game.message);
  updateHud(timeText, game.dataStolen, codeText());
}


/* ========================== Welcome screen ========================== */

function toggleEasyMode() {
  game.easyMode = !game.easyMode;
  updateDisplays();
  showWelcomeScreen();   // redraw so the button shows ON / OFF
  logState('Easy mode ' + (game.easyMode ? 'ON' : 'OFF'));
}

// Used by the Mute button on the welcome screen AND the sound button in the HUD.
function toggleMute() {
  setMuted(!isMuted());
  document.getElementById('hudMute').textContent = isMuted() ? '🔇 Sound: OFF' : '🔊 Sound: ON';
  if (!game.started) showWelcomeScreen();
}

function startGame() {
  if (game.started) return;
  game.started = true;
  game.endTime = Date.now() + GAME_SECONDS * 1000;

  hidePopup();
  setMovement(true);
  document.getElementById('hud').style.display = 'block';
  updateDisplays();

  // Sound may only start after a click, and START is that click.
  startMusic();
  playSound('voice');

  // Check the timer 5 times a second (it only changes once a second).
  setInterval(updateTimer, 200);
  // A creepy hacker message every 25 seconds.
  setInterval(showHackerMessage, 25000);

  logState('Game started');
}


/* =============================== Timer ===============================
   Instead of counting down "1 second at a time" (which slowly drifts),
   we remember the clock time when the game ends (endTime) and work out
   how many seconds are left. A wrong answer moves endTime 15 s earlier.
   ===================================================================== */
function updateTimer() {
  if (!game.started || game.over || game.easyMode) return;

  const secondsLeft = Math.max(0, Math.ceil((game.endTime - Date.now()) / 1000));
  if (secondsLeft !== game.timeLeft) {
    game.timeLeft = secondsLeft;
    updateDisplays();
    logState('Timer');
  }
  if (secondsLeft === 0) {
    loseGame('Time ran out!');
  }
}

const HACKER_MESSAGES = [
  '😈 I can see your password...',
  '😈 Downloading your photos...',
  '😈 Tick tock... tick tock...',
  '😈 Nice webcam you have there...',
  '😈 Your files are mine now!'
];

function showHackerMessage() {
  if (game.over) return;
  const text = HACKER_MESSAGES[Math.floor(Math.random() * HACKER_MESSAGES.length)];
  game.message = text;
  updateDisplays();
  showHudMessage(text, 5);
  // After 6 seconds, go back to the normal message.
  setTimeout(() => {
    game.message = '🔒 Hacker is watching...';
    if (!game.over) updateDisplays();
  }, 6000);
}


/* ============================== Puzzles ============================== */

// Runs when a glowing object is clicked.
function openPuzzle(index) {
  if (!game.started || game.over || popupIsOpen) return;

  if (game.solved[index]) {
    // A solved puzzle can't be played again.
    showHudMessage('✓ Already fixed! Its code digit is ' + game.code[index] + '.');
    return;
  }

  setMovement(false);   // no walking while a pop-up is open
  playSound('popup');
  PUZZLES[index].draw(index);
  logState('Opened puzzle ' + (index + 1));
}

// The ✕ button, and "Continue" after a correct answer.
function closePuzzle() {
  hidePopup();
  if (!game.over) setMovement(true);
}

// The Hint button. Each puzzle's hint costs points only the first time.
function useHint(index) {
  if (!game.hintSeen[index]) {
    game.hintSeen[index] = true;
    game.hintsUsed++;
    logState('Hint used on puzzle ' + (index + 1));
  }
  PUZZLES[index].draw(index);   // redraw, now showing the hint
}

function answerCorrect(index, explanation) {
  if (game.over || game.solved[index]) return;
  const puzzle = PUZZLES[index];
  game.solved[index] = true;

  // The objects stop glowing, and any special change happens (e.g. sticky note removed).
  for (const id of puzzle.objectIds) {
    const el = document.getElementById(id);
    if (el.hasAttribute('glow')) el.setAttribute('glow', 'enabled', false);
  }
  if (puzzle.onSolved) puzzle.onSolved();

  updateDisplays();
  logState('Puzzle ' + (index + 1) + ' CORRECT');

  const lines = [{ text: '🔓 Code digit unlocked: ' + game.code[index], color: '#ffcc00' }];
  if (game.solved.every(s => s)) {
    lines.push({ text: 'All 5 digits found! Use the keypad by the door.', color: '#7cfc9a' });
  }

  function showFeedback() {
    if (game.over) return;
    playSound('correct');
    showFeedbackScreen(true, explanation, lines, 'Continue', closePuzzle);
  }

  // The 2FA puzzle plays its "login blocked" animation first.
  if (puzzle.animation) {
    puzzle.animation(showFeedback);
  } else {
    showFeedback();
  }
}

function answerWrong(index, explanation) {
  if (game.over) return;

  game.wrongAnswers++;
  game.dataStolen = Math.min(100, game.dataStolen + DATA_PENALTY);
  if (!game.easyMode) {
    game.endTime -= TIME_PENALTY * 1000;   // the timer jumps 15 s closer to 0:00
  }
  playSound('wrong');
  updateTimer();      // show the new time straight away
  updateDisplays();
  logState('Puzzle ' + (index + 1) + ' WRONG');

  // Game over if the hacker has 100% of the data (or the timer reached 0).
  if (game.dataStolen >= 100) {
    loseGame('The hacker stole 100% of your data.');
    return;
  }
  if (game.over) return;

  const penalty = game.easyMode ? '+20% data stolen' : '−15 seconds   +20% data stolen';
  showFeedbackScreen(false, explanation, [{ text: penalty, color: '#ff8a80' }],
    '⟳ Try again', () => PUZZLES[index].draw(index));
}


/* =============================== Keypad ===============================
   Clicking the keypad (or the door) opens a big keypad on the pop-up.
   The player types the 5 digits they found and presses OK.
   ===================================================================== */
function openKeypad() {
  if (!game.started || game.over || popupIsOpen) return;
  game.typedCode = '';
  setMovement(false);
  playSound('popup');
  drawKeypadPopup('');
}

// The typed digits with "_" for the missing ones, e.g. "3 7 _ _ _".
function typedCodeText() {
  const parts = [];
  for (let i = 0; i < 5; i++) {
    parts.push(i < game.typedCode.length ? game.typedCode[i] : '_');
  }
  return parts.join(' ');
}

function drawKeypadPopup(message) {
  clearPopup('#00e5ff');
  const ctx = popupCtx;
  const mid = POPUP_WIDTH / 2;

  drawText(ctx, '🔢 Door keypad', mid, 100, 64, '#00e5ff', 'center');
  addCloseButton(closePuzzle);

  drawBox(ctx, mid - 300, 135, 600, 120, 16, '#000000', '#555555', 4);   // display
  drawText(ctx, typedCodeText(), mid, 222, 80, '#ff5252', 'center');
  drawText(ctx, 'Digits found: ' + codeText(), mid, 310, 40, '#7cfc9a', 'center');

  // 12 big keys: 1-9, C (clear), 0, OK
  for (let i = 0; i < KEYPAD_KEYS.length; i++) {
    const key = KEYPAD_KEYS[i];
    const x = mid - 360 + (i % 3) * 250;
    const y = 340 + Math.floor(i / 3) * 120;
    const color = key === 'OK' ? '#00c853' : (key === 'C' ? '#e53935' : '#4a4f5a');
    addButton(x, y, 220, 105, key, color, () => pressKey(key), 56);
  }

  if (message) drawText(ctx, message, mid, 890, 44, '#ffcc00', 'center');
  showPopup();
}

function pressKey(key) {
  playSound('beep');
  let message = '';

  if (key === 'C') {
    game.typedCode = '';
  } else if (key === 'OK') {
    if (game.typedCode.length < 5) {
      message = 'Type all 5 digits, then press OK.';
    } else if (game.typedCode === game.code.join('')) {
      winGame();
      return;
    } else {
      message = '✗ ACCESS DENIED: wrong code';
      game.typedCode = '';
      logState('Wrong door code');
    }
  } else if (game.typedCode.length < 5) {
    game.typedCode += key;   // add the digit to the end
  }

  drawKeypad(typedCodeText());   // the keypad in the room shows the same digits
  drawKeypadPopup(message);
}


/* ============================ Win and lose ============================ */

function winGame() {
  updateTimer();        // freeze the final time
  game.over = true;
  logState('WIN');

  hidePopup();
  setMovement(false);
  stopMusic();
  playSound('door');
  drawKeypad('OPEN');

  // The door swings open about 75° around its hinge (the doorPivot entity).
  // +75 turns it outwards, away from the room, so the bright exit is in full view.
  document.getElementById('doorPivot').setAttribute('animation',
    'property: rotation; to: 0 75 0; dur: 2500; easing: easeInOutQuad');
  document.getElementById('exitLight').setAttribute('visible', true);

  // The red alarm light stops pulsing and turns green.
  const light = document.getElementById('alarmLight');
  light.removeAttribute('animation');
  light.setAttribute('light', { color: '#33ff77', intensity: 7 });

  game.message = '✓ System secured!';
  updateDisplays();

  // Let the player watch the door open, then show the win screen.
  setTimeout(showWinScreen, 3000);
}

function loseGame(reason) {
  if (game.over) return;
  game.over = true;
  logState('LOSE: ' + reason);

  setMovement(false);
  stopMusic();
  playSound('wrong');
  game.message = '💀 All your data is mine!';
  updateDisplays();
  showLoseScreen(reason);
}

// "Play again" and "Restart": reloading the page starts everything fresh.
function restartGame() {
  window.location.reload();
}


/* =========================== Starting up =========================== */

function setupClicks() {
  // Each puzzle object opens its puzzle when clicked.
  for (let i = 0; i < PUZZLES.length; i++) {
    for (const id of PUZZLES[i].objectIds) {
      document.getElementById(id).addEventListener('click', () => openPuzzle(i));
    }
  }
  // The keypad and the door both open the keypad pop-up.
  document.getElementById('keypad').addEventListener('click', openKeypad);
  document.getElementById('door').addEventListener('click', openKeypad);
  // The sound button in the HUD.
  document.getElementById('hudMute').addEventListener('click', toggleMute);

  // A-Frame normally works out what is under the mouse when the mouse MOVES.
  // If someone clicks without moving the mouse first (or taps a touchscreen),
  // the click could miss. So on every mouse press we ask A-Frame to check
  // what is under the mouse right now. "true" = run this before A-Frame's own code.
  // (We listen on the 3D canvas only: A-Frame also sends its own "mousedown"
  // events around the page, and those have no mouse position.)
  scene.canvas.addEventListener('mousedown', (event) => {
    scene.components.cursor.onMouseMove(event);
    scene.components.raycaster.checkIntersections();
  }, true);
}

function init() {
  if (DEBUG) {
    document.querySelector('a-scene').setAttribute('stats', '');
    console.log('[Zero-Day Escape] Debug mode. The door code is ' + game.code.join(''));
  }
  setupClicks();
  updateDisplays();
  showWelcomeScreen();
  logState('Ready');
}

// Wait until A-Frame has built the scene before starting.
const scene = document.querySelector('a-scene');
if (scene.hasLoaded) {
  init();
} else {
  scene.addEventListener('loaded', init);
}
