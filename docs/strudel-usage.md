# Strudel usage

The music of Stepwise (see [Music](../specs.md#music) in the specifications) is written in [Strudel](https://strudel.cc), live coding of music in the browser, then exported as files. The application ships the files alone, never Strudel. Terms checked on 2026-12-13 and 2026-12-17.

## Where Strudel is used

- The workshop, [`docs/mockups/music.html`](mockups/music.html), loads its editor in the page: `@strudel/repl`, pinned to 1.4.0, from unpkg. Nothing of it is copied into the repository.
- The scores are the `code` of the tracks in `docs/mockups/music/theme-variants.js` and `calm-variants.js`: they can be played again in the workshop, or pasted into strudel.cc as long as the samples of its own copy of VCSL load.

## Licenses

| What | License | What it means here |
|---|---|---|
| Strudel | AGPL-3.0-or-later (`package.json` of `@strudel/repl` 1.4.0) | It covers the program, which the workshop loads from its publisher, not the sound that a score renders. |
| Its synthesizers (sine, square, triangle, sawtooth, supersaw, pulse, sbd, noises) | Part of Strudel, computed, without a recording | Free to use in a track. |
| VCSL, the Versilian Community Sample Library | [CC0 1.0](https://github.com/sgossner/VCSL/blob/master/LICENSE) | Free to use, change and publish, without a credit. This note gives it as a kindness. |

Only these two sources of sound are allowed (the owner, 2026-12-14). The editor loads others by default, never to be used in a track:

- the Salamander piano, also behind `.piano()`: CC BY, a credit to give wherever the music is heard;
- the mridangam: CC BY-SA, which would apply to the track;
- the drum machines, Dirt-Samples, EmuSP12 and the General MIDI sounds (`gm_*`): no clear license for every file.

The two tracks use the synthesizers, and `hihat` and `snare_modern` of VCSL.

A track may take the style of a music the owner likes (a genre, a tempo, a kind of sound), never its tune, its riff or a piece of its recording.

## Exporting a track

From the repository root, with ffmpeg, python3 and the Chromium of Playwright (`npx playwright install --only-shell chromium` in `web/`):

```sh
node docs/mockups/music/export-tracks.mjs [neon-workshop.mp3]
```

It renders each track with Strudel's own offline render and writes it to `docs/mockups/music/tracks/`, in MP3 at 160 kbit/s. To know:

- **The loop**: a file holds one turn of 64 bars, its end blended into its start, then goes on for one second into its own start. A player loops exactly one turn (64 bars at the tempo of the track: 130.16949 s for *Neon workshop*, 128 s for *Engines idling*) from any point of that second, whatever silence its decoder leaves before an MP3.
- **The loudness**: the `.postgain(…)` that ends a score brings its full beat to −20 LUFS, the same for both tracks. Measure it with `ffmpeg -i <file> -af ebur128=peak=true -f null -` after a change. The level in the application is a gain of the player, never written in the file.
- **VCSL comes from jsDelivr** in the workshop, at fixed commits: GitHub sends some of its files with a header that Chromium refuses, when their path has a comma.
- A supersaw starts each note at a random phase: two exports are never the same to the byte, but sound the same.

## Risks

- **The workshop needs the network** and three services (unpkg, jsDelivr, GitHub): if one closes, the scores no longer play there. The MP3 files stay, and so do the scores, as text; Strudel can be installed from its source.
- **The size**: the two files weigh 5.2 MB, against about 2 MB for a first visit without music, under the soft limit of 100 GB a month (see [GitHub Pages usage](github-pages-usage.md)): about 14,000 first visits a month if every learner turned the music on. They are loaded only once it is on, which it isn't by default.
- **Safari** was not tried: its test waits for the first release. MP3 was chosen for it, since it reads Ogg Opus badly.
