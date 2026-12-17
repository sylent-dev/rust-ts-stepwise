// Section: the level of the music under the sounds of a run, tuned by ear by the owner. The music is
// the track as exported (tracks/), looped as the application will; the sounds are those of the sheet
// of elements (sound.js), at their own level, played by three runs in a loop at 2 steps per second,
// where the blips of the moves are heard.

// sound.js names its functions as Strudel does (`note`): it is read here in a scope of its own.
const runSounds = Promise.all(["sounds-made.js", "sound.js"].map(file => fetch(`world-elements/${file}`).then(response => response.text())))
  .then(scripts => new Function(`${scripts.join("\n")}\nreturn { playSound, audioContext };`)());

const STEP = 500;
const BETWEEN_RUNS = 2500;
const RUNS = [
  { steps: ["forward", "forward", "turn", "forward", "forward", "turn", "forward"], end: "success", says: "Every goal met" },
  { steps: ["forward", "forward", "forward"], end: "bump", says: "Bump into a wall" },
  { steps: ["turn", "forward", "forward", "turn", "forward"], end: "failure", says: "A goal not met" },
];

// Decided on 2026-12-17, for both tracks: 20 on the scale of the sounds, from 0 to 100, its square as
// the gain, where they play at 60. The full beat is then about 16 dB under the arpeggio of a success
// and as loud as the blip of a move, as measured.
const MUSIC_VOLUME = 20;
const MUSIC_GAIN = (MUSIC_VOLUME / 100) ** 2;
const level = { track: "calm", withRun: true, music: undefined, timer: undefined };
const exportedOf = track => TRACKS[track].variants.find(variant => variant.file);

const levelSection = number => `<section class="page-section" id="section-${number}">
  <h2>${number}. The level of the music under the sounds of a run</h2>
  <p class="music-text">Decided on 2026-12-17: 20, for both tracks, where the sounds of a run play at 60 (a gain of 0.04, −28 dB), so that the music stays behind. Press Play: the exported track loops, as it will in the application, while three runs follow one another, a success, a bump, a goal not met.</p>
  <div class="music-buttons level-buttons">
    <button type="button" id="level-play">▶ Play</button>
    ${Object.entries(TRACKS).map(([track, { title }]) => `<button type="button" data-level-track="${track}" aria-pressed="${level.track === track}">${title}: ${exportedOf(track).title}</button>`).join("")}
    <label><input type="checkbox" id="level-run"${level.withRun ? " checked" : ""}> Sounds of a run</label>
  </div>
  <p class="music-text" id="level-state">Stopped</p>
</section>`;

const showLevelState = text => { document.getElementById("level-state").textContent = text; };

// Plays the runs one after the other, an action at each step.
function playRuns({ playSound }, run = 0, step = 0) {
  const { steps, end, says } = RUNS[run];
  const isEnd = step === steps.length;
  if (level.withRun) {
    if (isEnd) playSound(end);
    else playSound("move", undefined, { part: steps[step] });
  }
  showLevelState(!level.withRun ? "The music alone" : isEnd ? says : steps[step] === "turn" ? "turn_left()" : "forward()");
  level.timer = setTimeout(() => playRuns({ playSound }, isEnd ? (run + 1) % RUNS.length : run, isEnd ? 0 : step + 1), isEnd ? BETWEEN_RUNS : STEP);
}

function stopLevel() {
  clearTimeout(level.timer);
  if (!level.music) return;
  const { source, gain, ctx } = level.music;
  gain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
  source.stop(ctx.currentTime + 0.6);
  level.music = undefined;
  document.getElementById("level-play").textContent = "▶ Play";
  showLevelState("Stopped");
}

// Loops exactly one turn of the track, from half a second in: the file goes on for one second into
// its own start (see export-tracks.mjs), which leaves room for what a decoder adds before an MP3.
async function startLevel() {
  stopLevel();
  repl.editor.stop();
  const sounds = await runSounds;
  const { ctx } = sounds.audioContext();
  const { file, loop } = exportedOf(level.track);
  const asked = level.track;
  showLevelState("Loading…");
  const buffer = await ctx.decodeAudioData(await (await fetch(`music/tracks/${file}`)).arrayBuffer());
  if (level.music || asked !== level.track) return;
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  Object.assign(source, { buffer, loop: true, loopStart: 0.5, loopEnd: 0.5 + loop });
  gain.gain.value = 0;
  gain.gain.setTargetAtTime(MUSIC_GAIN, ctx.currentTime, 0.3);
  source.connect(gain).connect(ctx.destination);
  source.start();
  level.music = { source, gain, ctx };
  document.getElementById("level-play").textContent = "■ Stop";
  playRuns(sounds);
}

document.getElementById("sheet").addEventListener("click", event => {
  if (event.target.closest("#level-play")) {
    if (level.music) stopLevel();
    else startLevel();
  }
  const track = event.target.closest("[data-level-track]")?.dataset.levelTrack;
  if (!track || track === level.track) return;
  level.track = track;
  for (const button of document.querySelectorAll("[data-level-track]")) button.setAttribute("aria-pressed", button.dataset.levelTrack === track);
  if (level.music) startLevel();
});
document.getElementById("sheet").addEventListener("input", event => {
  if (event.target.id === "level-run") level.withRun = event.target.checked;
});
