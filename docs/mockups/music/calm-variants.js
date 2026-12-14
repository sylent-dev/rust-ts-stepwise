// The calm music of the level screen and of the sandbox (step 28a): it plays while the learner
// reads and thinks. The owner set aside the first twelve variants on 2026-12-14 (lo-fi, ambient
// pads, kalimba, minimalism, organ, harps, drones, underwater, tape, music box, random walk, a
// counting loop) and asked for flutes in the style of a fantasy adventure game, liquid drum and
// bass, and a smooth, soft synthwave. The tunes are written here: a style, never the tune of a game.
// Only the synthesizers of Strudel and the samples of VCSL (CC0), never another bank (see Music in
// specs.md).

const CALM_VARIANTS = [
  {
    id: "f1", group: "flute", title: "Village at dawn", tempo: "6/8 · G mixolydian",
    text: "A soprano recorder over a folk harp, in six beats, a frame drum on the first and the fourth.",
    code: `// Calm F1. Village at dawn
setcpm(30)
stack(
  n("<[4 ~ 5 4 ~ 2] [1 ~ 2 0 ~ ~] [4 ~ 5 7 ~ 5] [4 ~ ~ ~ ~ ~]>").scale("G4:mixolydian")
    .s("recorder_soprano_sus").vib(5).vibmod(.08).clip(.95).gain(.5).room(.4).orbit(2),
  n("0 2 4 2 4 2").chord("<G F G [C D]>").voicing().s("folkharp").gain(.35).room(.4).orbit(2),
  note("<g1 f1 g1 [c2 d2]>").s("harp").gain(.35),
  s("framedrum ~ ~ framedrum:3 ~ ~").gain(.3)
).postgain(1.91)`,
  },
  {
    id: "f2", group: "flute", title: "Forest path", tempo: "90 BPM · D dorian",
    text: "An ocarina tune over eight bars, a plucked psaltery, a soft sine bass, a hand drum and a light tambourine.",
    code: `// Calm F2. Forest path
setcpm(22.5)
stack(
  n("<[0 ~ 2 3] [4 ~ ~ 2] [3 ~ 2 0] [1 ~ ~ ~] [0 ~ 2 3] [4 ~ 6 4] [3 2 0 ~] [0 ~ ~ ~]>")
    .scale("D4:dorian").s("ocarina_vib").clip(.95).gain(.5).room(.4).orbit(2),
  n("0 2 4 2 0 2 4 2").chord("<Dm7 C Dm7 [G C]>").voicing().s("psaltery_pluck")
    .gain(.3).room(.4).orbit(2),
  note("<d2 c2 d2 [g1 c2]>").s("sine").attack(.2).release(1).gain(.45),
  s("darbuka ~ ~ darbuka:4 ~ darbuka:4 ~ ~").gain(.25),
  s("~ tambourine2 ~ tambourine2").gain(.1)
).postgain(0.86)`,
  },
  {
    id: "f3", group: "flute", title: "Old library", tempo: "no beat · A minor",
    text: "A tenor recorder, slow, over a low bass recorder and a harp that plays its chords one note at a time.",
    code: `// Calm F3. Old library
setcpm(15)
stack(
  n("<[4 ~ 3 2] [0 ~ ~ ~] [2 ~ 3 4] [3 ~ ~ ~] [4 ~ 5 4] [2 ~ ~ 0] [1 ~ 2 3] [2 ~ ~ ~]>")
    .scale("A3:minor").s("recorder_tenor_vib").attack(.1).clip(.95).gain(.45)
    .room(.6).size(5).orbit(2),
  note("<a2 f2 c3 e2>").s("recorder_bass_sus").attack(.5).release(1).gain(.25),
  n("0 1 2 3").chord("<Am F C E>").voicing().s("harp").gain(.3).room(.6).size(5).orbit(2)
).postgain(5.25)`,
  },
  {
    id: "f4", group: "flute", title: "Market by the river", tempo: "96 BPM · E dorian",
    text: "A staccato recorder that skips along, a strummed stick dulcimer, a harp bass, bongos and a shaker.",
    code: `// Calm F4. Market by the river
setcpm(24)
stack(
  n("<[0 2 4 2] [3 ~ 1 ~] [0 2 4 7] [6 ~ ~ ~] [4 3 2 3] [4 ~ 2 ~] [1 2 3 1] [0 ~ ~ ~]>")
    .scale("E4:dorian").s("recorder_soprano_stacc").gain(.4).room(.3).orbit(2),
  n("0 1 2 1").chord("<Em D Em [C D]>").voicing().s("strumstick").gain(.35),
  note("<e2 d2 e2 [c2 d2]>").struct("x ~ x ~").s("harp").gain(.35),
  s("bongo ~ bongo:3 bongo, ~ shaker_small ~ shaker_small").gain(.18)
).postgain(5.19)`,
  },
  {
    id: "f5", group: "flute", title: "Mountain wind", tempo: "no beat · D minor pentatonic",
    text: "An ocarina calls, an alto recorder answers from the other side, a harp holds open fifths, the wind passes.",
    code: `// Calm F5. Mountain wind
setcpm(14)
stack(
  n("<[2 ~ 4 ~] ~ [3 ~ 2 0] ~>").scale("D4:minor:pentatonic").s("ocarina")
    .clip(.95).pan(.35).gain(.45).room(.7).size(6).orbit(2),
  n("<~ [4 ~ 3 ~] ~ [2 ~ 0 ~]>").scale("D4:minor:pentatonic").s("recorder_alto_sus")
    .clip(.95).pan(.65).gain(.4).room(.7).size(6).orbit(2),
  note("<[d2,a2] [d2,a2] [c2,g2] [a#1,f2]>").s("harp").gain(.3).room(.7).size(6).orbit(2),
  s("pink").lpf(sine.range(300, 1200).slow(8)).gain(sine.range(.02, .06).slow(6))
).postgain(1.26)`,
  },
  {
    id: "d1", group: "liquid", title: "Liquid hour", tempo: "174 BPM · C major",
    text: "Liquid drum and bass, soft: a rolling break kept low, a deep sub, electric piano chords, a pad behind, two bars a chord.",
    code: `// Calm D1. Liquid hour
setcpm(43.5)
stack(
  chord("<Dm7 G7sus C^7 A7sus>").slow(2).voicing().s("fmpiano")
    .struct("x ~ ~ x ~ ~ x ~ ~ ~ x ~ ~ ~ ~ ~").lpf(2000).gain(.35).room(.5).size(4).orbit(2),
  chord("<Dm7 G7sus C^7 A7sus>").slow(2).voicing().s("triangle").attack(1).release(2)
    .lpf(1200).gain(.15).room(.5).size(4).orbit(2),
  note("<d2 g1 c2 a1>").slow(2).s("sine").attack(.05).release(.5).gain(.55),
  s("bassdrum1 ~ ~ ~ ~ ~ ~ ~ ~ ~ bassdrum1 ~ ~ ~ ~ ~").lpf(2000).gain(.55),
  s("~ ~ ~ ~ snare_rim ~ ~ ~ ~ ~ ~ ~ snare_rim ~ ~ [~ snare_rim]").gain(.35),
  s("hihat*16").n(6).gain("[.12 .05 .08 .05]*4"),
  s("shaker_small*8").gain(.05)
).postgain(0.60)`,
  },
  {
    id: "d2", group: "liquid", title: "Rain on the circuit", tempo: "172 BPM · F major",
    text: "Liquid drum and bass under a recorder that holds long notes, a soft supersaw pad, a sub, a light rain of noise.",
    code: `// Calm D2. Rain on the circuit
setcpm(43)
stack(
  n("<[4 ~ ~ ~ 3 ~ ~ ~] [2 ~ ~ ~ ~ ~ ~ ~] [4 ~ ~ ~ 5 ~ 4 ~] [3 ~ ~ ~ ~ ~ ~ ~]>").slow(2)
    .scale("F4:major").s("recorder_alto_vib").attack(.1).clip(.98).gain(.4)
    .room(.6).size(5).orbit(2),
  chord("<F^7 Em7 Dm7 C^7>").slow(2).voicing().s("supersaw").attack(.8).release(1.5)
    .lpf(900).gain(.15).room(.6).size(5).orbit(2),
  note("<f2 e2 d2 c2>").slow(2).struct("x ~ ~ ~ ~ ~ ~ ~ ~ ~ x ~ ~ ~ ~ ~").s("sine").release(.6).gain(.55),
  s("bassdrum1 ~ ~ ~ ~ ~ ~ ~ ~ ~ bassdrum1 ~ ~ ~ ~ ~").lpf(2000).gain(.5),
  s("~ ~ ~ ~ snare_low ~ ~ ~ ~ ~ ~ ~ snare_low ~ ~ ~").gain(.3),
  s("hihat*16").n(6).gain("[.1 .04 .07 .04]*4"),
  s("pink").hpf(3000).gain(.03)
).postgain(1.01)`,
  },
  {
    id: "d3", group: "liquid", title: "Deep current", tempo: "174 BPM · A minor",
    text: "A rolling break far away, a sub that breathes, a pad that barely moves, chimes at random in the mist, the hum of a current.",
    code: `// Calm D3. Deep current
setcpm(43.5)
stack(
  s("bassdrum1 ~ ~ ~ ~ ~ ~ ~ ~ ~ bassdrum1 ~ ~ ~ ~ ~").lpf(1500).gain(.5),
  s("~ ~ ~ ~ snare_rim ~ ~ [~ snare_rim] ~ ~ ~ ~ snare_rim ~ ~ ~").gain(.3),
  s("hihat*16").n(6).degradeBy(.2).gain("[.1 .04 .07 .04]*4"),
  note("<a1 a1 f1 g1>").slow(2).s("sine").attack(.3).release(1).gain(.55),
  chord("<Am7 Am7 F^7 G7sus>").slow(2).voicing().s("triangle").attack(2).release(3)
    .lpf(1000).gain(.15).room(.8).size(6).orbit(2),
  n(irand(8).segment(4)).scale("A4:minor:pentatonic").s("handchimes").degradeBy(.5)
    .gain(.2).room(.8).size(6).orbit(2),
  s("brown").lpf(500).gain(sine.range(.02, .05).slow(8))
).postgain(0.80)`,
  },
  {
    id: "s1", group: "smooth", title: "Neon dusk", tempo: "84 BPM · A minor",
    text: "Neon workshop slowed down and softened for the levels: the same chords on slow pads, a triangle arpeggio with an echo, a soft kick in half time.",
    code: `// Calm S1. Neon dusk
setcpm(21)
stack(
  chord("<Am F C G>").voicing().s("supersaw").attack(1).release(1.5)
    .lpf(1000).gain(.25).room(.6).size(5).orbit(2),
  n("0 1 2 3 4 3 2 1").chord("<Am F C G>").voicing().s("triangle")
    .attack(.01).decay(.3).sustain(0).gain(.35).delay(.3).delaytime(.36).delayfeedback(.4).orbit(3),
  note("<a1 f1 c2 g1>").struct("x ~ ~ x ~ ~ x ~").s("sawtooth").lpf(300).decay(.3).sustain(.4).gain(.4),
  s("sbd ~ ~ ~ sbd ~ ~ ~").decay(.4).gain(.55),
  s("~ ~ snare_rim ~").gain(.2),
  s("hihat*8").n(3).gain(".1 .05")
).postgain(0.72)`,
  },
  {
    id: "s2", group: "smooth", title: "Night highway", tempo: "90 BPM · D minor",
    text: "A smooth sawtooth bass, slow pads, a soft triangle lead that holds its notes with a vibrato and a long echo.",
    code: `// Calm S2. Night highway
setcpm(22.5)
stack(
  chord("<Dm7 Bb^7 F^7 C>").voicing().s("supersaw").attack(.8).release(1.5)
    .lpf(1100).gain(.22).room(.6).size(5).orbit(2),
  n("<[2 ~ ~ ~ 1 ~ ~ ~] [0 ~ ~ ~ ~ ~ ~ ~] [2 ~ ~ ~ 4 ~ 2 ~] [1 ~ ~ ~ ~ ~ ~ ~]>").scale("D4:minor")
    .s("triangle").vib(4).vibmod(.1).attack(.1).release(.8).gain(.3)
    .delay(.35).delaytime(.5).delayfeedback(.4).orbit(3),
  note("<d2 a#1 f1 c2>").struct("x ~ x ~ x ~ x ~").s("sawtooth").lpf(280).decay(.25).sustain(.5).gain(.45),
  s("sbd ~ ~ ~ ~ ~ sbd ~").decay(.4).gain(.5),
  s("~ ~ ~ ~ snare_rim ~ ~ ~").gain(.2),
  s("~ hihat ~ hihat ~ hihat ~ hihat").n(3).gain(.08)
).postgain(0.77)`,
  },
  {
    id: "s3", group: "smooth", title: "Neon flute", tempo: "80 BPM · C major",
    text: "Soft synthwave pads and a glassy sine arpeggio under an ocarina: the flutes and the synthesizers together.",
    code: `// Calm S3. Neon flute
setcpm(20)
stack(
  chord("<C^7 Am7 F^7 G7sus>").voicing().s("supersaw").attack(1).release(1.5)
    .lpf(900).gain(.2).room(.6).size(5).orbit(2),
  n("[0 2 1 3]*2").chord("<C^7 Am7 F^7 G7sus>").voicing().s("sine")
    .attack(.005).decay(.25).sustain(0).gain(.2).delay(.3).delaytime(.375).orbit(3),
  n("<[4 ~ ~ 2] [0 ~ ~ ~] [3 ~ 4 5] [4 ~ ~ ~]>").scale("C4:major").s("ocarina_vib")
    .clip(.95).gain(.45).room(.6).size(5).orbit(2),
  note("<c2 a1 f1 g1>").s("sine").attack(.1).release(.8).gain(.5),
  s("sbd ~ ~ ~ sbd ~ ~ ~").decay(.4).gain(.4),
  s("hihat*8").n(3).gain(.05)
).postgain(0.70)`,
  },
];
