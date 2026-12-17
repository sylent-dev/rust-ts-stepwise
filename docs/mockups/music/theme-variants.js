// The theme of the title screen and of the home screen (step 28a): a joyful loop that welcomes the
// learner. Two variants are kept aside by the owner for now (2026-12-17):
// - Neon workshop, without its clap, chosen on 2026-12-14 over eleven other variants (a pop loop, a
//   march, a clockwork in polyrhythm, tropical house, drum and bass, glitch, swing, chiptune, 7/8,
//   the letters of the name as a tune), then over five explorations of it (a major key, a night
//   drive, an 8-bit arcade, a robot voice, a drum and bass turbo);
// - Engines idling, an electronic breakbeat in the style of the menu of a night racing game, never
//   its tune, over two others (the race itself, and Neon workshop on a broken beat).
// Only the synthesizers of Strudel and the samples of VCSL (CC0), never another bank (see Music in
// specs.md).

const THEME_VARIANTS = [
  {
    id: "h1", group: "kept", title: "Neon workshop", tempo: "118 BPM · A minor",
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
  {
    id: "b1", group: "kept", title: "Engines idling", tempo: "120 BPM · D minor",
    text: "The wait before the start: open fifths and a plucked line whose filter opens then closes over sixteen bars, a pulsing bass, a broken beat held back.",
    code: `// Theme B1. Engines idling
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
