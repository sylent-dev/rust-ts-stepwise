// The photo of a learner as pictures: in its frame, as they placed it, then drawn again as a manga
// (manga.ts). It never leaves the page (see Robot driving licence in specs.md).

import { PHOTO_FRAME } from './card-drawing.ts';
import { cardColors } from './card-parts.ts';
import { photoBox, type PhotoPlace } from './photo-place.ts';
import type { Picture } from './picture.ts';

/** How many points of the picture a unit of the card takes: about what 300 dots per inch print. */
const POINTS_PER_UNIT = 3;

/** The picture of the frame. */
const PICTURE = {
	width: PHOTO_FRAME.width * POINTS_PER_UNIT,
	height: PHOTO_FRAME.height * POINTS_PER_UNIT
};

/** A picture to draw on, of the size of the frame, and its pen. */
function newPicture(): { canvas: HTMLCanvasElement; pen: CanvasRenderingContext2D } {
	const canvas = document.createElement('canvas');
	canvas.width = PICTURE.width;
	canvas.height = PICTURE.height;
	// Read once drawn, as the sheet (licence-file.ts).
	const pen = canvas.getContext('2d', { willReadFrequently: true });
	if (!pen) throw new Error('licence: no canvas to draw the photo on');
	return { canvas, pen };
}

/** What the frame shows of a photo placed there, on the white of the card for one with holes. */
export function framedPhoto(photo: ImageBitmap, place: PhotoPlace): HTMLCanvasElement {
	const { canvas, pen } = newPicture();
	pen.fillStyle = cardColors().card;
	pen.fillRect(0, 0, canvas.width, canvas.height);
	pen.imageSmoothingQuality = 'high';
	const { left, top, width, height } = photoBox(photo, PICTURE, place);
	pen.drawImage(photo, left, top, width, height);
	return canvas;
}

/**
 * Draws what the frame shows again as a manga, in the ink of the card; nothing once `signal` stops
 * it. It takes a second or more on a slow computer, so another thread does it, one for each drawing:
 * to stop it is to end its thread, and the page never freezes under the pointer that moves the photo.
 */
export async function drawnAsManga(
	framed: HTMLCanvasElement,
	signal: AbortSignal
): Promise<HTMLCanvasElement | undefined> {
	const { width, height } = framed;
	const points = framed.getContext('2d')?.getImageData(0, 0, width, height);
	if (!points) throw new Error('licence: the photo has no points to read');
	const ink = await inkFromThread(points, signal);
	return ink && inkedPicture(ink);
}

/** The ink of each point of a photo, from a thread of its own; nothing once `signal` stops it. */
function inkFromThread(
	{ width, height, data }: Picture,
	signal: AbortSignal
): Promise<Uint8ClampedArray | undefined> {
	const worker = new Worker(new URL('./manga-worker.ts', import.meta.url), { type: 'module' });
	const answer = new Promise<Uint8ClampedArray | undefined>((resolve, reject) => {
		worker.addEventListener('message', ({ data: ink }: MessageEvent<Uint8ClampedArray>) => {
			resolve(ink);
		});
		worker.addEventListener('error', (event) => {
			// A thread whose file can't load says so with an event without a message, whatever its type.
			const cause = event instanceof ErrorEvent ? event.message : 'its thread could not load';
			reject(new Error(`licence: the photo could not be drawn: ${cause}`));
		});
		signal.addEventListener('abort', () => {
			resolve(undefined);
		});
	});
	const photo: Picture = { width, height, data };
	worker.postMessage(photo, [data.buffer]);
	return answer.finally(() => {
		worker.terminate();
	});
}

/** The picture of an ink, in the color of the card, on nothing: its frame shows between its lines. */
function inkedPicture(ink: Uint8ClampedArray): HTMLCanvasElement {
	const { canvas, pen } = newPicture();
	const points = pen.createImageData(canvas.width, canvas.height);
	for (const [point, opacity] of ink.entries()) points.data[4 * point + 3] = opacity;
	pen.putImageData(points, 0, 0);
	pen.globalCompositeOperation = 'source-in';
	pen.fillStyle = cardColors().ink;
	pen.fillRect(0, 0, canvas.width, canvas.height);
	return canvas;
}
