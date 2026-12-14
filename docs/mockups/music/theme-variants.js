// The theme of the title screen and of the home screen (step 28a): a joyful loop that welcomes the
// learner. Twelve variants, three per temperature, as the owner asked on 2026-12-14: normal, what a
// game is expected to play; high, bolder; explosive, the wildest; fun, playful experiments. Only the
// synthesizers of Strudel and the samples of VCSL (CC0), never another bank (see Music in specs.md).

const THEME_VARIANTS = [
  {
    id: "n1", temperature: "normal", title: "Morning desk", tempo: "104 BPM · C major",
    text: "A light pop loop: a marimba arpeggio, a glockenspiel hook every bar, a round bass, a soft kit.",
    code: `// Theme N1. Morning desk
setcpm(26)
stack(
  n("0 2 1 3 2 4 3 1").chord("<C G Am F>").voicing().s("marimba").gain(.75),
  n("<[4 ~ 4 5] [6 ~ 4 ~] [7 ~ 5 4] [5 ~ 7 5]>").scale("C5:major")
    .s("glockenspiel").gain(.45).room(.3).orbit(2),
  note("<c2 g1 a1 f1>").struct("x ~ ~ x ~ ~ x ~").s("triangle").gain(.7).lpf(800),
  s("bassdrum1 ~ ~ bassdrum1 ~ ~ bassdrum1 ~").gain(.8),
  s("~ snare_rim ~ snare_rim").gain(.6),
  s("shaker_small*8").gain(".3 .15")
).postgain(2.16)`,
  },
  {
    id: "n2", temperature: "normal", title: "Bright path", tempo: "112 BPM · F major",
    text: "Piano chords on the off-beats, a plucky bass, claps on 2 and 4, a kalimba tune with an echo.",
    code: `// Theme N2. Bright path
setcpm(28)
stack(
  chord("<F Dm Bb C>").voicing().struct("~ x ~ x ~ x ~ x").s("kawai").gain(.5).clip(.3),
  note("<f1 d2 a#1 c2>").struct("x ~ x x ~ x ~ x").s("pulse")
    .lpf(500).lpq(4).decay(.15).sustain(.2).gain(.55),
  n("<[0 2 4 ~] [2 ~ 0 ~] [3 2 0 ~] [4 ~ ~ ~]>").scale("F4:major").s("kalimba")
    .gain(.8).delay(.3).delaytime(.4).delayfeedback(.3).orbit(2),
  s("bassdrum1 ~ bassdrum1 ~").gain(.8),
  s("~ clap ~ clap").gain(.5),
  s("hihat*8").n(2).gain(".35 .2")
).postgain(1.13)`,
  },
  {
    id: "n3", temperature: "normal", title: "Little robot march", tempo: "96 BPM · G major",
    text: "A friendly toy march: an oom-pah bass, marimba on the off-beats, a recorder tune, a snare.",
    code: `// Theme N3. Little robot march
setcpm(24)
stack(
  n("<[0 2 4 2] [4 3 1 ~] [0 2 4 7] [5 4 1 ~]>").scale("G4:major")
    .s("recorder_soprano_sus").gain(.5).clip(.9),
  note("<[g2 d2] [d2 a1] [g2 d2] [c2 d2]>").s("triangle").decay(.2).sustain(.4).gain(.7),
  chord("<G D G [C D]>").voicing().struct("~ x ~ x").s("marimba").gain(.5),
  s("bassdrum2 ~ bassdrum2 ~").gain(.75),
  s("~ snare_modern ~ [snare_modern snare_modern]").gain(.5)
).postgain(0.68)`,
  },
  {
    id: "h1", temperature: "high", title: "Neon workshop", tempo: "118 BPM · A minor",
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
  {
    id: "h2", temperature: "high", title: "Clockwork", tempo: "120 BPM · D dorian",
    text: "Gears that turn at different speeds: a marimba in 6, a vibraphone in 4, a glockenspiel in 5 over 8, woodblock ticks.",
    code: `// Theme H2. Clockwork
setcpm(30)
stack(
  n("0 2 4 5 4 2").scale("D4:dorian").s("marimba").gain(.6),
  n("7 4 3 1").scale("D4:dorian").s("vibraphone").gain(.45).pan(.7).room(.3).orbit(2),
  n("{0 3 5 2 6}%8").scale("D5:dorian").s("glockenspiel").gain(.3).pan(.3),
  note("<d2 d2 c2 [c2 a1]>").struct("x ~ ~ x ~ ~ x ~").s("triangle").gain(.6),
  s("woodblock*6").n(3).gain(".5 .2 .2 .4 .2 .2"),
  s("bassdrum1 ~ ~ ~ bassdrum1 ~ ~ ~").gain(.75)
).postgain(0.90)`,
  },
  {
    id: "h3", temperature: "high", title: "Island bounce", tempo: "110 BPM · G pentatonic",
    text: "Tropical house: a balafon tune with a long echo, piano stabs on the off-beats, a deep sine bass, a busy shaker.",
    code: `// Theme H3. Island bounce
setcpm(27.5)
stack(
  n("<[0 ~ 2 4] [~ 4 ~ 2] [0 2 ~ 4] [5 4 2 ~]>").scale("G4:pentatonic")
    .s("balafon_soft").gain(.7).delay(.4).delaytime(.41).delayfeedback(.35).orbit(2),
  chord("<G Em C D>").voicing().struct("~ x ~ x ~ x ~ x").s("fmpiano").clip(.25).hpf(300).gain(.4),
  note("<g1 e1 c2 d2>").struct("x ~ ~ x ~ ~ x ~").s("sine").decay(.3).sustain(.6).gain(.8),
  s("sbd*4").decay(.3).gain(.85),
  s("shaker_small*16").gain("[.25 .1 .15 .1]*4"),
  s("~ snare_rim ~ snare_rim").gain(.4)
).postgain(0.46)`,
  },
  {
    id: "e1", temperature: "explosive", title: "Rocket launch", tempo: "172 BPM · F minor",
    text: "Drum and bass: a two-step break, a growling bass of two saws a hair apart, square-wave lead, stabs.",
    code: `// Theme E1. Rocket launch
setcpm(43)
stack(
  s("bassdrum2 ~ ~ ~ ~ ~ ~ ~ ~ ~ bassdrum2 ~ ~ ~ ~ ~").gain(.9),
  s("~ ~ ~ ~ snare_hi ~ ~ ~ ~ ~ ~ ~ snare_hi ~ ~ ~").gain(.75),
  s("hihat*16").n(4).gain("[.3 .15 .25 .15]*4").sometimesBy(.2, x => x.ply(2)),
  note("<f1 f1 c#2 [d#2 c2]>").add(note("0,.1"))
    .struct("x ~ ~ x ~ ~ x ~ ~ ~ x ~ x ~ ~ ~").s("sawtooth")
    .lpf(sine.range(200, 900).slow(4)).lpq(8).gain(.4),
  chord("<Fm Fm Db^7 [Eb C]>").voicing().struct("~ ~ x ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ x ~ ~")
    .s("supersaw").decay(.2).sustain(0).gain(.3).room(.3).orbit(2),
  n("<[0 ~ 3 4] [7 ~ 6 4] [3 ~ 2 0] [~ 2 3 4]>").scale("F4:minor").s("square")
    .lpf(2000).gain(.25).delay(.3).delaytime(.26).orbit(3)
).postgain(0.87)`,
  },
  {
    id: "e2", temperature: "explosive", title: "Glitch garden", tempo: "130 BPM · C lydian",
    text: "IDM: a random FM piano that stutters, crushed hi-hats, a broken kick, snares that burst into rolls, a pad that breathes.",
    code: `// Theme E2. Glitch garden
setcpm(32.5)
stack(
  n(irand(10).segment(16)).scale("C4:lydian").s("fmpiano").degradeBy(.3)
    .sometimesBy(.25, x => x.ply(3)).pan(rand).gain(.45),
  s("hihat*16").n(irand(15)).sometimesBy(.3, x => x.speed(2)).crush(6).gain(.3),
  s("bassdrum1 [~ bassdrum1] ~ [bassdrum1 ~ ~ bassdrum1]").gain(.85),
  s("~ snare_modern:20 ~ [~ snare_modern:20]").sometimesBy(.3, x => x.ply(4).gain(.3)).gain(.6),
  note("<c2 a1 f1 g1>").struct("x ~ ~ x ~ x ~ ~").s("sine").penv(12).pdecay(.05).gain(.8),
  chord("<C^7 Am7 F^7 G7>").voicing().s("supersaw").attack(.05).release(.4)
    .lpf(sine.range(400, 3000).slow(8)).gain(.2).room(.5).orbit(2)
).postgain(0.71)`,
  },
  {
    id: "e3", temperature: "explosive", title: "Big band bot", tempo: "168 BPM · B♭ major",
    text: "Fast swing: a saxophone tune that shouts an octave higher every fourth bar, a walking bass, a swung ride, piano stabs.",
    code: `// Theme E3. Big band bot
setcpm(42)
stack(
  n("<[4 ~ [5 4] 2] [~ 0 [1 2] 4] [6 [5 4] 2 ~] [5 4 [3 2] 1]>".lastOf(4, x => x.add(7)))
    .scale("Bb3:major").s("sax").gain(.5).clip(.9),
  note("<[a#1 d2 f2 a2] [g2 f2 d2 a#1] [c2 d#2 g2 a2] [f2 d#2 d2 c2]>").s("sawtooth")
    .lpf(400).decay(.2).sustain(.3).gain(.55),
  chord("<Bb^7 Gm7 Cm7 F7>").voicing().struct("x [~ ~ x] ~ ~").s("steinway").clip(.4).gain(.45),
  s("hihat [hihat ~ hihat] hihat [hihat ~ hihat]").n(8).gain(.35),
  s("bassdrum1*4").gain(.35),
  s("~ ~ ~ [~ ~ snare_low]").gain(.4)
).postgain(0.78)`,
  },
  {
    id: "f1", temperature: "fun", title: "8-bit hello", tempo: "140 BPM · C major",
    text: "Chiptune: fast pulse-wave arpeggios, a crushed square lead, a triangle bass, drums made of white noise.",
    code: `// Theme F1. 8-bit hello
setcpm(35)
stack(
  n("[0 1 2 3]*4").chord("<C Am F G>").voicing().s("pulse").decay(.08).sustain(0).gain(.25),
  n("<[0 ~ 2 4 ~ 7 ~ 4] [5 ~ 4 2 ~ 4 ~ ~] [3 ~ 2 0 ~ 2 ~ 4] [1 ~ ~ 2 4 ~ ~ ~]>")
    .scale("C5:major").s("square").decay(.15).sustain(.6).crush(6).gain(.3),
  note("<c2 a1 f1 g1>").struct("x x ~ x x ~ x ~").s("triangle").gain(.6),
  s("sbd ~ ~ ~ sbd ~ ~ ~").gain(.8),
  s("white").struct("~ ~ x ~").decay(.15).sustain(0).lpf(3000).gain(.4),
  s("white").struct("~ x ~ x ~ x ~ x").decay(.04).sustain(0).hpf(6000).gain(.3)
).postgain(0.53)`,
  },
  {
    id: "f2", temperature: "fun", title: "Seven steps", tempo: "7/8 · E mixolydian",
    text: "A bar of seven beats, 2 + 2 + 3, like a robot with an odd stride: toms, claves, a marimba riff that moves, a recorder tune.",
    code: `// Theme F2. Seven steps
setcpm(36)
stack(
  s("tom_stick ~ tom_stick ~ tom2_stick ~ ~").gain(.6),
  s("bassdrum1 ~ ~ ~ bassdrum1 ~ ~").gain(.8),
  s("clave*7").gain(".5 .2 .4 .2 .4 .2 .2"),
  n("0 2 4 2 5 4 2".add("<0 3 -2 4>")).scale("E4:mixolydian").s("marimba").gain(.6),
  n("<[4 ~ ~ 3 ~ 1 ~] [6 ~ 4 ~ ~ ~ ~] [2 ~ 1 ~ 0 ~ ~] [1 ~ 3 ~ 4 ~ ~]>")
    .scale("E5:mixolydian").s("recorder_soprano_sus").gain(.4).room(.3).orbit(2),
  note("<e2 a2 d2 b1>").struct("x ~ ~ x ~ x ~").s("triangle").gain(.6)
).postgain(0.89)`,
  },
  {
    id: "f3", temperature: "fun", title: "Spelling song", tempo: "100 BPM · D major",
    text: "The letters of STEPWISE read as steps of a scale (S 3, T 4, E 5, P 0, W 7, I 1), backwards every fourth bar, on vibraphone and harp.",
    code: `// Theme F3. Spelling song: S T E P W I S E, each letter a step of the scale
setcpm(25)
stack(
  n("3 4 5 0 7 1 3 5").lastOf(4, x => x.rev()).scale("D4:major")
    .s("vibraphone").gain(.6).room(.3).orbit(2),
  n("3 4 5 0 7 1 3 5").slow(2).scale("D3:major").s("harp").gain(.4),
  note("<d2 b1 g1 a1>").struct("x ~ x ~ x ~ x x").s("triangle").gain(.65),
  s("bassdrum1 ~ ~ ~ bassdrum1 ~ bassdrum1 ~").gain(.8),
  s("~ clap ~ clap").gain(.45),
  s("shaker_large*8").gain(.15)
).postgain(0.66)`,
  },
];
