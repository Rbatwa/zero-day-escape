# Prompts to give Claude Code, one milestone at a time

Open the project folder in Claude Code first. Claude Code reads `CLAUDE.md` automatically.
After each milestone:
1. Test it in the browser.
2. Ask Claude Code to explain anything you don't understand.
3. Save a copy (a git commit) before moving on.

---

## Milestone 1: the room
```
Read CLAUDE.md and look at the storyboard images in reference/storyboard/.
Build milestone 1 only: index.html with A-Frame 1.8.0 and the bedroom from the storyboard, using the models in assets/models
(the AI models with the placement table in CLAUDE.md, and the look in reference/room-preview-ai-models.png). Add the wall screen (static for now), the door and keypad. Add the mood lighting with soft shadows. Add mouse-drag look and WASD movement, and keep the player inside the walls.
Make interactive objects glow cyan.
Keep the code simple and commented, and explain what each part does when you're done.
```

## Milestone 2: game state, timer and welcome screen
```
Build milestone 2: the welcome screen (title, story, how to play, Start / Easy mode / Mute) and js/game.js with the game state:
5:00 countdown, data-stolen bar, collected code digits, wrong answers, hints used, and score. Show them live on the wall screen.
Add ?debug mode (stats panel and console logging of every state change). No puzzles yet; add a temporary test key that simulates a
correct and a wrong answer so I can check the timer and penalties.
```

## Milestone 3: the first puzzle
```
Build milestone 3: click-to-interact with the cursor (rayOrigin: mouse, only .clickable objects) and the phishing email puzzle on the
laptop, exactly as in CLAUDE.md and reference/storyboard/3-phishing-puzzle.png, including the Hint and close buttons and the
correct/wrong feedback panels. Pause movement while a pop-up is open.
```

## Milestone 4: the other 4 puzzles
```
Build milestone 4: the password, USB, update and 2FA puzzles from CLAUDE.md, reusing the same pop-up and feedback code from
puzzle 1. Each puzzle gives its own code digit and stops glowing when solved.
```

## Milestone 5: win, lose and sound
```
Build milestone 5: the keypad and door opening, green light and win screen with score (as in reference/storyboard/4-win-and-feedback.png),
the "You've been hacked!" lose screen, Play again / Restart, and the sounds from assets/sounds (music, hacker voice, effects) with Mute. Missing sound files must not cause errors.
```

## Milestone 6: testing and polish
```
Help me test against the 5 success criteria in CLAUDE.md. Write a test checklist (TESTING.md) with the 15 puzzle test cases and
the timer, performance and stability checks, with a column for results. Then check that the code has no console errors, that the
total size is under 30 MB, and that it is ready for GitHub Pages. Update CREDITS.md.
```

---

## Useful extra prompts
- `Explain this file to me line by line like I'm a Grade 11 student: js/game.js`
- `Something is wrong: [describe what you see]. Find the cause before changing anything, then explain the fix.`
- `Help me put this project on GitHub Pages step by step.`
