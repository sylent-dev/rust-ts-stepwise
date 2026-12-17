// Exports the tracks of the music workshop (those with a `file` in theme-variants.js and
// calm-variants.js) to tracks/, as MP3, from the repository root:
//
//     node docs/mockups/music/export-tracks.mjs [file]
//
// It needs the Chromium of Playwright (the one of the end-to-end tests of web/), ffmpeg and python3,
// and the network: the page loads Strudel and its samples.
//
// Each track loops without a seam. Strudel renders it from 4 bars before its second turn to 2 bars
// after, so that the echoes of its end are heard over its start. The two turns are never the same to
// the sample (a supersaw starts each note at a random phase): the first moments of the turn are
// blended with those of the next one, so that its end runs into its start. The file then goes on for
// one second into its own start: a player loops exactly one turn (LENGTH bars, see `loop` in the
// report) from any point of that second, whatever silence its decoder leaves before an MP3.

import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const ROOT = join(HERE, '../../..');
const { chromium } = createRequire(join(ROOT, 'web/package.json'))('@playwright/test');

const PORT = 8799;
const RATE = 44100;
const CHANNELS = 2;
const LENGTH = 64; // bars in a turn
const BEFORE = 4; // bars rendered before it
const AFTER = 2; // bars rendered after it
const BLEND = 0.03; // seconds
const TAIL = 1; // seconds
const BITRATE = '160k';

function ffmpeg(args, input) {
	const { status, stdout, stderr } = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', ...args], { input, maxBuffer: 2 ** 30 });
	if (status !== 0) throw new Error(`ffmpeg: ${stderr}`);
	return stdout;
}

/** One turn of the samples rendered, its end running into its start, then its first second again. */
function seamless(samples, barsPerSecond) {
	const frames = (seconds) => Math.round(seconds * RATE);
	const start = frames(BEFORE / barsPerSecond) * CHANNELS;
	const turn = frames(LENGTH / barsPerSecond) * CHANNELS;
	const blend = frames(BLEND) * CHANNELS;
	const tail = frames(TAIL) * CHANNELS;
	if (samples.length < start + turn + blend) throw new Error('the render is too short');
	const out = new Float32Array(turn + tail);
	out.set(samples.subarray(start, start + turn));
	for (let i = 0; i < blend; i += 1) {
		const share = i / blend;
		out[i] = samples[start + i] * share + samples[start + turn + i] * (1 - share);
	}
	out.copyWithin(turn, 0, tail);
	return { out, seconds: turn / CHANNELS / RATE };
}

/** Waits until the server of the mock-ups answers, 5 seconds at most. */
async function answers(url) {
	for (let tries = 0; tries < 50; tries += 1) {
		if (await fetch(url).then(({ ok }) => ok, () => false)) return;
		await new Promise((resolve) => setTimeout(resolve, 100));
	}
	throw new Error(`no answer from ${url}`);
}

const PAGE = `http://127.0.0.1:${PORT}/docs/mockups/music.html`;
const work = mkdtempSync(join(tmpdir(), 'stepwise-music-'));
const server = spawn('python3', [join(ROOT, 'docs/mockups/serve.py'), String(PORT)], { cwd: ROOT, stdio: 'ignore' });
let browser;
try {
	await answers(PAGE);
	browser = await chromium.launch();
	const page = await browser.newPage();
	page.on('response', (response) => {
		if (response.status() >= 400) console.error(`${response.status()} ${response.url()}`);
	});
	page.on('requestfailed', (request) => console.error(`failed ${request.url()}`));
	await page.goto(PAGE);
	await page.waitForFunction(() => window.workshopReady && typeof window.renderPatternAudio === 'function');
	await page.evaluate(() => window.workshopReady);
	const tracks = await page.evaluate(() => Object.values(TRACKS).flatMap(({ variants }) => variants.filter(({ file }) => file).map(({ file, title, code }) => ({ file, title, code }))));
	mkdirSync(join(HERE, 'tracks'), { recursive: true });
	for (const { file, title, code } of tracks) {
		if (process.argv[2] && process.argv[2] !== file) continue;
		// A render plays no sample that isn't loaded yet: a first one, rough, loads them all.
		const render = async (begin, end, rate) => {
			const download = page.waitForEvent('download', { timeout: 600_000 });
			const barsPerSecond = await page.evaluate(async ([code, begin, end, rate]) => {
				const { repl } = document.querySelector('strudel-editor').editor;
				const pattern = await repl.evaluate(code, false);
				await window.renderPatternAudio(pattern, repl.scheduler.cps, begin, end, rate, 256, false, 'track');
				return repl.scheduler.cps;
			}, [code, begin, end, rate]);
			const wav = join(work, 'track.wav');
			await (await download).saveAs(wav);
			return { wav, barsPerSecond };
		};
		await render(0, LENGTH, 8000);
		const { wav, barsPerSecond } = await render(LENGTH - BEFORE, 2 * LENGTH + AFTER, RATE);
		const raw = ffmpeg(['-i', wav, '-f', 'f32le', '-ar', String(RATE), '-ac', String(CHANNELS), '-']);
		const samples = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
		const { out, seconds } = seamless(samples, barsPerSecond);
		const pcm = join(work, 'track.f32');
		writeFileSync(pcm, new Uint8Array(out.buffer));
		const mp3 = join(HERE, 'tracks', file);
		ffmpeg(['-y', '-f', 'f32le', '-ar', String(RATE), '-ac', String(CHANNELS), '-i', pcm, '-codec:a', 'libmp3lame', '-b:a', BITRATE, '-metadata', `title=${title}`, '-metadata', 'album=Stepwise', mp3]);
		console.log(`${file}: ${(statSync(mp3).size / 1e6).toFixed(2)} MB, loop ${seconds.toFixed(5)} s, rendered ${(samples.length / CHANNELS / RATE).toFixed(2)} s`);
	}
} finally {
	await browser?.close();
	server.kill();
	rmSync(work, { recursive: true });
}
