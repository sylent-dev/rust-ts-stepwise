// The theme of the title screen and of the home screen (step 28a): a joyful loop that welcomes the
// learner. The owner chose Neon workshop on 2026-12-14, over eleven other variants (a pop loop, a
// march, a clockwork in polyrhythm, tropical house, drum and bass, glitch, swing, chiptune, 7/8,
// the letters of the name as a tune), then kept two of its versions aside for now: Neon workshop
// itself, without its clap, and Neon arcade, over a major key, a night drive, a robot voice and a
// drum and bass turbo. On 2026-12-17 the owner named the menu of a night racing game as a music they
// like: three variants take its style, an electronic breakbeat (a broken beat, a growling bass,
// filters that open), never its tune. Only the synthesizers of Strudel and the samples of VCSL (CC0), never another
// bank (see Music in specs.md).

const THEME_VARIANTS = [
  {
    id: "b1", group: "race", title: "Engines idling", tempo: "120 BPM · D minor",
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
  {
    id: "b2", group: "race", title: "Night circuit", tempo: "128 BPM · E minor",
    text: "The race itself: a distorted bass that growls a riff, a big broken beat with ghost notes on the snare, short supersaw stabs thrown into an echo.",
    code: `// Theme B2. Night circuit
setcpm(32)
stack(
  n("<[0 ~ 0 ~ ~ 0 2 ~ 0 ~ ~ 0 ~ 3 2 ~] [0 ~ 0 ~ ~ 0 2 ~ 4 ~ ~ 3 ~ 2 1 ~]>")
    .scale("E2:minor:pentatonic").s("sawtooth").lpf(450).lpenv(3).lpdecay(.12).lpq(7)
    .decay(.15).sustain(.4).distort("1.5:.4").gain(.5),
  chord("<Em Em C D>").voicing().s("supersaw").struct("~ ~ ~ x ~ ~ x ~ ~ ~ ~ ~ ~ ~ ~ ~")
    .decay(.18).sustain(0).lpf(2600).gain(.45)
    .delay(.4).delaytime(.35).delayfeedback(.5).room(.3).orbit(3),
  chord("<Em Em C D>").voicing().s("supersaw").attack(.5).release(.8)
    .lpf(sine.range(400, 1300).slow(8)).gain(.18).room(.5).size(4).orbit(2),
  s("sbd ~ ~ sbd ~ ~ ~ ~ ~ ~ sbd ~ ~ sbd ~ ~").gain(.9),
  s("snare_modern*16").gain("0 0 0 0 .45 0 0 .1 0 .1 0 0 .45 0 0 <0 .2>"),
  s("hihat*8").n(3).gain("[.12 .25]*4")
).postgain(0.36)`,
  },
  {
    id: "b3", group: "race", title: "Neon breakbeat", tempo: "124 BPM · A minor",
    text: "Neon workshop on the racing beat: its chords and its arpeggio, over a broken beat and a growling bass instead of the steady kick.",
    code: `// Theme B3. Neon breakbeat
setcpm(31)
stack(
  chord("<Am F C G>").voicing().s("supersaw").attack(.3).release(.5)
    .lpf(sine.range(900, 2200).slow(8)).gain(.32).room(.4).orbit(2),
  n("[0 1 2 3 4 3 2 1]*2").chord("<Am F C G>").voicing().s("sawtooth")
    .lpf(600).lpenv(3).lpdecay(.15).lpq(6).decay(.15).sustain(0).gain(.35)
    .delay(.25).delaytime(.363).orbit(3),
  note("<a1 f1 c2 g1>").struct("x ~ x ~ ~ x x ~ x ~ ~ x ~ x ~ ~").s("sawtooth")
    .lpf(400).lpenv(2.5).lpdecay(.12).lpq(6).decay(.15).sustain(.4).distort("1.2:.45").gain(.5),
  s("sbd ~ ~ ~ ~ ~ ~ sbd ~ ~ sbd ~ ~ ~ ~ ~").gain(.9),
  s("snare_modern*16").gain("0 0 0 0 .4 0 0 .08 0 .08 0 0 .4 0 0 0"),
  s("hihat*8").n(3).gain("[.1 .25]*4")
).postgain(0.39)`,
  },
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
