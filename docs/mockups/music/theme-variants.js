// The theme of the title screen and of the home screen (step 28a): a joyful loop that welcomes the
// learner. Neon workshop, without its clap, chosen by the owner (2026-12-17) over eleven other
// variants (a pop loop, a march, a clockwork in polyrhythm, tropical house, drum and bass, glitch,
// swing, chiptune, 7/8, the letters of the name as a tune), then over five explorations of it (a
// major key, a night drive, an 8-bit arcade, a robot voice, a drum and bass turbo). Only the
// synthesizers of Strudel and the samples of VCSL (CC0), never another bank (see Music in specs.md).

// Its loop starts again every 8 seconds: the long version (64 bars, 2:10) keeps its sounds and its
// chords, its parts coming in one by one, with a pause in the middle. `parts` names them, by the bar
// each starts at, for the buttons of the player.

const THEME_VARIANTS = [
  {
    id: "h1-long", group: "long", title: "Neon workshop", tempo: "118 BPM · A minor · 64 bars, 2:10",
    text: "The chords alone, then the arpeggio, the bass and the hats, the kick; an arpeggio one octave up for the height; a pause with a slow arpeggio in an echo, then everyone again.",
    parts: [[0, "Chords"], [4, "Arpeggio"], [8, "Bass"], [12, "Everyone"], [20, "Height"], [32, "Pause"], [40, "Bass again"], [44, "Everyone again"], [52, "Height again"], [60, "To the loop"]],
    code: `// Theme H1-long. Neon workshop, 64 bars: each step of a mask lasts 4 bars
setcpm(29.5)
stack(
  // The chords, all along, their filter more or less open
  chord("<Am F C G>").voicing().s("supersaw").attack(.3).release(.5)
    .lpf("<900 1200 1500 1800 1800 1800 2200 2200 900 1200 1500 1800 1800 2200 2200 1200>/4")
    .gain(.35).velocity("<1.3 1.2 1.1 1!5 1.3 1.2 1.1 1!4 1.2>/4").room(.4).orbit(2),
  // The arpeggio
  n("[0 1 2 3 4 3 2 1]*2").chord("<Am F C G>").voicing().s("sawtooth")
    .lpf(600).lpenv(3).lpdecay(.15).lpq(6).decay(.15).sustain(0).gain(.4)
    .delay(.25).delaytime(.38).orbit(3).mask("<0 1!7 0 1!7>/4"),
  // The same one octave up, quieter, for the height
  n("[4 ~ 2 3 ~ 1 2 ~]*2").chord("<Am F C G>").voicing().add(note(12)).s("sawtooth")
    .lpf(900).lpenv(2).lpdecay(.1).lpq(4).decay(.12).sustain(0).gain(.22)
    .delay(.35).delaytime(.38).orbit(3).mask("<0!5 1!3 0!5 1!2 0>/4"),
  // The slow arpeggio of the pause
  n("0 2 4 3").chord("<Am F C G>").voicing().s("sawtooth")
    .lpf(700).lpenv(2).lpdecay(.3).lpq(5).decay(.35).sustain(0).gain(.4)
    .delay(.5).delaytime(.38).delayfeedback(.5).orbit(4).mask("<0!8 1 0!7>/4"),
  note("<a1 f1 c2 g1>").struct("x*8").s("sawtooth").lpf(400).decay(.1).sustain(.5).gain(.5)
    .mask("<0!2 1!6 0!2 1!5 0>/4"),
  s("sbd*4").gain(.9).mask("<0!3 1!5 0!3 1!4 0>/4"),
  s("~ hihat ~ hihat ~ hihat ~ hihat").n(3).gain(.3).mask("<0!2 1!6 0!2 1!5 0>/4"),
  // A roll of the hats in the bar before everyone comes in
  s("hihat*16").n(3).gain(saw.range(.03, .25)).mask("<0!11 1 0!31 1 0!20>")
).postgain(0.35)`,
  },
  {
    id: "h1", group: "chosen", title: "Neon workshop", tempo: "118 BPM · A minor",
    text: "Synthwave: wide supersaw chords, a sawtooth arpeggio whose filter snaps, a driving bass, a four-on-the-floor kick, without the clap (the owner, 2026-12-14).",
    code: `// Theme H1. Neon workshop
setcpm(29.5)
stack(
  chord("<Am F C G>").voicing().s("supersaw").attack(.3).release(.5)
    .lpf(1800).gain(.35).room(.4).orbit(2),
  n("[0 1 2 3 4 3 2 1]*2").chord("<Am F C G>").voicing().s("sawtooth")
    .lpf(600).lpenv(3).lpdecay(.15).lpq(6).decay(.15).sustain(0).gain(.4)
    .delay(.25).delaytime(.38).orbit(3),
  note("<a1 f1 c2 g1>").struct("x*8").s("sawtooth").lpf(400).decay(.1).sustain(.5).gain(.5),
  s("sbd*4").gain(.9),
  s("~ hihat ~ hihat ~ hihat ~ hihat").n(3).gain(.3)
).postgain(0.35)`,
  },
];
