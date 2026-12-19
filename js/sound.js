/* =====================================================================
   sound.js — music, the hacker's voice and sound effects.

   We use simple Audio() objects (built into every browser).
   Rules from the project brief:
     - Browsers block sound until the player clicks something, so the
       music only starts when START is clicked.
     - Mute turns every sound off.
     - A missing or broken sound file must NEVER break the game, so
       every play() is wrapped in "try" and errors are ignored.
   ===================================================================== */

const SOUND_FILES = {
  music:   'assets/sounds/music_tension_loop.mp3',  // background music (loops)
  voice:   'assets/sounds/voice_hacker_intro.mp3',  // hacker voice, once at the start
  correct: 'assets/sounds/sfx_correct_chime.mp3',
  wrong:   'assets/sounds/sfx_wrong_alarm.mp3',
  popup:   'assets/sounds/sfx_popup_open.mp3',
  beep:    'assets/sounds/sfx_keypad_beep.mp3',
  door:    'assets/sounds/sfx_door_open.mp3'
};

const sounds = {};          // the loaded Audio objects, by name
let muted = false;
let musicWanted = false;    // true while the game is running (music should play)

// Creates an Audio object for every file. If a file is missing, the
// "error" event fires and we just forget that sound.
function loadSounds() {
  for (const name in SOUND_FILES) {
    const audio = new Audio(SOUND_FILES[name]);
    audio.preload = 'auto';
    audio.addEventListener('error', () => { sounds[name] = null; });
    sounds[name] = audio;
  }
  sounds.music.loop = true;     // the music track was made to loop seamlessly
  sounds.music.volume = 0.35;   // quiet, so the voice and effects are clear
}

// Plays a sound from the start. Does nothing if muted or missing.
function playSound(name) {
  const audio = sounds[name];
  if (muted || !audio) return;
  try {
    audio.currentTime = 0;
    // play() returns a "promise"; .catch() swallows errors such as
    // "the browser blocked this sound".
    const result = audio.play();
    if (result) result.catch(() => {});
  } catch (error) {
    // Ignore: a sound problem must not stop the game.
  }
}

function startMusic() {
  musicWanted = true;
  playSound('music');
}

function stopMusic() {
  musicWanted = false;
  if (sounds.music) sounds.music.pause();
}

function isMuted() {
  return muted;
}

// Turns all sound on or off.
function setMuted(value) {
  muted = value;
  if (muted) {
    // Pause everything that is playing right now.
    for (const name in sounds) {
      if (sounds[name]) sounds[name].pause();
    }
  } else if (musicWanted && sounds.music) {
    // Sound back on during the game: continue the music.
    const result = sounds.music.play();
    if (result) result.catch(() => {});
  }
}

loadSounds();
