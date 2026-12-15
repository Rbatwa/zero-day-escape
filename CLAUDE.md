# Zero-Day Escape — project context for Claude Code

## Who this is for
- Student project by **Rital Batwa**, Grade 11C, Dar Al Fikr Schools (Computer Science & Technology).
- Assignment: *Virtual Reality (VR) Individual Project 2026–2027*. Build an interactive VR experience with **A-Frame, HTML and JavaScript** that addresses a real-world need.
- The school allows AI tools **if they are used ethically and responsibly**. Rital must be able to **explain every part of the code** to her teacher. So:
  - Keep code simple, readable and well commented, at a level a Grade 11 student can follow.
  - Prefer plain JavaScript and A-Frame components. **No frameworks, no build tools, no bundlers, no TypeScript.**
  - After each change, explain briefly what you did and why, in plain language.
  - Don't add features that aren't in this spec without asking first.

## The idea
A **cybersecurity escape room**. The player wakes up in a dark bedroom that a hacker has taken over. They must fix 5 security mistakes (5 puzzles) before the timer runs out or all their data is stolen. Each correct answer reveals one digit of a 5-digit door code. Entering all 5 digits opens the door, and the player escapes.

Target audience: young adults with limited cybersecurity knowledge.
Goal: practise real safety habits under time pressure and get instant feedback.

## Tech requirements
- **A-Frame 1.8.0**, loaded from a CDN: `https://aframe.io/releases/1.8.0/aframe.min.js`.
- Plain static site with no server code. It must run by opening it through a simple local server (e.g. VS Code Live Server or `npx serve`) and be deployable to **GitHub Pages**.
- **Desktop-first:** tested on a computer in Chrome and Edge. No VR headset for now, but keep it VR-compatible where it's free to do so.
- Controls:
  - Look around: click and drag the mouse (`look-controls`).
  - Move: WASD and arrow keys (`wasd-controls`). Keep the player inside the room walls.
  - Interact: click objects with the mouse (`cursor="rayOrigin: mouse"` + `raycaster` limited to `.clickable` objects).
- Total project size **under 30 MB**. Must load in **under 10 seconds** and run at **30 FPS or more** on a normal school laptop.

## Suggested file structure
```
index.html            the A-Frame scene
css/style.css         styles for any HTML overlay (if used)
js/game.js            game state: timer, data bar, code digits, win/lose
js/puzzles.js         the 5 puzzles (one function or component each)
js/ui.js              building panels, feedback pop-ups, start/win/lose screens
assets/models/        .glb models (Kenney Furniture Kit, CC0)
assets/sounds/        sound effects (to be added)
assets/textures/      floor/wall textures (to be added)
CREDITS.md            every model, sound, texture and tool used, with licence
```

## The room (see reference/storyboard/2-main-room.png)
- Dark bedroom at night, about 6 m wide × 6.5 m deep × 3 m high. A red warning light gives the "hacked" mood, and it turns green when the player wins.
- **Back wall:** a screen showing **TIME LEFT**, a **DATA STOLEN** bar and the **door code** collected so far (`_ _ _ _ _` → `3 _ _ _ _` …). The exit door is next to it with a **5-digit keypad**.
- **Desk** (left of the back wall): **laptop** (puzzle 1) and **monitor** with a yellow **sticky note** (puzzle 2), plus a keyboard, desk chair and bin.
- **Bookcase** on the left wall with a red **USB stick** on a shelf (puzzle 3).
- **Bedside cabinet** in the back-right corner with a **Wi-Fi router** (puzzle 4) and an "Update available" bubble above it.
- **Bed** along the right wall with a **phone** on it (puzzle 5).
- Rug in the middle and a plant near the front-left.
- **Interactive objects glow cyan** (emissive) so players know what can be clicked. The glow stops once the puzzle is solved.

### Models (assets/models)
The main models are realistic AI-generated models made with Higgsfield (Tripo text-to-3D). They're already optimised: textures are 1024 px and each file is under 1.2 MB.
- **Every AI model faces +X and is about 1 unit in its largest dimension.** Use `rotation="0 -90 0"` to make it face +Z (towards the room), then scale it to real size.
- Recenter each model on X/Z and put its bottom on the floor after `model-loaded`, and turn on `castShadow`/`receiveShadow`. See the `kfix` component in `reference/room-preview-ai-models.html`.
- Tested placement (room spans x −3…3, z −4…2.5, back wall at z = −4; this is the layout in `reference/room-preview-ai-models.png`):

| Model | position | rotation | scale | notes |
|---|---|---|---|---|
| desk.glb | -1.8 0 -3.45 | 0 -90 0 | 1.08 | top surface ≈ 0.75 m |
| chair.glb | -1.5 0 -2.7 | 0 90 0 | 1.05 | faces the desk |
| laptop.glb | -2.2 0.75 -3.45 | 0 -90 0 | 0.36 | **puzzle 1**, glows |
| monitor.glb | -1.45 0.75 -3.72 | 0 -90 0 | 0.6 | **puzzle 2**; sticky note at -1.2 1.08 -3.6 |
| bookshelf.glb | -2.72 0 -1.6 | 0 0 0 | 1.8 | already faces +X (into the room) |
| usb.glb | -2.6 0.97 -1.55 | 0 -90 0 | 0.08 | **puzzle 3**, on a shelf |
| nightstand.glb | 2.6 0 -3.5 | 0 -90 0 | 0.75 | |
| router.glb | 2.6 0.55 -3.5 | 0 -90 0 | 0.26 | **puzzle 4**, on the nightstand |
| door.glb | 1.0 0 -3.8 | 0 -90 0 | 2.05 | door + frame; keypad at 1.75 1.15 -3.93 |
| bed.glb | 2.2 0 -1.3 | 0 -90 0 | 2.0 | head at the back wall |
| phone.glb | 2.0 0.56 -0.75 | 0 -60 0 | 0.16 | **puzzle 5**, on the bed |
| rug_rectangle.glb | 0 0.005 -1.2 | 0 90 0 | 2 | Kenney model, recolour to dark red |

- To open the door on a win, animate `door.glb` (or a pivot entity around its hinge) about 75° on Y. There's no separate open-door model.
- `assets/models/kenney/` holds the simpler Kenney Furniture Kit models (CC0) as a fallback. They aren't needed if the AI models work.
- Interactive models glow by setting `material.emissive` to cyan (#00e5ff, intensity about 0.45) on their meshes. Turn it off when the puzzle is solved.

## Game flow
1. **Welcome screen** (reference/storyboard/1-welcome.png): a panel in front of the player with:
   - the title **ZERO-DAY ESCAPE** and the story: "A hacker has locked you in your room! Fix your security mistakes before your data is stolen."
   - **How to play:** drag to look, WASD/arrows to walk, click glowing objects, solve 5 puzzles in 5 minutes, use the Hint button.
   - **START**, **Easy mode** (no timer) and **Mute** buttons. Movement is disabled until Start is clicked.
2. **Main game:**
   - The 5-minute countdown starts.
   - Puzzles can be solved in any order. Clicking a glowing object opens its puzzle pop-up.
   - Only one pop-up is open at a time, and movement is paused while it's open.
   - The timer and data bar stay visible.
3. **After every answer**, show a feedback panel:
   - **Correct:** green ✓, chime, a short explanation of why it's right, "Code digit unlocked: X", the object stops glowing and the puzzle can't be replayed.
   - **Wrong:** red ✗, alarm sound, data bar +20%, timer −15 s, a short explanation of the mistake. The player can try again.
   - Always use **icons and text, not only colour** (colour-blind friendly).
4. **Win** (all 5 digits): the keypad shows OPEN, the door swaps to the open model, the light turns green, and the win screen appears (reference/storyboard/4-win-and-feedback.png). It shows puzzles solved 5/5, time left, data stolen %, a **security score**, the 5 lessons learned, and **Play again** and **Safety tips** buttons.
5. **Lose** (timer reaches 0:00 or data reaches 100%): a "You've been hacked!" screen with the 5 safety tips and a **Restart** button.

### Score (keep it simple and explainable)
`score = 100 − (20 × wrong answers) − (5 × hints used)`, minimum 0. Show it on the win screen.

### The 5 puzzles
Each puzzle pop-up has a question, answer buttons, a **Hint** button and a close (✕) button.
1. **Phishing email (laptop):** two emails (see reference/storyboard/3-phishing-puzzle.png).
   - A: `security@paypa1-support.co`, "URGENT! Your account will be locked in 1 hour!", link `http://bit.ly/fix-acc0unt`.
   - B: a normal email from a teacher with no links.
   - The player must report A as fake. Hint: "Check the sender's address, the urgency and the link."
2. **Password (sticky note on monitor):**
   - The sticky note shows `pass: 1234`. The player builds a new password by choosing parts, e.g. word options + number options + symbol options. A strength meter shows Weak / Medium / Strong.
   - Correct = a Strong password (12+ characters with mixed types). Explain why writing passwords on notes is unsafe.
3. **Suspicious USB (bookcase):** "You found a USB stick labelled 'Salaries 2026'. What do you do?" Options: Plug it in / Give it to IT or leave it / Open it on a friend's computer. Correct: give it to IT / leave it.
4. **Software update (router):** "Your router says: Update available (security fix)." Options: Install now / Remind me later / Ignore forever. Correct: Install now.
5. **Two-factor authentication (phone):** "Someone is trying to log in to your account from another country. Your password may be stolen." Options: Turn on 2FA / Change nothing / Share the code with 'support'. Correct: Turn on 2FA. Show a short animation of the login attempt being blocked.

## UI and text
- Build panels as in-world planes with **canvas textures** (see `panel()` and `tex()` in the mock-up). Alternatively, use A-Frame `text` with a font that loads reliably.
  - Text must be large, high-contrast and readable on a laptop screen.
- Optional HTML overlay: a small fixed HUD with the timer and data bar. Keep it as simple as the in-world wall screen.
- Hacker messages pop up on the wall screen now and then ("I can see your password...") to build tension.

## Audio
All sound files are ready in `assets/sounds/` (AI-generated with Higgsfield and volume-levelled):

| File | Use |
|---|---|
| music_tension_loop.mp3 | Background music, 54 s, made to loop seamlessly. Play at low volume (about 0.35) after Start. |
| voice_hacker_intro.mp3 | Hacker voice line, 11 s ("I'm inside your system now… you have five minutes…"). Play once when Start is clicked. |
| sfx_correct_chime.mp3 | Correct answer |
| sfx_wrong_alarm.mp3 | Wrong answer |
| sfx_popup_open.mp3 | Puzzle pop-up opens |
| sfx_keypad_beep.mp3 | Each keypad digit |
| sfx_door_open.mp3 | Door unlocks and opens |

Browsers block audio until the user clicks, so start the music on the **Start** click. Use A-Frame `sound` components or simple `Audio()` objects. **Mute** turns all sound off. A missing or failed sound must never break the game.

## Accessibility, safety and comfort
- The player stays seated at a computer. No automatic or fast camera movement.
- The red alarm light pulses **slowly**, with no fast flashing or strobing.
- **Easy mode:** no timer and no time penalty. Data penalties still apply.
- Mute, hint and large text throughout. A full game should take about 5–10 minutes.

## Success criteria (from the plan; the build must make these testable)
1. **Puzzle logic:** 15 test cases pass (a correct answer, a wrong answer and a repeated click for each puzzle). The door unlocks only when all 5 digits are entered.
2. **Timer:** accurate to within 1 s compared with a stopwatch. A wrong answer takes off exactly 15 s and adds exactly 20% data. Game over triggers at 0:00 or 100%.
3. **Performance:** loads in under 10 s, runs at 30 FPS or more, and the total size is under 30 MB. Add `stats` to the scene when the URL has `?debug`.
4. **Stability:** 0 console errors during 3 full playthroughs in Chrome and Edge.
5. **Usability:** 3 first-time testers escape with 0 help requests in 5–10 minutes.

Add a `?debug` mode that shows the A-Frame stats panel and logs every state change (timer, data %, digits, score) to the console to make testing easy.

## Rendering look
Use `renderer="antialias: true; colorManagement: true; toneMapping: ACESFilmic; exposure: 1.2"` and `shadow="type: pcf"`. The lighting is:
- a dim ambient light
- a red point light near the ceiling that casts shadows and turns green on a win
- a small cyan point light near the desk
- a soft directional light

`reference/room-preview-ai-models.png` shows the target look.

## References
- `reference/storyboard/*.png` show the approved storyboard (welcome, main room, phishing puzzle, win and feedback). These pictures used the older, simpler models; the room layout is the same.
- `reference/room-preview-ai-models.html` and `.png` show the room rebuilt with the new AI models in A-Frame 1.8.0. This is the best reference for placement, the `kfix` component and lighting. It's a **reference only**, not the game: write clean, commented code.
- `reference/storyboard-mockup.html` is the original storyboard mock-up (old A-Frame 1.0.4) and has the panel/canvas text helpers.

## Credits so far
- 3D models (desk, chair, laptop, monitor, bookshelf, USB stick, nightstand, router, door, bed, phone) were generated with AI using Higgsfield (Tripo text-to-3D).
- Sounds and music were generated with AI using Higgsfield (ElevenLabs Music, Mirelo sound effects, ElevenLabs text-to-speech).
- The rug and the fallback models come from the Kenney Furniture Kit (kenney.nl, CC0).
- A-Frame, aframe.io, MIT licence.
- Claude (AI assistant) helped plan, make storyboard mock-ups, and write and debug code.
