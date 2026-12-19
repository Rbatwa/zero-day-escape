# Zero-Day Escape

A cybersecurity escape room in virtual reality, built with A-Frame, HTML and JavaScript.
Rital Batwa, Grade 11C, Dar Al Fikr Schools: VR Individual Project 2026–2027.

**▶ Play it here:** _link added after publishing to GitHub Pages_

## The idea
You wake up in your bedroom at night. A hacker has taken over! Fix 5 everyday
security mistakes before the 5-minute timer runs out or all your data is stolen.
Each correct answer gives you one digit of the door code. Type all 5 digits on
the keypad by the door to escape.

The game is for young people who don't know much about cybersecurity yet. It lets
them practise real safety habits under time pressure, with instant feedback.

| Puzzle | Object | Safety habit |
|---|---|---|
| 1. Phishing email | Laptop | Check the sender before clicking any link |
| 2. Weak password | Monitor / sticky note | Use long passwords and never write them on notes |
| 3. Suspicious USB stick | Bookcase | Never plug in a USB stick you don't know |
| 4. Software update | Wi-Fi router | Install updates as soon as they appear |
| 5. Two-factor authentication | Phone on the bed | Turn on 2FA |

## How to play
- **Look around:** click and drag the mouse
- **Walk:** W A S D or the arrow keys
- **Use things:** click the objects that glow cyan
- A wrong answer adds 20% to the data stolen and takes 15 seconds off the timer.
- **Hint** button in every puzzle (costs 5 points). **Easy mode** = no timer.
- Score = 100 − 20 × wrong answers − 5 × hints used

## Run it on your computer
The game needs a small local web server (opening `index.html` by double-clicking
does not load the 3D models).
1. Open this folder in **VS Code**.
2. Right-click `index.html` → **Open with Live Server** (extension by Ritwick Dey).
3. Add `?debug` to the address to see the FPS panel and a log of every change in
   the console (F12).

## Files
| File | What it does |
|---|---|
| `index.html` | The 3D scene: room, furniture, lights, player, HUD |
| `css/style.css` | Style of the HUD bar at the top of the window |
| `js/room.js` | A-Frame components: `model-fix` (places the models), `glow`, `stay-in-room` |
| `js/ui.js` | Draws the wall screen, keypad, pop-up panels and screens |
| `js/sound.js` | Music, voice and sound effects, Mute |
| `js/puzzles.js` | The 5 puzzles: questions, answers, explanations, hints |
| `js/game.js` | Game state, timer, answers, keypad, win and lose |
| `TESTING.md` | Test checklist for the success criteria |
| `CREDITS.md` | Every model, sound and tool used, with licences |
| `reference/` | Storyboard pictures and mock-ups from the planning stage |

## Use of AI
Claude (an AI assistant by Anthropic) helped plan the project, make the storyboard
mock-ups, and write and debug the code. The 3D models and sounds were generated with
AI (Higgsfield). See `CREDITS.md`.
