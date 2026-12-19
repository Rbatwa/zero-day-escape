# Zero-Day Escape: test checklist

This checklist tests the game against the 5 success criteria in the project plan.

**How to test:** open the game with `?debug` at the end of the address (for example
`index.html?debug`). This shows the frames-per-second (FPS) panel in the top-left
corner and writes every change (timer, data %, code digits, score) to the browser
console. Press **F12** and open the **Console** tab to see it. In debug mode the
console also prints the door code at the start.

Columns:
- **Expected**: what should happen.
- **Claude's check**: what was checked while building the game (Chromium browser,
  this computer). "Logic" means it was checked by running the code, not by clicking.
- **My result**: fill this in yourself (✓ pass / ✗ fail + a note).

---

## 1. Puzzle logic (15 test cases + door)

| # | Puzzle | Test | Expected | Claude's check | My result |
|---|---|---|---|---|---|
| 1 | 1 Phishing (laptop) | Click **Report as fake** on email A | ✓ Correct!, chime, explanation, "Code digit unlocked", laptop stops glowing | ✓ clicked | |
| 2 | 1 Phishing (laptop) | Click **Open link** (or Report B as fake) | ✗ Wrong!, alarm, data +20 %, timer −15 s, explanation, Try again | ✓ clicked | |
| 3 | 1 Phishing (laptop) | Click the laptop again after solving it | No pop-up; message "Already fixed!" | ✓ clicked | |
| 4 | 2 Password (monitor / sticky note) | Choose Sunset + 8361 + #&, click **Use this password** | Meter shows STRONG, ✓ Correct!, sticky note disappears | ✓ clicked | |
| 5 | 2 Password | Keep cat + 1234 + none, click **Use this password** | Meter shows WEAK, ✗ Wrong! with penalty | Logic ✓ (strength rules) | |
| 6 | 2 Password | Click the monitor again after solving | "Already fixed!" | Not yet | |
| 7 | 3 USB stick (bookcase) | Click **Give it to IT, or leave it alone** | ✓ Correct! | ✓ clicked | |
| 8 | 3 USB stick | Click **Plug it in** | ✗ Wrong! with penalty | Logic ✓ | |
| 9 | 3 USB stick | Click the USB stick again after solving | "Already fixed!" | Not yet | |
| 10 | 4 Update (router) | Click **Install now** | ✓ Correct!, bubble changes to "✓ Up to date" | ✓ clicked | |
| 11 | 4 Update (router) | Click **Ignore forever** | ✗ Wrong! with penalty | ✓ clicked | |
| 12 | 4 Update (router) | Click the router again after solving | "Already fixed!" | Not yet | |
| 13 | 5 2FA (phone on bed) | Click **Turn on 2FA** | "Login blocked" animation, then ✓ Correct! | ✓ clicked | |
| 14 | 5 2FA | Click **Share the code with 'support'** | ✗ Wrong! with penalty | Not yet | |
| 15 | 5 2FA | Click the phone again after solving | "Already fixed!" | Not yet | |
| 16 | Door keypad | Type a wrong 5-digit code, press OK | "ACCESS DENIED", door stays shut | ✓ clicked | |
| 17 | Door keypad | Type the correct code, press OK | Keypad shows OPEN, door opens, light turns green, win screen | ✓ clicked | |
| 18 | Door keypad | Press OK with fewer than 5 digits | "Type all 5 digits, then press OK." | Not yet | |

## 2. Timer and penalties

| # | Test | Expected | Claude's check | My result |
|---|---|---|---|---|
| 1 | Start the game and a phone stopwatch at the same time; compare after 1 minute | Difference of 1 s or less | ✓ 10.05 s real time = timer 05:00 → 04:50 | |
| 2 | Give one wrong answer (with the timer on) | Timer drops by exactly 15 s | ✓ 04:37 → 04:22 (debug log) | |
| 3 | Give one wrong answer | Data stolen goes up by exactly 20 % | ✓ 0 % → 20 % | |
| 4 | Let the timer reach 0:00 | "You've been hacked! Time ran out!" | ✓ | |
| 5 | Give 5 wrong answers | Data reaches 100 % → "You've been hacked!" | ✓ logic | |
| 6 | Easy mode: give a wrong answer | Timer shows EASY and does not change; data still +20 % | ✓ logic | |
| 7 | Score | 100 − 20 × wrong − 5 × hints (minimum 0) | ✓ 1 wrong + 1 hint = 75; 1 wrong = 80 | |

## 3. Performance

| # | Test | Target | Claude's check | My result |
|---|---|---|---|---|
| 1 | Total project size | under 30 MB | ✓ 14.0 MB | |
| 2 | Loading time (from opening the link to the welcome screen) | under 10 s | ✓ about 1 s on the local server; check the GitHub Pages link on a school laptop | |
| 3 | FPS (stats panel with `?debug`) while walking around | 30 or more | ✓ about 50–60 FPS on this computer | |

## 4. Stability (0 console errors)

Play the whole game 3 times in **Chrome** and 3 times in **Edge** with the console open (F12).

| Browser | Playthrough 1 | Playthrough 2 | Playthrough 3 |
|---|---|---|---|
| Chrome | | | |
| Edge | | | |

Claude's check: 0 errors from the game during all test runs in the app's built-in
Chromium browser. (The only red line seen was a deliberate test with a missing sound
file, which showed that a missing sound does not break the game.)

## 5. Usability (3 first-time testers)

Give the link to 3 people who have not seen the game. Don't help them. Write down:

| Tester | Escaped? (yes/no) | Time taken | Help requests | Score | Comments |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |

Target: all 3 escape with 0 help requests in 5–10 minutes.
