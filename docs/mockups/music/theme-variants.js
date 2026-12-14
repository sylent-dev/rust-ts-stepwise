// The theme of the title screen and of the home screen (step 28a): a joyful loop that welcomes the
// learner. The owner chose Neon workshop on 2026-12-14, over eleven other variants (a pop loop, a
// march, a clockwork in polyrhythm, tropical house, drum and bass, glitch, swing, chiptune, 7/8,
// the letters of the name as a tune), and asked for five explorations of it. Only the synthesizers
// of Strudel and the samples of VCSL (CC0), never another bank (see Music in specs.md).

const THEME_VARIANTS = [
  {
    id: "x1", group: "explore", title: "Neon sunrise", tempo: "120 BPM · C major",
    text: "Neon workshop in a major key, brighter: the same sounds on F, G, Am, C, and a glockenspiel tune on top.",
    code: `// Theme X1. Neon sunrise
setcpm(30)
stack(
  chord("<F G Am C>").voicing().s("supersaw").attack(.3).release(.5)
    .lpf(2200).gain(.35).room(.4).orbit(2),
  n("[0 1 2 3 4 3 2 1]*2").chord("<F G Am C>").voicing().s("sawtooth")
    .lpf(700).lpenv(3).lpdecay(.15).lpq(6).decay(.15).sustain(0).gain(.4)
    .delay(.25).delaytime(.375).orbit(3),
  n("<[5 ~ 4 5] [6 ~ ~ 4] [7 ~ 6 5] [4 ~ ~ ~]>").scale("C5:major").s("glockenspiel")
    .gain(.4).room(.4).orbit(2),
  note("<f1 g1 a1 c2>").struct("x*8").s("sawtooth").lpf(400).decay(.1).sustain(.5).gain(.5),
  s("sbd*4").gain(.9),
  s("~ clap ~ clap").gain(.5),
  s("~ hihat ~ hihat ~ hihat ~ hihat").n(3).gain(.3)
).postgain(0.35)`,
  },
  {
    id: "x2", group: "explore", title: "Neon night drive", tempo: "100 BPM · A minor",
    text: "Slower, in half time: longer chords, a slower arpeggio with a longer echo, and a square-wave lead with a vibrato.",
    code: `// Theme X2. Neon night drive
setcpm(25)
stack(
  chord("<Am F C G>").voicing().s("supersaw").attack(.5).release(1)
    .lpf(1400).gain(.35).room(.6).size(4).orbit(2),
  n("[0 1 2 3 4 3 2 1]*2").chord("<Am F C G>").voicing().s("sawtooth")
    .lpf(500).lpenv(2).lpdecay(.2).lpq(5).decay(.2).sustain(0).gain(.3)
    .delay(.3).delaytime(.45).delayfeedback(.4).orbit(3),
  n("<[4 ~ ~ 3] [2 ~ ~ ~] [4 ~ 5 4] [3 ~ 1 ~]>").scale("A4:minor").s("square")
    .lpf(1800).vib(5).vibmod(.15).attack(.02).release(.3).gain(.25)
    .delay(.35).delaytime(.6).delayfeedback(.35).orbit(4),
  note("<a1 f1 c2 g1>").struct("x ~ x ~ x ~ x x").s("sawtooth").lpf(350).decay(.2).sustain(.5).gain(.5),
  s("sbd ~ ~ ~ ~ ~ ~ ~ sbd ~ sbd ~ ~ ~ ~ ~").gain(.9),
  s("~ ~ ~ ~ ~ ~ ~ ~ clap ~ ~ ~ ~ ~ ~ ~").gain(.55),
  s("hihat*8").n(3).gain(".25 .12")
).postgain(0.39)`,
  },
  {
    id: "x3", group: "explore", title: "Neon arcade", tempo: "128 BPM · A minor",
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
  {
    id: "x4", group: "explore", title: "Neon robot voice", tempo: "118 BPM · A minor",
    text: "Neon workshop with a voice: a sawtooth tune sung through vowel filters, a, e, i, o, as a robot that talks.",
    code: `// Theme X4. Neon robot voice
setcpm(29.5)
stack(
  chord("<Am F C G>").voicing().s("supersaw").attack(.3).release(.5)
    .lpf(1600).gain(.3).room(.4).orbit(2),
  n("[0 1 2 3 4 3 2 1]*2").chord("<Am F C G>").voicing().s("sawtooth")
    .lpf(600).lpenv(3).lpdecay(.15).lpq(6).decay(.15).sustain(0).gain(.3)
    .delay(.25).delaytime(.38).orbit(3),
  n("<[0 ~ 2 4] [5 ~ 4 ~] [2 4 2 0] [1 ~ ~ ~]>").scale("A3:minor").s("sawtooth")
    .vowel("<[a e] [i o] [e a] [o u]>").lpf(2400).attack(.03).release(.2).gain(.35),
  note("<a1 f1 c2 g1>").struct("x*8").s("sawtooth").lpf(400).decay(.1).sustain(.5).gain(.5),
  s("sbd*4").gain(.9),
  s("~ clap ~ clap").gain(.5),
  s("~ hihat ~ hihat ~ hihat ~ hihat").n(3).gain(.3)
).postgain(0.36)`,
  },
  {
    id: "x5", group: "explore", title: "Neon turbo", tempo: "172 BPM · A minor",
    text: "The chords of Neon workshop on a drum and bass break: the supersaw and the arpeggio over a two-step beat and a growling bass.",
    code: `// Theme X5. Neon turbo
setcpm(43)
stack(
  chord("<Am F C G>").voicing().s("supersaw").attack(.2).release(.6)
    .lpf(1800).gain(.3).room(.4).orbit(2),
  n("0 1 2 3 4 3 2 1").chord("<Am F C G>").voicing().s("sawtooth")
    .lpf(600).lpenv(3).lpdecay(.12).lpq(6).decay(.12).sustain(0).gain(.35)
    .delay(.25).delaytime(.26).orbit(3),
  note("<a1 f1 c2 g1>").add(note("0,.1")).struct("x ~ ~ x ~ ~ x ~ ~ ~ x ~ x ~ ~ ~")
    .s("sawtooth").lpf(sine.range(250, 800).slow(4)).lpq(6).gain(.4),
  s("bassdrum2 ~ ~ ~ ~ ~ ~ ~ ~ ~ bassdrum2 ~ ~ ~ ~ ~").gain(.9),
  s("~ ~ ~ ~ snare_hi ~ ~ ~ ~ ~ ~ ~ snare_hi ~ ~ ~").gain(.75),
  s("hihat*16").n(4).gain("[.3 .15 .25 .15]*4")
).postgain(0.65)`,
  },
  {
    id: "h1", group: "chosen", title: "Neon workshop", tempo: "118 BPM · A minor",
    text: "Synthwave: wide supersaw chords, a sawtooth arpeggio whose filter snaps, a driving bass, a four-on-the-floor kick.",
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
  s("~ clap ~ clap").gain(.5),
  s("~ hihat ~ hihat ~ hihat ~ hihat").n(3).gain(.3)
).postgain(0.35)`,
  },
];
