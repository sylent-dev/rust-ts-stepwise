// The theme of the title screen and of the home screen (step 28a): a joyful loop that welcomes the
// learner. The owner chose Neon workshop on 2026-12-14, over eleven other variants (a pop loop, a
// march, a clockwork in polyrhythm, tropical house, drum and bass, glitch, swing, chiptune, 7/8,
// the letters of the name as a tune), then kept two of its versions aside for now: Neon workshop
// itself, without its clap, and Neon arcade, over a major key, a night drive, a robot voice and a
// drum and bass turbo. Only the synthesizers of Strudel and the samples of VCSL (CC0), never another
// bank (see Music in specs.md).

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
    id: "x3", group: "kept", title: "Neon arcade", tempo: "128 BPM · A minor",
    text: "Neon workshop meets an 8-bit console: pulse-wave arpeggios, a crushed square lead, a triangle bass, drums of white noise under the supersaw.",
    code: `// Theme X3. Neon arcade
setcpm(32)
stack(
  chord("<Am F C G>").voicing().s("supersaw").attack(.2).release(.4)
    .lpf(1500).gain(.25).room(.3).orbit(2),
  n("[0 1 2 3]*4").chord("<Am F C G>").voicing().s("pulse").decay(.07).sustain(0).gain(.3),
  n("<[4 ~ 3 4 ~ 7 ~ 4] [5 ~ 4 2 ~ 0 ~ ~] [4 ~ 2 4 ~ 6 ~ 7] [6 ~ 5 4 ~ 1 ~ ~]>").scale("A4:minor")
    .s("square").decay(.12).sustain(.5).crush(6).gain(.25),
  note("<a1 f1 c2 g1>").struct("x*8").s("triangle").gain(.7),
  s("sbd*4").gain(.85),
  s("white").struct("~ ~ x ~").decay(.15).sustain(0).lpf(3000).gain(.4),
  s("white").struct("[~ x]*4").decay(.04).sustain(0).hpf(6000).gain(.25)
).postgain(0.37)`,
  },
];
