/* =====================================================================
   ui.js — draws the pictures that appear on flat panels in the room.

   How it works:
   1. We make an invisible HTML <canvas> (a blank picture).
   2. We draw shapes and text on it with JavaScript (like MS Paint, but in code).
   3. We use that canvas as the texture ("skin") of an <a-plane> in the scene.

   This is how the wall screen, keypad, sticky note, "Update available"
   bubble and the wooden floor get their pictures.
   ===================================================================== */


/* ------------------------- Drawing helpers ------------------------- */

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

// Writes text. align can be 'left', 'center' or 'right'.
function drawText(ctx, text, x, y, size, color, align, weight) {
  ctx.font = (weight || 'bold') + ' ' + size + 'px Arial, sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.fillText(text, x, y);
}

// Puts a finished canvas onto a plane in the scene, as its picture.
// shader "flat" means the picture ignores the room's lights, so it
// stays bright and easy to read, like a real glowing screen.
function showCanvasOnPlane(planeId, canvas, extraMaterial) {
  const plane = document.getElementById(planeId);
  plane.setAttribute('material', Object.assign(
    { shader: 'flat', src: canvas, transparent: true },
    extraMaterial || {}
  ));
}


/* --------------------------- Wall screen --------------------------- */

// Draws the big screen on the back wall.
//   timeText:    e.g. "05:00"
//   dataPercent: 0 to 100 (how much data the hacker has stolen)
//   codeText:    e.g. "3 _ _ _ _"
//   message:     the line at the bottom (later: hacker messages)
// In milestone 2 the game will call this again every second.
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


/* ----------------------------- Keypad ------------------------------ */

// Draws the 5-digit keypad next to the door.
//   displayText: what the small display shows, e.g. "_ _ _ _ _" or "OPEN"
// The keys are laid out like a phone: 1-9, then C (clear), 0, OK.
// In milestone 5 the player will click these keys to type the code.
const keypadCanvas = makeCanvas('keypadCanvas', 300, 420);
const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];

function drawKeypad(displayText) {
  const ctx = keypadCanvas.getContext('2d');
  ctx.clearRect(0, 0, 300, 420);

  drawBox(ctx, 4, 4, 292, 412, 18, '#1c1f26', '#8a8f99', 4);   // metal case
  drawBox(ctx, 24, 24, 252, 64, 8, '#000000');                 // little display
  drawText(ctx, displayText, 150, 70, 36, '#ff5252', 'center');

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


/* --------------------------- Sticky note --------------------------- */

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


/* ----------------------- "Update available" ------------------------ */

// The speech bubble above the router (puzzle 4).
function drawUpdateBubble() {
  const canvas = makeCanvas('updateBubbleCanvas', 420, 160);
  const ctx = canvas.getContext('2d');
  drawBox(ctx, 4, 4, 412, 152, 22, '#fff3cd', '#e0a800', 6);
  drawText(ctx, '⟳ Update available', 210, 95, 44, '#333333', 'center');
  showCanvasOnPlane('updateBubble', canvas);
}


/* ------------------------------ Floor ------------------------------ */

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


/* --------------------------- Refreshing ---------------------------- */

// When we redraw a canvas that is already on a plane, the 3D engine
// needs to be told to upload the new picture. This does that.
function refreshPlane(planeId) {
  const mesh = document.getElementById(planeId).getObject3D('mesh');
  if (mesh && mesh.material.map) {
    mesh.material.map.needsUpdate = true;
  }
}


/* ------------------------ Draw everything -------------------------- */

drawWallScreen('05:00', 0, '_ _ _ _ _', '🔒 Hacker is watching...');
showCanvasOnPlane('wallScreen', wallScreenCanvas);

drawKeypad('_ _ _ _ _');
showCanvasOnPlane('keypad', keypadCanvas);

drawStickyNote();
drawUpdateBubble();
drawFloor();
