// The calm music of the level screen and of the sandbox (step 28a): it plays while the learner
// reads and thinks. Engines idling, chosen by the owner (2026-12-17): an electronic breakbeat held
// back, in the style of the menu of a night racing game, never its tune. It was written for the
// theme, beside the race itself and Neon workshop on a broken beat, and taken for the levels over
// twelve calm variants (lo-fi, ambient pads, kalimba, minimalism, organ, harps, drones, underwater,
// tape, music box, random walk, a counting loop), then eleven others (flutes of a fantasy
// adventure, liquid drum and bass, smooth synthwave). Only the synthesizers of Strudel and the
// samples of VCSL (CC0), never another bank (see Music in specs.md).

const CALM_VARIANTS = [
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
