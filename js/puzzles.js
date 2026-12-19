/* =====================================================================
   puzzles.js — the 5 cybersecurity puzzles.

   Each puzzle is an object in the PUZZLES list below. It says:
     - which objects in the room open it (objectIds)
     - its hint, the lesson for the win screen and a longer safety tip
     - the function that draws it on the pop-up (draw)

   Puzzle number 1 in the list gives the 1st digit of the door code,
   puzzle 2 gives the 2nd digit, and so on.

   When the player answers, the puzzle calls a function in game.js:
     answerCorrect(index, explanation)  or  answerWrong(index, explanation)
   ===================================================================== */

const PUZZLES = [
  // ---------------------------------------------------------- 1. LAPTOP
  {
    name: 'Phishing email',
    icon: '📧',
    objectIds: ['laptop'],
    hint: "Check the sender's address, the urgency and the link.",
    lesson: 'Check the sender before clicking any link',
    tip: 'Watch for odd sender addresses (paypa1), panic words like "URGENT" and short links. When unsure, type the website address yourself.',
    draw: drawPhishingPuzzle
  },

  // ---------------------------------------------------------- 2. MONITOR + STICKY NOTE
  {
    name: 'Weak password',
    icon: '🔑',
    objectIds: ['monitor', 'stickyNote'],
    hint: 'Make it at least 12 characters long and mix letters, numbers AND symbols.',
    lesson: 'Use long passwords — never write them on notes',
    tip: 'Use 12+ characters with letters, numbers and symbols, and a different password for each account. A password manager can remember them.',
    draw: drawPasswordPuzzle,
    // Runs when the puzzle is solved: the sticky note is thrown away.
    onSolved: function () {
      const note = document.getElementById('stickyNote');
      note.setAttribute('visible', false);
      note.classList.remove('clickable');
    }
  },

  // ---------------------------------------------------------- 3. USB STICK
  {
    name: 'Suspicious USB stick',
    icon: '💾',
    objectIds: ['usb', 'usbHitbox'],
    hint: 'Would you eat a sandwich you found on the street? A USB stick from nowhere is the same.',
    lesson: "Never plug in a USB stick you don't know",
    tip: 'Hackers leave infected USB sticks with tempting labels. Malware can install itself the moment you plug one in. Give unknown sticks to IT.',
    draw: drawChoicePuzzle,
    question: "You found a USB stick labelled 'Salaries 2026' on your shelf. It isn't yours. What do you do?",
    options: [
      {
        label: '🔌 Plug it in to see whose it is',
        correct: false,
        explanation: 'Unknown USB sticks can carry malware that installs itself the moment you plug them in. Hackers leave them lying around on purpose.'
      },
      {
        label: '🛡 Give it to IT, or leave it alone',
        correct: true,
        explanation: "Hackers drop infected USB sticks with tempting labels so people plug them in. You didn't fall for it: unknown sticks go to IT, never into your computer."
      },
      {
        label: "💻 Open it on a friend's computer",
        correct: false,
        explanation: "That just infects your friend's computer instead of yours! Never plug in a USB stick you don't know, on any computer."
      }
    ]
  },

  // ---------------------------------------------------------- 4. ROUTER
  {
    name: 'Software update',
    icon: '📶',
    objectIds: ['router'],
    hint: 'This update is a SECURITY fix. Hackers already know about the hole it fixes.',
    lesson: 'Install updates as soon as they appear',
    tip: 'Updates fix security holes that hackers already know about. Turn on automatic updates for your phone, computer, apps and router.',
    draw: drawChoicePuzzle,
    question: 'Your Wi-Fi router says: "Update available (security fix)". What do you do?',
    options: [
      {
        label: '⬇ Install now',
        correct: true,
        explanation: 'Security updates fix holes that hackers already know about. Installing them straight away closes the door on those attacks.'
      },
      {
        label: '⏰ Remind me later',
        correct: false,
        explanation: 'Every day you wait, the hole stays open, and hackers know exactly where it is. Install security fixes as soon as they appear.'
      },
      {
        label: '🚫 Ignore forever',
        correct: false,
        explanation: 'Old software with known holes is one of the easiest ways for hackers to get in. Always install security updates.'
      }
    ],
    // Runs when the puzzle is solved: the bubble above the router changes.
    onSolved: function () {
      drawUpdateBubble('✓ Up to date', '#d7ffe0', '#2e7d32');
    }
  },

  // ---------------------------------------------------------- 5. PHONE
  {
    name: 'Two-factor authentication',
    icon: '📱',
    objectIds: ['phone'],
    hint: 'Which option means a stolen password is NOT enough to get into your account?',
    lesson: 'Turn on two-factor authentication (2FA)',
    tip: 'With 2FA, logging in needs your password AND a code from your phone. Never share a 2FA code with anyone, not even "support".',
    draw: drawChoicePuzzle,
    question: 'Someone is trying to log in to your account from another country. Your password may be stolen! What do you do?',
    options: [
      {
        label: '🔐 Turn on 2FA',
        correct: true,
        explanation: 'With 2FA, a password alone is not enough: the login also needs a code from YOUR phone. The hacker does not have it, so they are blocked.'
      },
      {
        label: '🤷 Change nothing',
        correct: false,
        explanation: 'If your password is stolen, the hacker can walk right in. Turn on 2FA so that a password alone is not enough.'
      },
      {
        label: "💬 Share the code with 'support'",
        correct: false,
        explanation: 'Real support will NEVER ask for your code. Anyone who asks for it is trying to break in. Never share 2FA codes.'
      }
    ],
    // Plays before the "Correct!" panel: the login attempt gets blocked.
    animation: playBlockedLoginAnimation
  }
];


/* ====================== Shared parts of a puzzle ====================== */

// Draws what every puzzle has: a header with its title, the ✕ close
// button, the Hint button and (if used) the hint text.
//   note: an optional message shown in the hint area instead
function drawPuzzleFrame(index, title, note) {
  const puzzle = PUZZLES[index];
  const ctx = popupCtx;

  clearPopup('#00e5ff', 'rgba(245, 248, 255, 0.98)');   // light panel, dark text
  // Blue header bar. [36, 36, 0, 0] = only the top two corners are rounded.
  drawBox(ctx, 8, 8, POPUP_WIDTH - 16, 128, [36, 36, 0, 0], '#1a73e8');
  drawText(ctx, puzzle.icon + ' ' + title, 50, 92, 52, '#ffffff');
  addCloseButton(closePuzzle);

  // Hint button (bottom-left) and the hint area next to it.
  addButton(50, 830, 260, 100, '💡 Hint', '#ffcc00', () => useHint(index), 44, '#000000');
  if (note) {
    drawWrappedText(ctx, note, 340, 875, 880, 36, '#1b7a35', 'left', 'bold');
  } else if (game.hintSeen[index]) {
    drawWrappedText(ctx, puzzle.hint, 340, 868, 880, 36, '#6b4e00', 'left', 'bold');
  } else {
    drawText(ctx, 'Stuck? A hint costs 5 points.', 340, 892, 36, '#666666', 'left', 'normal');
  }
}


/* ================ Puzzle 1: the phishing email (laptop) ================ */
// Two emails. A is fake (report it). B is a real email from a teacher.
// Matches reference/storyboard/3-phishing-puzzle.png.
function drawPhishingPuzzle(index, note) {
  drawPuzzleFrame(index, 'Inbox: which email is FAKE?', note);
  const ctx = popupCtx;

  // ---- Email A (fake)
  drawBox(ctx, 50, 160, 1180, 320, 20, '#fff5f5', '#e53935', 4);
  drawText(ctx, 'A', 90, 225, 56, '#e53935');
  drawText(ctx, 'From: security@paypa1-support.co', 160, 220, 42, '#c62828');
  drawText(ctx, '⚠ URGENT! Your account will be locked in 1 hour!', 160, 285, 38, '#111111', 'left', 'normal');
  drawText(ctx, 'Click here: http://bit.ly/fix-acc0unt', 160, 340, 38, '#1565c0', 'left', 'normal');
  addButton(160, 368, 420, 90, '🚩 Report as fake', '#e53935', () => answerCorrect(index,
    'The sender is fake ("paypa1" with the number 1, not PayPal), the message tries to make you panic ("locked in 1 hour!") and the link is hidden behind bit.ly. Report emails like this and delete them.'), 38);
  addButton(610, 368, 300, 90, 'Open link', '#8d8d8d', () => answerWrong(index,
    'That link could steal your password or install malware. The sender "paypa1-support.co" is fake. Never click links in urgent, unexpected emails.'), 38);

  // ---- Email B (real)
  drawBox(ctx, 50, 500, 1180, 310, 20, '#f5fff7', '#43a047', 4);
  drawText(ctx, 'B', 90, 565, 56, '#43a047');
  drawText(ctx, 'From: teacher@daralfikr.edu.sa', 160, 560, 42, '#2e7d32');
  drawText(ctx, 'Reminder: VR project plan due Thursday.', 160, 625, 38, '#111111', 'left', 'normal');
  drawText(ctx, 'No links. No attachments.', 160, 680, 38, '#555555', 'left', 'normal');
  addButton(160, 705, 420, 90, '🚩 Report as fake', '#e53935', () => answerWrong(index,
    "Email B is from your teacher's real school address, it is calm and it has no links. Not every email is a trap: look for the warning signs."), 38);
  // "Looks safe" is true, but it doesn't deal with the fake email, so it is not an answer:
  // the puzzle is redrawn with a short note.
  addButton(610, 705, 300, 90, '✓ Looks safe', '#43a047', () => {
    drawPhishingPuzzle(index, '✓ Right, email B is safe. Now, what about email A?');
  }, 38);

  showPopup();
}


/* ============ Puzzle 2: the weak password (monitor + sticky note) ============ */
// The player builds a new password from 3 parts. A meter shows how strong it is.
const PASSWORD_WORDS   = ['cat', 'Sunset', 'PurpleTiger'];
const PASSWORD_NUMBERS = ['1234', '2007', '8361'];
const PASSWORD_SYMBOLS = ['', '!', '#&'];          // '' = no symbol
const passwordChoice = { word: 0, number: 0, symbol: 0 };   // what is selected now

// Weak / Medium / Strong. "Strong" = 12+ characters with letters, numbers AND symbols.
function passwordStrength(password) {
  const hasLetter = /[a-zA-Z]/.test(password);   // /.../ is a "regular expression": a text pattern
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);
  let types = 0;
  if (hasLetter) types++;
  if (hasNumber) types++;
  if (hasSymbol) types++;

  if (password.length >= 12 && types === 3) return 'Strong';
  if (password.length >= 8 && types >= 2) return 'Medium';
  return 'Weak';
}

function drawPasswordPuzzle(index) {
  drawPuzzleFrame(index, 'Make a STRONG new password');
  const ctx = popupCtx;

  drawText(ctx, 'Your password is on a sticky note:', 60, 200, 40, '#222222', 'left', 'normal');
  drawText(ctx, 'pass: 1234', 720, 200, 40, '#d00000');
  drawText(ctx, 'Build a new one by choosing one of each:', 60, 255, 36, '#555555', 'left', 'normal');

  // Three rows of choices. The selected one is green with a ✓ (not only colour).
  const rows = [
    { label: 'Word',   list: PASSWORD_WORDS,   key: 'word' },
    { label: 'Number', list: PASSWORD_NUMBERS, key: 'number' },
    { label: 'Symbol', list: PASSWORD_SYMBOLS, key: 'symbol' }
  ];
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const y = 285 + r * 105;
    drawText(ctx, row.label + ':', 60, y + 60, 40, '#222222');
    for (let i = 0; i < row.list.length; i++) {
      const selected = passwordChoice[row.key] === i;
      const text = row.list[i] === '' ? 'none' : row.list[i];
      addButton(270 + i * 320, y, 300, 88, (selected ? '✓ ' : '') + text,
        selected ? '#2e7d32' : '#6b7280', () => {
          passwordChoice[row.key] = i;     // remember the choice...
          drawPasswordPuzzle(index);       // ...and redraw the puzzle
        }, 38);
    }
  }

  // The password built so far and its strength meter.
  const password = PASSWORD_WORDS[passwordChoice.word] + PASSWORD_NUMBERS[passwordChoice.number] + PASSWORD_SYMBOLS[passwordChoice.symbol];
  const strength = passwordStrength(password);
  drawText(ctx, 'New password: ' + password + '   (' + password.length + ' characters)', 60, 650, 40, '#111111');

  const levels = { Weak: 1, Medium: 2, Strong: 3 };
  const colors = { Weak: '#e53935', Medium: '#fb8c00', Strong: '#2e7d32' };
  drawBox(ctx, 60, 675, 540, 46, 12, '#d6d9e0');                                  // empty meter
  drawBox(ctx, 60, 675, 180 * levels[strength], 46, 12, colors[strength]);        // filled part
  drawText(ctx, 'Strength: ' + strength.toUpperCase(), 630, 712, 40, colors[strength]);

  addButton(830, 735, 400, 80, '✔ Use this password', '#1a73e8', () => {
    if (strength === 'Strong') {
      answerCorrect(index, '"' + password + '" is long and mixes letters, numbers and symbols, so it is very hard to guess. And never write passwords on a sticky note: anyone in your room can read it! A password manager can remember them for you.');
    } else {
      answerWrong(index, '"' + password + '" is only ' + strength + '. Hacking tools can guess short or simple passwords very quickly. A strong password has 12+ characters with letters, numbers AND symbols.');
    }
  }, 36);

  showPopup();
}


/* ========== Puzzles 3, 4 and 5: a question with 3 answers ========== */
// The USB, router and phone puzzles all look the same, so one function
// draws all three, using the question and options stored in PUZZLES.
function drawChoicePuzzle(index) {
  const puzzle = PUZZLES[index];
  drawPuzzleFrame(index, puzzle.name);
  const ctx = popupCtx;

  drawWrappedText(ctx, puzzle.question, 60, 215, 1160, 46, '#111111', 'left', 'bold');

  for (let i = 0; i < puzzle.options.length; i++) {
    const option = puzzle.options[i];
    addButton(60, 420 + i * 135, 1160, 110, option.label, '#37474f', () => {
      if (option.correct) {
        answerCorrect(index, option.explanation);
      } else {
        answerWrong(index, option.explanation);
      }
    }, 46);
  }

  showPopup();
}


/* ================ Puzzle 5 extra: "login blocked" animation ================ */
// A short animation on the pop-up, shown after turning on 2FA:
// the hacker's login attempt appears, asks for a code, and is blocked.
// It is just 3 pictures, each shown for about 1.3 seconds.
//   whenDone: function to run at the end (shows the "Correct!" panel)
function playBlockedLoginAnimation(whenDone) {
  const ctx = popupCtx;
  const mid = POPUP_WIDTH / 2;

  // Draws one "phone screen" picture.
  function drawFrame(title, titleColor, lines) {
    clearPopup('#00e5ff');
    drawBox(ctx, mid - 330, 60, 660, 840, 60, '#10141f', '#9aa3b5', 8);   // the phone
    drawText(ctx, title, mid, 250, 56, titleColor, 'center');
    let y = 360;
    for (const line of lines) {
      drawText(ctx, line, mid, y, 40, '#ffffff', 'center', 'normal');
      y += 70;
    }
    showPopup();
  }

  // "if (game.over) return" stops the animation if time runs out meanwhile.
  drawFrame('⚠ New sign-in', '#ffcc00', ['Device: unknown laptop', 'Location: another country', 'Password: ✓ correct']);
  setTimeout(() => {
    if (game.over) return;
    drawFrame('🔐 2FA check', '#7ab8ff', ['Enter the 6-digit code', 'sent to YOUR phone...', 'Hacker types: ??????']);
  }, 1300);
  setTimeout(() => {
    if (game.over) return;
    drawFrame('⛔ BLOCKED', '#ff5252', ['Wrong code.', 'The hacker does not', 'have your phone!', '🛡 Account safe']);
  }, 2600);
  setTimeout(whenDone, 4200);   // whenDone checks game.over itself
}
