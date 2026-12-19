/* =====================================================================
   ui.js — everything the player SEES on flat panels:
     - the wall screen, keypad, sticky note, "Update available" bubble
     - the floor texture
     - the pop-up panel (welcome, puzzles, feedback, win, lose screens)
     - the HUD, a slim bar along the top edge of the browser window

   How the panels work:
   1. We make an invisible HTML <canvas> (a blank picture).
   2. We draw shapes and text on it with JavaScript (like MS Paint, but in code).
   3. We use that canvas as the texture ("skin") of an <a-plane> in the scene.
   ===================================================================== */


/* ========================= Drawing helpers ========================= */

// Makes a new blank canvas of the given size in pixels.
// Every canvas needs its own id: A-Frame remembers textures by id,
// so two canvases without an id would end up showing the same picture.
function makeCanvas(id, width, height) {
  const canvas = document.createElement('canvas');
  canvas.id = id;
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

// Draws a rectangle with rounded corners, filled and/or with an outline.
function drawBox(ctx, x, y, width, height, radius, fillColor, lineColor, lineWidth) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  if (lineColor) {
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = lineWidth || 4;
    ctx.stroke();
  }
}

// Writes one line of text. align can be 'left', 'center' or 'right'.
function drawText(ctx, text, x, y, size, color, align, weight) {
  ctx.font = (weight || 'bold') + ' ' + size + 'px Arial, sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.fillText(text, x, y);
}

// Writes a long text over several lines, so it fits inside maxWidth.
// Returns the y position just below the last line, so we know where
// to draw the next thing.
function drawWrappedText(ctx, text, x, y, maxWidth, size, color, align, weight) {
  ctx.font = (weight || 'normal') + ' ' + size + 'px Arial, sans-serif';
  const words = text.split(' ');
  const lineHeight = size * 1.3;
  let line = '';

  for (let i = 0; i < words.length; i++) {
    const testLine = line === '' ? words[i] : line + ' ' + words[i];
    // If adding this word makes the line too long, draw the line and start a new one.
    if (ctx.measureText(testLine).width > maxWidth && line !== '') {
      drawText(ctx, line, x, y, size, color, align, weight || 'normal');
      line = words[i];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  drawText(ctx, line, x, y, size, color, align, weight || 'normal');
  return y + lineHeight;
}

// Puts a finished canvas onto a plane in the scene, as its picture.
// shader "flat" means the picture ignores the room's lights, so it
// stays bright and easy to read, like a real glowing screen.
function showCanvasOnPlane(planeId, canvas, extraMaterial) {
  const plane = document.getElementById(planeId);
  const material = Object.assign({ shader: 'flat', src: canvas, transparent: true }, extraMaterial || {});
  plane.setAttribute('material', material);

  // The scene uses a "filmic" colour filter (toneMapping) that makes the room
  // look realistic, but it also makes screens look faded. Screens should show
  // their exact colours, so we switch the filter off for flat panels.
  if (material.shader === 'flat') {
    plane.addEventListener('loaded', () => {
      const mesh = plane.getObject3D('mesh');
      mesh.material.toneMapped = false;
      mesh.material.needsUpdate = true;
    });
  }
}

// When we redraw a canvas that is already on a plane, the 3D engine
// needs to be told to upload the new picture. This does that.
function refreshPlane(planeId) {
  const mesh = document.getElementById(planeId).getObject3D('mesh');
  if (mesh && mesh.material.map) {
    mesh.material.map.needsUpdate = true;
  }
}


/* =========================== Wall screen =========================== */

// Draws the big screen on the back wall.
//   timeText:    e.g. "05:00" (or "EASY" in easy mode)
//   dataPercent: 0 to 100 (how much data the hacker has stolen)
//   codeText:    e.g. "3 _ _ _ _"
//   message:     the line at the bottom (hacker messages)
const wallScreenCanvas = makeCanvas('wallScreenCanvas', 1024, 460);

function drawWallScreen(timeText, dataPercent, codeText, message) {
  const ctx = wallScreenCanvas.getContext('2d');
  const w = wallScreenCanvas.width;
  const h = wallScreenCanvas.height;
  ctx.clearRect(0, 0, w, h);

  // Dark screen with a red border
  drawBox(ctx, 6, 6, w - 12, h - 12, 24, '#0b0f1a', '#ff3b3b', 8);

  // Left side: TIME LEFT and the big countdown
  drawText(ctx, 'TIME LEFT', 50, 85, 44, '#ff6b6b');
  drawText(ctx, timeText, 50, 225, 150, '#ffffff');

  // Right side: DATA STOLEN bar
  drawText(ctx, 'DATA STOLEN', 570, 85, 44, '#ff6b6b');
  drawBox(ctx, 570, 115, 400, 64, 12, '#262a36');                    // empty bar
  const barWidth = 400 * dataPercent / 100;
  if (barWidth > 0) drawBox(ctx, 570, 115, barWidth, 64, 12, '#ff3b3b'); // filled part
  drawText(ctx, dataPercent + '%', 770, 163, 42, '#ffffff', 'center');

  // Right side: the door code collected so far
  drawText(ctx, 'CODE: ' + codeText, 570, 270, 54, '#7cfc9a');

  // Bottom line: message
  drawText(ctx, message, 50, 400, 42, '#ffb3b3', 'left', 'normal');

  // Tell A-Frame the picture changed (only needed after the first time).
  refreshPlane('wallScreen');
}


/* ============================== Keypad ============================= */

// Draws the 5-digit keypad next to the door (the one in the room).
//   displayText: what the small display shows, e.g. "_ _ _ _ _" or "OPEN"
// When the player clicks it, a big version opens as a pop-up (see game.js).
const keypadCanvas = makeCanvas('keypadCanvas', 300, 420);
const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];

function drawKeypad(displayText) {
  const ctx = keypadCanvas.getContext('2d');
  ctx.clearRect(0, 0, 300, 420);

  drawBox(ctx, 4, 4, 292, 412, 18, '#1c1f26', '#00e5ff', 6);   // case with a cyan "click me" edge
  drawBox(ctx, 24, 24, 252, 64, 8, '#000000');                 // little display
  const displayColor = displayText === 'OPEN' ? '#7cfc9a' : '#ff5252';
  drawText(ctx, displayText, 150, 70, 36, displayColor, 'center');

  // 12 keys in 4 rows and 3 columns
  for (let i = 0; i < KEYPAD_KEYS.length; i++) {
    const row = Math.floor(i / 3);   // 0, 0, 0, 1, 1, 1, ...
    const col = i % 3;               // 0, 1, 2, 0, 1, 2, ...
    const x = 28 + col * 84;
    const y = 110 + row * 75;
    drawBox(ctx, x, y, 72, 62, 10, '#4a4f5a', '#6c7280', 2);
    drawText(ctx, KEYPAD_KEYS[i], x + 36, y + 43, 32, '#ffffff', 'center');
  }

  refreshPlane('keypad');
}


/* =================== Sticky note and update bubble ================== */

// The yellow note on the monitor with the weak password (puzzle 2).
function drawStickyNote() {
  const canvas = makeCanvas('stickyNoteCanvas', 128, 128);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffe94d';
  ctx.fillRect(0, 0, 128, 128);
  drawText(ctx, 'pass:', 12, 46, 26, '#333333');
  drawText(ctx, '1234', 12, 96, 40, '#d00000');
  showCanvasOnPlane('stickyNote', canvas);
}

// The speech bubble above the router (puzzle 4).
// After the update is installed, the game redraws it as "Up to date".
const updateBubbleCanvas = makeCanvas('updateBubbleCanvas', 420, 160);

function drawUpdateBubble(text, fillColor, lineColor) {
  const ctx = updateBubbleCanvas.getContext('2d');
  ctx.clearRect(0, 0, 420, 160);
  drawBox(ctx, 4, 4, 412, 152, 22, fillColor, lineColor, 6);
  drawText(ctx, text, 210, 95, 44, '#333333', 'center');
  refreshPlane('updateBubble');
}


/* ============================== Floor ============================== */

// Dark wooden planks. The picture is small and repeats (tiles) across the floor.
// The floor is lit by the room's lights, so it uses the normal "standard" shader.
function drawFloor() {
  const canvas = makeCanvas('floorCanvas', 512, 512);
  const ctx = canvas.getContext('2d');
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = (i % 2 === 0) ? '#5f4129' : '#4e3420';  // two shades of brown
    ctx.fillRect(0, i * 32, 512, 30);                       // one plank
    ctx.fillStyle = '#2e1f13';
    ctx.fillRect(0, i * 32 + 30, 512, 2);                   // dark gap between planks
  }
  showCanvasOnPlane('floor', canvas, { shader: 'standard', transparent: false, repeat: '3 3', roughness: 0.8 });
}


/* ============================ Pop-up panel ============================
   ONE big panel is reused for every screen: welcome, puzzles, feedback,
   keypad, win and lose. Each screen:
     1. calls clearPopup() to start with an empty panel,
     2. draws text and adds buttons with addButton(),
     3. calls showPopup() to put it in front of the player.

   Clicking a button: A-Frame tells us WHERE on the panel the mouse hit
   (the "uv" coordinates, from 0 to 1). We turn that into canvas pixels
   and check which button's rectangle contains that point.
   ===================================================================== */
const POPUP_WIDTH = 1280;    // canvas size in pixels
const POPUP_HEIGHT = 960;
const POPUP_DISTANCE = 1.15; // metres in front of the player

const popupCanvas = makeCanvas('popupCanvas', POPUP_WIDTH, POPUP_HEIGHT);
const popupCtx = popupCanvas.getContext('2d');
let popupButtons = [];       // the buttons on the current screen
let popupIsOpen = false;

// Starts a new, empty screen with a coloured border.
function clearPopup(borderColor, backgroundColor) {
  popupCtx.clearRect(0, 0, POPUP_WIDTH, POPUP_HEIGHT);
  popupButtons = [];
  drawBox(popupCtx, 8, 8, POPUP_WIDTH - 16, POPUP_HEIGHT - 16, 36,
    backgroundColor || 'rgba(8, 12, 24, 0.96)', borderColor || '#00e5ff', 10);
}

// Draws a button and remembers where it is, so it can be clicked.
//   onClick: the function to run when the button is clicked
function addButton(x, y, width, height, label, color, onClick, fontSize, textColor) {
  fontSize = fontSize || 40;
  drawBox(popupCtx, x, y, width, height, 18, color, '#ffffff', 3);
  drawText(popupCtx, label, x + width / 2, y + height / 2 + fontSize * 0.36, fontSize, textColor || '#ffffff', 'center');
  popupButtons.push({ x: x, y: y, width: width, height: height, onClick: onClick });
}

// The ✕ button in the top-right corner of a puzzle.
function addCloseButton(onClick) {
  addButton(POPUP_WIDTH - 120, 28, 90, 90, '✕', '#3a4050', onClick, 52);
}

// Shows the pop-up (or, if it is already open, just updates its picture).
function showPopup() {
  const popup = document.getElementById('popup');
  refreshPlane('popup');
  if (popupIsOpen) return;

  placeInFrontOfPlayer(popup, POPUP_DISTANCE);
  popup.setAttribute('visible', true);
  popupIsOpen = true;

  // While the pop-up is open, the mouse can ONLY click the pop-up,
  // not the glowing objects behind it.
  document.querySelector('a-scene').setAttribute('raycaster', 'objects', '.ui');
}

// Hides the pop-up, and lets the mouse click the glowing objects again.
function hidePopup() {
  document.getElementById('popup').setAttribute('visible', false);
  popupIsOpen = false;
  popupButtons = [];
  document.querySelector('a-scene').setAttribute('raycaster', 'objects', '.clickable');
}

// Puts an entity a short distance in front of where the player is looking,
// turned to face the player, so it appears in the middle of the screen.
// The camera itself never moves.
function placeInFrontOfPlayer(el, distance) {
  const THREE = AFRAME.THREE;
  const player = document.getElementById('player').object3D;

  // "forward" = the direction the player is looking (an arrow 1 m long).
  // The camera looks along its -Z axis, turned by the player's rotation.
  const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(player.quaternion);

  // Start at the player's eyes and go "distance" metres along that arrow.
  const pos = player.position.clone().add(forward.multiplyScalar(distance));
  // Keep the panel inside the room (not in the floor, ceiling or walls).
  pos.x = Math.max(-2.8, Math.min(2.8, pos.x));
  pos.y = Math.max(0.8, Math.min(2.4, pos.y));
  pos.z = Math.max(-3.85, Math.min(2.35, pos.z));

  el.object3D.position.copy(pos);
  el.object3D.lookAt(player.position);   // turn the panel to face the player
}

// Listens for clicks on the pop-up and runs the right button's function.
function setupPopupClicks() {
  const popup = document.getElementById('popup');

  // Draw the pop-up on top of everything, so furniture never hides it.
  popup.addEventListener('loaded', () => {
    popup.getObject3D('mesh').renderOrder = 999;
  });

  popup.addEventListener('click', (event) => {
    if (!popupIsOpen) return;
    const hit = event.detail.intersection;
    if (!hit || !hit.uv) return;

    // uv goes from 0 to 1 across the panel. y is upside-down compared to the canvas.
    const x = hit.uv.x * POPUP_WIDTH;
    const y = (1 - hit.uv.y) * POPUP_HEIGHT;

    for (const button of popupButtons) {
      const inside = x >= button.x && x <= button.x + button.width &&
                     y >= button.y && y <= button.y + button.height;
      if (inside) {
        button.onClick();
        break;   // only one button per click
      }
    }
  });
}


/* =========================== Game screens =========================== */

// WELCOME screen (storyboard 1). The buttons call functions in game.js.
function showWelcomeScreen() {
  clearPopup('#00e5ff');
  const ctx = popupCtx;
  const mid = POPUP_WIDTH / 2;

  drawText(ctx, 'ZERO-DAY ESCAPE', mid, 120, 96, '#00e5ff', 'center');
  drawText(ctx, 'A hacker has locked you in your room!', mid, 205, 44, '#ffffff', 'center', 'normal');
  drawText(ctx, 'Fix your security mistakes before your data is stolen.', mid, 260, 38, '#ffb3b3', 'center', 'normal');

  drawText(ctx, 'HOW TO PLAY', 90, 355, 44, '#ffcc00');
  const steps = [
    '🖱  Drag the mouse to look around',
    '⌨  Use W A S D or the arrow keys to walk',
    '👆  Click glowing objects to use them',
    '⏱  Solve 5 puzzles in 5 minutes to unlock the door',
    '💡  Stuck? Press the Hint button'
  ];
  for (let i = 0; i < steps.length; i++) {
    drawText(ctx, steps[i], 110, 420 + i * 62, 40, '#ffffff', 'left', 'normal');
  }

  // Easy mode and Mute buttons show their current state in words, not only colour.
  const easyLabel = game.easyMode ? '✓ Easy mode: ON' : 'Easy mode: OFF';
  addButton(60, 790, 330, 110, easyLabel, game.easyMode ? '#00897b' : '#3a4050', toggleEasyMode, 38);
  addButton(450, 770, 380, 140, '▶  START', '#00c853', startGame, 60);
  const muteLabel = isMuted() ? '🔇 Sound: OFF' : '🔊 Sound: ON';
  addButton(890, 790, 330, 110, muteLabel, '#3a4050', toggleMute, 38);

  showPopup();
}

// FEEDBACK after an answer (correct or wrong).
//   correct:     true / false
//   explanation: why it is right or wrong
//   extraLines:  more lines under the explanation (e.g. "Code digit unlocked: 3")
//   buttonLabel, onButton: the button at the bottom
function showFeedbackScreen(correct, explanation, extraLines, buttonLabel, onButton) {
  const color = correct ? '#00e676' : '#ff5252';
  clearPopup(color);
  const ctx = popupCtx;
  const mid = POPUP_WIDTH / 2;

  // Icon AND words, so it is clear without seeing colours.
  drawText(ctx, correct ? '✓ Correct!' : '✗ Wrong!', mid, 150, 96, color, 'center');

  let y = drawWrappedText(ctx, explanation, mid, 260, 1080, 44, '#ffffff', 'center');
  y += 20;
  for (const line of extraLines) {
    drawText(ctx, line.text, mid, y, 46, line.color || '#ffcc00', 'center');
    y += 66;
  }

  addButton(mid - 220, 790, 440, 120, buttonLabel, correct ? '#00c853' : '#1a73e8', onButton, 48);
  showPopup();
}

// WIN screen (storyboard 4).
function showWinScreen() {
  clearPopup('#00e676', 'rgba(6, 24, 14, 0.96)');
  const ctx = popupCtx;
  const mid = POPUP_WIDTH / 2;

  drawText(ctx, '🎉 YOU ESCAPED!', mid, 115, 88, '#00e676', 'center');
  const timeText = game.easyMode ? 'Easy mode' : formatTime(game.timeLeft);
  drawText(ctx, 'Puzzles solved: 5 / 5     Time left: ' + timeText + '     Data stolen: ' + game.dataStolen + '%',
    mid, 190, 36, '#ffffff', 'center', 'normal');

  drawBox(ctx, mid - 260, 220, 520, 80, 18, '#ffcc00');
  drawText(ctx, 'Security score: ' + getScore() + ' / 100', mid, 275, 44, '#000000', 'center');

  drawText(ctx, 'WHAT YOU LEARNED', 90, 375, 44, '#ffcc00');
  for (let i = 0; i < PUZZLES.length; i++) {
    drawText(ctx, '✓ ' + PUZZLES[i].lesson, 110, 440 + i * 58, 38, '#e8ffe8', 'left', 'normal');
  }

  addButton(mid - 420, 770, 380, 120, '⟳ Play again', '#00c853', restartGame, 46);
  addButton(mid + 40, 770, 380, 120, '📋 Safety tips', '#1a73e8', () => showSafetyTipsScreen(showWinScreen), 46);
  showPopup();
}

// LOSE screen: "You've been hacked!" with the 5 safety tips.
//   reason: why the game ended, e.g. "Time ran out."
function showLoseScreen(reason) {
  clearPopup('#ff5252', 'rgba(28, 6, 10, 0.96)');
  const ctx = popupCtx;
  const mid = POPUP_WIDTH / 2;

  drawText(ctx, "💀 You've been hacked!", mid, 125, 84, '#ff5252', 'center');
  drawText(ctx, reason, mid, 200, 42, '#ffffff', 'center', 'normal');

  drawText(ctx, 'STAY SAFE ONLINE: 5 SAFETY TIPS', 90, 300, 44, '#ffcc00');
  for (let i = 0; i < PUZZLES.length; i++) {
    drawText(ctx, (i + 1) + '. ' + PUZZLES[i].lesson, 110, 370 + i * 64, 40, '#ffe8e8', 'left', 'normal');
  }

  addButton(mid - 420, 770, 380, 120, '⟳ Restart', '#00c853', restartGame, 48);
  addButton(mid + 40, 770, 380, 120, '📋 More tips', '#1a73e8', () => showSafetyTipsScreen(() => showLoseScreen(reason)), 46);
  showPopup();
}

// SAFETY TIPS screen: a longer tip for each of the 5 lessons.
//   goBack: the function that redraws the screen we came from
function showSafetyTipsScreen(goBack) {
  clearPopup('#1a73e8');
  const ctx = popupCtx;

  drawText(ctx, '📋 Safety tips', POPUP_WIDTH / 2, 95, 64, '#7ab8ff', 'center');
  let y = 170;
  for (let i = 0; i < PUZZLES.length; i++) {
    // The lesson as a yellow title, then the tip (2 lines) underneath.
    drawText(ctx, PUZZLES[i].icon + ' ' + PUZZLES[i].lesson, 60, y, 36, '#ffcc00');
    y = drawWrappedText(ctx, PUZZLES[i].tip, 100, y + 42, 1110, 31, '#ffffff', 'left') + 4;
  }

  addButton(POPUP_WIDTH / 2 - 190, 825, 380, 100, '← Back', '#3a4050', goBack, 44);
  showPopup();
}


/* =============================== HUD =================================
   A slim bar fixed along the top edge of the browser window, so the
   timer and data bar are always visible, wherever the player looks.
   It is normal HTML (see index.html and css/style.css).
   ===================================================================== */
function updateHud(timeText, dataPercent, codeText) {
  document.getElementById('hudTime').textContent = timeText;
  document.getElementById('hudData').textContent = dataPercent + '%';
  document.getElementById('hudBar').style.width = dataPercent + '%';
  document.getElementById('hudCode').textContent = codeText;
}

// Shows a short message under the HUD for a few seconds.
let hudMessageTimer = null;
function showHudMessage(text, seconds) {
  const box = document.getElementById('hudMessage');
  box.textContent = text;
  box.style.display = 'block';
  clearTimeout(hudMessageTimer);
  hudMessageTimer = setTimeout(() => { box.style.display = 'none'; }, (seconds || 4) * 1000);
}


/* ======================== Draw the room panels ======================= */

drawWallScreen('05:00', 0, '_ _ _ _ _', '🔒 Hacker is watching...');
showCanvasOnPlane('wallScreen', wallScreenCanvas);

drawKeypad('_ _ _ _ _');
showCanvasOnPlane('keypad', keypadCanvas);

drawStickyNote();

drawUpdateBubble('⟳ Update available', '#fff3cd', '#e0a800');
showCanvasOnPlane('updateBubble', updateBubbleCanvas);

drawFloor();

// The pop-up: drawn on top of everything (depthTest: false), hidden until needed.
showCanvasOnPlane('popup', popupCanvas, { depthTest: false });
setupPopupClicks();
