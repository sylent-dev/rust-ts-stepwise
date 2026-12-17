// The calm music of the level screen and of the sandbox (step 28a): it plays while the learner
// reads and thinks. Engines idling, chosen by the owner (2026-12-17): an electronic breakbeat held
// back, in the style of the menu of a night racing game, never its tune. It was written for the
// theme, beside the race itself and Neon workshop on a broken beat, and taken for the levels over
// twelve calm variants (lo-fi, ambient pads, kalimba, minimalism, organ, harps, drones, underwater,
// tape, music box, random walk, a counting loop), then eleven others (flutes of a fantasy
// adventure, liquid drum and bass, smooth synthwave). Only the synthesizers of Strudel and the
// samples of VCSL (CC0), never another bank (see Music in specs.md).

// Its loop starts again every 32 seconds: the long version (64 bars, 2:08) keeps its sounds and its
// chords, and lets the drums go at times; nothing comes in at once, so that it never startles a
// learner who thinks. `parts` names its parts, by the bar each starts at.

const CALM_VARIANTS = [
  {
    id: "b1-long", group: "long", title: "Engines idling", tempo: "120 BPM · D minor · 64 bars, 2:08",
    text: "The plucked line changes over eight bars and leaves silences to its echo; the drums come in one by one, softly, go twice to let the music breathe, then go again before the loop.",
    parts: [[0, "Pad and pluck"], [4, "Bass"], [8, "Kick"], [12, "Full beat"], [20, "Breath"], [28, "Kick again"], [32, "Full beat again"], [44, "Second breath"], [56, "Last beat"], [60, "To the loop"]],
    code: `// Calm B1-long. Engines idling, 64 bars: a step of a velocity lasts 4 bars (/4) or 2 (/2)
setcpm(30)
stack(
  note("<[d3,a3] [d3,a3] [a#2,f3] [c3,g3]>").s("supersaw").attack(.4).release(.6)
    .lpf(sine.range(350, 1500).slow(32)).lpq(3).gain(.35).room(.5).size(4).orbit(2)
    .velocity("<1.3 1.2 1.1 1 1 1.3 1.3 1.1 1 1 1 1.3 1.3 1.1 1 1.3>/4"),
  // The plucked line, over eight bars: its last bars leave room to its echo
  n("<[0 ~ 2 0 ~ 4 ~ 3] [0 ~ 2 0 ~ 4 ~ 5] [0 ~ 2 0 ~ 4 ~ 3] [4 ~ 3 2 ~ ~ ~ ~] [0 ~ 2 0 ~ 4 ~ 3] [0 ~ 2 0 ~ 5 ~ 4] [2 ~ 3 2 ~ 0 ~ ~] [1 ~ ~ ~ ~ ~ ~ ~]>")
    .scale("D4:minor:pentatonic").s("sawtooth")
    .lpf(sine.range(500, 2600).slow(16)).lpq(7).decay(.12).sustain(0).gain(.35)
    .delay(.35).delaytime(.375).delayfeedback(.45).orbit(3),
  // A second one answers it from the right, one octave up, while the drums breathe
  n("<[~ ~ ~ ~ 2 ~ ~ 4] ~ [~ ~ ~ ~ 3 ~ ~ 2] ~>").scale("D5:minor:pentatonic").s("sawtooth")
    .lpf(1200).lpq(4).decay(.15).sustain(0).pan(.65).gain(.2)
    .delay(.45).delaytime(.375).delayfeedback(.5).orbit(4).mask("<0!5 1!2 0!4 1!3 0!2>/4"),
  note("<d2 d2 a#1 c2>").struct("x ~ x x ~ x x ~").s("sawtooth")
    .lpf(350).lpenv(2).lpdecay(.1).decay(.15).sustain(.4).gain(.5)
    .velocity("<0 .6 1 1 1 .5 .6 1 1 1 1 .5 .5 .8 1 .5>/4"),
  // The kick and the snare come in and go little by little, never at once
  s("sbd ~ ~ ~ ~ ~ sbd ~ ~ ~ sbd ~ ~ ~ ~ ~").gain(.85)
    .velocity("<0!4 .3 .5 .75 1 1!2 .5 .25 0!2 .3 .5 .75 1!5 .5 .25 0!2 .3 .5 .8 1 .5 .25>/2"),
  s("~ ~ ~ ~ snare_modern ~ ~ ~ ~ ~ ~ ~ snare_modern ~ ~ ~").gain(.35)
    .velocity("<0!6 .5 .8 1!2 .4 0!5 .5 .8 1!4 .4 0!5 .6 1 .4 0>/2"),
  s("hihat*16").n(3).gain("[.18 .06 .12 .06]*4")
    .velocity("<0 .4 .7 1 1 .3 .5 .8 1 1 1 .3 0 .6 1 .4>/4")
).postgain(0.45)`,
  },
  {
    id: "b1", group: "chosen", title: "Engines idling", tempo: "120 BPM · D minor",
    text: "The wait before the start: open fifths and a plucked line whose filter opens then closes over sixteen bars, a pulsing bass, a broken beat held back.",
    code: `// Calm B1. Engines idling
setcpm(30)
stack(
  note("<[d3,a3] [d3,a3] [a#2,f3] [c3,g3]>").s("supersaw").attack(.4).release(.6)
    .lpf(sine.range(350, 1500).slow(16)).lpq(3).gain(.35).room(.5).size(4).orbit(2),
  n("0 ~ 2 0 ~ 4 ~ <3 5>").scale("D4:minor:pentatonic").s("sawtooth")
    .lpf(sine.range(500, 2600).slow(16)).lpq(7).decay(.12).sustain(0).gain(.35)
    .delay(.35).delaytime(.375).delayfeedback(.45).orbit(3),
  note("<d2 d2 a#1 c2>").struct("x ~ x x ~ x x ~").s("sawtooth")
    .lpf(350).lpenv(2).lpdecay(.1).decay(.15).sustain(.4).gain(.5),
  s("sbd ~ ~ ~ ~ ~ sbd ~ ~ ~ sbd ~ ~ ~ ~ ~").gain(.85),
  s("~ ~ ~ ~ snare_modern ~ ~ ~ ~ ~ ~ ~ snare_modern ~ ~ ~").gain(.35),
  s("hihat*16").n(3).gain("[.18 .06 .12 .06]*4")
).postgain(0.45)`,
  },
];
