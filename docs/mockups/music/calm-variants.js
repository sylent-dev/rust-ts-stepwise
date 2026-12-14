// The calm music of the level screen and of the sandbox (step 28a): it plays while the learner
// reads and thinks, so it keeps a soft pulse, or none, and no tune that catches the ear. Twelve
// variants, three per temperature, as for the theme: normal, high, explosive, fun. Only the
// synthesizers of Strudel and the samples of VCSL (CC0), never another bank (see Music in specs.md).

const CALM_VARIANTS = [
  {
    id: "n1", temperature: "normal", title: "Quiet study", tempo: "76 BPM · C major",
    text: "Lo-fi: jazzy piano chords behind a low-pass filter, a soft kick and rim, swung hi-hats, the crackle of a record.",
    code: `// Calm N1. Quiet study
setcpm(19)
stack(
  chord("<Dm7 G7 C^7 Am7>").voicing().struct("x ~ ~ [~ x] ~ ~ x ~").s("kawai")
    .lpf(1600).gain(.45).room(.4).orbit(2),
  note("<d2 g1 c2 a1>").struct("x ~ ~ ~ ~ x ~ ~").s("sine").release(.4).gain(.6),
  s("bassdrum1 ~ ~ ~ ~ ~ bassdrum1 ~").lpf(1000).gain(.45),
  s("~ snare_rim ~ snare_rim").gain(.25),
  s("hihat*8").n(6).swingBy(1/3, 4).gain(".12 .06"),
  s("crackle").gain(.15)
).postgain(0.83)`,
  },
  {
    id: "n2", temperature: "normal", title: "Soft rain", tempo: "no beat · C major",
    text: "Ambient: slow pads that fade in and out, two bars a chord, a few glockenspiel drops, a light rain of pink noise.",
    code: `// Calm N2. Soft rain
setcpm(15)
stack(
  chord("<F^7 Em7 Dm7 C^7>").slow(2).voicing().s("triangle").attack(2).release(3)
    .lpf(1200).gain(.3).room(.8).size(6).orbit(2),
  chord("<F^7 Em7 Dm7 C^7>").slow(2).voicing().s("supersaw").attack(3).release(4)
    .lpf(800).gain(.12).room(.8).size(6).orbit(2),
  n("<~ 4 ~ [~ 7]>").scale("C5:major").s("glockenspiel").gain(.2).room(.8).size(6).orbit(2),
  s("pink").hpf(2000).gain(sine.range(.03, .07).slow(16))
).postgain(0.60)`,
  },
  {
    id: "n3", temperature: "normal", title: "Kalimba thoughts", tempo: "70 BPM · A minor pentatonic",
    text: "A kalimba that plays a few notes and leaves gaps, an echo behind it, a low sine drone, a faint shaker.",
    code: `// Calm N3. Kalimba thoughts
setcpm(17.5)
stack(
  n("0 ~ 2 4 ~ 3 ~ 1".add("<0 2 -1 1>")).scale("A3:minor:pentatonic").s("kalimba")
    .degradeBy(.25).gain(.7).delay(.35).delaytime(.43).delayfeedback(.35).room(.3).orbit(2),
  note("<a1 f1 c2 g1>").s("sine").attack(.5).release(1.5).gain(.45),
  s("shaker_small*8").degradeBy(.3).gain(".08 .04")
).postgain(1.16)`,
  },
  {
    id: "h1", temperature: "high", title: "Slow phases", tempo: "80 BPM · E pentatonic",
    text: "Minimalism: a vibraphone figure of 5 notes and a marimba figure of 7 over 8, which drift against each other and meet again.",
    code: `// Calm H1. Slow phases
setcpm(20)
stack(
  n("0 2 4 7 4").scale("E4:pentatonic").s("vibraphone_soft").pan(.35).gain(.4),
  n("{7 4 2 0 2 4 9}%8").scale("E4:pentatonic").s("marimba").lpf(2500).pan(.65).gain(.35),
  note("<e2 c#2 a1 b1>").slow(2).s("triangle").attack(1).release(2).gain(.4)
).postgain(0.91)`,
  },
  {
    id: "h2", temperature: "high", title: "Organ fog", tempo: "no beat · D dorian",
    text: "A quiet pipe organ holding long chords, its tone opening and closing slowly, a hand chime now and then.",
    code: `// Calm H2. Organ fog
setcpm(12)
stack(
  chord("<Dm7 G7sus C^9 Am7>").voicing().s("pipeorgan_quiet").attack(1.5).release(2.5)
    .lpf(sine.range(500, 1600).slow(16)).gain(.3).room(.7).size(5).orbit(2),
  note("<d2 g1 c2 a1>").s("pipeorgan_quiet").attack(1).release(2).gain(.25),
  n("<~ [~ 4] ~ [7 ~ ~ 4]>").scale("D5:dorian").s("handchimes").gain(.2).room(.7).size(5).orbit(2)
).postgain(4.85)`,
  },
  {
    id: "h3", temperature: "high", title: "Harp lattice", tempo: "72 BPM · F major",
    text: "Two harps on Euclidean rhythms, 5 notes over 8 and 3 over 8, picking the notes of the chord: patterns that interlock.",
    code: `// Calm H3. Harp lattice
setcpm(18)
stack(
  n("0 2 1 3 2 4 3 1").chord("<F^7 Dm7 Bb^7 C7sus>").voicing().struct("x(5,8)")
    .s("harp").gain(.5).room(.5).orbit(2),
  n("4 5 3").chord("<F^7 Dm7 Bb^7 C7sus>").voicing().struct("x(3,8,2)")
    .s("folkharp").pan(.7).gain(.35).room(.5).orbit(2),
  note("<f1 d2 a#1 c2>").s("sine").attack(.3).release(1.5).gain(.5)
).postgain(0.97)`,
  },
  {
    id: "e1", temperature: "explosive", title: "Deep space", tempo: "no beat · D dorian",
    text: "Drones of sines with a slow vibrato, a cloud of detuned triangles, random glockenspiel pings that echo far away, a wine glass.",
    code: `// Calm E1. Deep space
setcpm(10)
stack(
  note("<[d2,a2] [c2,g2] [a#1,f2] [c2,g2]>").s("sine").attack(3).release(4)
    .vib(.2).vibmod(.1).gain(.35),
  note("<[d3,a3,e4] [c3,g3,d4] [a#2,f3,c4] [c3,g3,e4]>").add(note("0,.08")).s("triangle")
    .attack(4).release(5).lpf(900).gain(.12).room(.9).size(8).orbit(2),
  n(irand(8).segment(4)).scale("D5:dorian").s("glockenspiel").degradeBy(.6)
    .delay(.4).delaytime(.9).delayfeedback(.5).gain(.18).room(.9).size(8).orbit(2),
  note("<a4 ~ g4 ~>").s("wineglass").gain(.15).room(.9).size(8).orbit(2)
).postgain(0.75)`,
  },
  {
    id: "e2", temperature: "explosive", title: "Underwater", tempo: "no beat · A minor",
    text: "FM piano chords through a filter that sweeps like a current, a vowel on them, bubbles that rise at random, the hum of the deep.",
    code: `// Calm E2. Underwater
setcpm(14)
stack(
  chord("<Am7 F^7 Dm7 E7sus>").voicing().s("fmpiano").attack(.3).release(2)
    .lpf(sine.range(300, 1200).slow(8)).lpq(3).vowel("o").gain(.4).room(.7).size(6).orbit(2),
  note("<a1 f1 d2 e1>").s("sine").attack(1).release(2).gain(.5),
  s("sine*8").note(irand(24).add(60)).degradeBy(.85).penv(12).pdecay(.08)
    .decay(.08).sustain(0).pan(rand).gain(.12),
  s("brown").lpf(400).gain(sine.range(.02, .06).slow(12))
).postgain(1.06)`,
  },
  {
    id: "e3", temperature: "explosive", title: "Tape backwards", tempo: "no beat · C major",
    text: "Piano chords that swell in, as a tape played backwards, then their echo half a bar later, a glockenspiel high above, waves of brown noise.",
    code: `// Calm E3. Tape backwards
setcpm(13)
stack(
  chord("<C^7 Em7 A7sus F^7>").voicing().s("steinway").attack(1.2).release(.05).clip(1)
    .gain(.4).room(.6).orbit(2),
  chord("<C^7 Em7 A7sus F^7>").voicing().s("steinway").late(.5).lpf(1200)
    .gain(.25).room(.6).orbit(2),
  n("<0 4 2 6>").scale("C6:major").s("glockenspiel").late(.75).gain(.12).room(.6).orbit(2),
  s("brown").lpf(600).gain(sine.range(0, .05).slow(8))
).postgain(1.62)`,
  },
  {
    id: "f1", temperature: "fun", title: "Music box robot", tempo: "waltz · F major",
    text: "A music box in three beats: a glockenspiel tune over eight bars, a vibraphone waltz, the tick of the clockwork.",
    code: `// Calm F1. Music box robot
setcpm(24)
stack(
  n("<[4 ~ 5] [6 ~ 4] [3 ~ 2] [1 ~ ~] [4 ~ 5] [6 ~ 7] [8 ~ 6] [7 ~ ~]>").scale("F5:major")
    .s("glockenspiel").gain(.35).room(.4).orbit(2),
  n("0 2 3 2 3 2").chord("<F C Dm Bb F C Bb C>").voicing().s("vibraphone_soft").gain(.25),
  note("<f2 c2 d2 a#1 f2 c2 a#1 c2>").struct("x ~ ~").s("triangle").gain(.4),
  s("woodblock*3").n(6).gain(".12 .05 .05")
).postgain(1.86)`,
  },
  {
    id: "f2", temperature: "fun", title: "Random walk", tempo: "72 BPM · G pentatonic",
    text: "A melody that wanders like the robot on its map: each note a step from the last, drawn from smooth noise, never the same twice.",
    code: `// Calm F2. Random walk
setcpm(18)
stack(
  n(perlin.range(0, 9).segment(8).round()).scale("G3:pentatonic").s("marimba")
    .degradeBy(.2).gain(.45).room(.3).orbit(2),
  n(perlin.range(0, 9).slow(3).segment(4).round()).scale("G2:pentatonic")
    .s("vibraphone_soft").gain(.3),
  note("<g1 e1 c2 d2>").s("sine").attack(.4).release(1.2).gain(.45)
).postgain(1.11)`,
  },
  {
    id: "f3", temperature: "fun", title: "Counting steps", tempo: "64 BPM · C major",
    text: "Each round adds a note, as a loop counts its steps, up to eight, then starts again; a woodblock ticks the count.",
    code: `// Calm F3. Counting steps
setcpm(16)
stack(
  n("<0 [0 2] [0 2 4] [0 2 4 5] [0 2 4 5 7] [0 2 4 5 7 9] [0 2 4 5 7 9 11] [0 2 4 5 7 9 11 14]>")
    .scale("C4:major").s("vibraphone_soft").gain(.4).room(.4).orbit(2),
  note("<c2 a1 f1 g1>").slow(2).s("triangle").attack(.5).release(1.5).gain(.4),
  s("woodblock").struct("<x [x x] [x x x] [x x x x] [x x x x x] [x x x x x x] [x x x x x x x] [x x x x x x x x]>")
    .n(6).gain(.1)
).postgain(1.08)`,
  },
];
