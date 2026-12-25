// A file that the learner chooses as their photo (see Robot driving licence in specs.md): checked,
// then opened as a picture. The browser opens any picture whole, whatever its size: 22,000 pixels a
// side, which a file of 1.4 MB may hold, take about 2 GB. So a file is refused by its first bytes, its
// weight, then the size that the browser reads at its start, before it is opened.

/** Why a file isn't taken: it isn't a photo that the browser can open, or it is too large. */
export type FileProblem = 'unreadable' | 'too-large';

/** The photo of a file, or why there is none. */
export type ReadPhoto =
	| { readonly photo: ImageBitmap; readonly problem?: undefined }
	| { readonly photo?: undefined; readonly problem: FileProblem };

/** The formats that a photo may have, as the window of the system that chooses a file filters them. */
export const PHOTO_TYPES = 'image/jpeg,image/png,image/webp';

/** The heaviest file, in bytes: a photo of a phone weighs from 3 to 10 MB. */
export const HEAVIEST_FILE = 25_000_000;

/** The largest picture, in points: a phone said to be of 50 megapixels takes up to 8192 × 6144. */
export const MOST_POINTS = 51_000_000;

/** How a JPEG and a PNG start, each byte as the character of its number. */
const JPEG_START = '\xff\xd8\xff';
const PNG_START = '\x89PNG\r\n\x1a\n';

/** How a WebP starts: two words, the size of the file between them. */
const WEBP_START = { first: 'RIFF', second: 'WEBP', secondAt: 8 };

/** How many bytes tell the format. */
const START_LENGTH = 12;

/** Reads the photo of a file. */
export async function readPhoto(file: Blob): Promise<ReadPhoto> {
	// The system may refuse to give it: moved or taken away since, or without the right to read it.
	const isPhoto = await startsAsPhoto(file).catch(() => false);
	if (!isPhoto) return { problem: 'unreadable' };
	if (file.size > HEAVIEST_FILE) return { problem: 'too-large' };
	const points = await pointsOf(file);
	if (points === 0) return { problem: 'unreadable' };
	if (points > MOST_POINTS) return { problem: 'too-large' };
	// Turned as the camera says, and without its place nor its date: only its points are kept.
	const photo = await createImageBitmap(file).catch(() => undefined);
	return photo ? { photo } : { problem: 'unreadable' };
}

/** Whether a file is a JPEG, a PNG or a WebP by its content: its name and its type say nothing sure. */
async function startsAsPhoto(file: Blob): Promise<boolean> {
	const bytes = new Uint8Array(await file.slice(0, START_LENGTH).arrayBuffer());
	const start = String.fromCharCode(...bytes);
	const { first, second, secondAt } = WEBP_START;
	const isWebp = start.startsWith(first) && start.startsWith(second, secondAt);
	return start.startsWith(JPEG_START) || start.startsWith(PNG_START) || isWebp;
}

/**
 * How many points the picture of a file has, none when it has no picture to read. An image that
 * the page doesn't draw is never opened whole: the browser reads its size, and waits.
 */
async function pointsOf(file: Blob): Promise<number> {
	const image = new Image();
	const address = URL.createObjectURL(file);
	try {
		await new Promise((resolve, reject) => {
			image.onload = resolve;
			image.onerror = reject;
			image.src = address;
		});
		return image.naturalWidth * image.naturalHeight;
	} catch {
		return 0;
	} finally {
		URL.revokeObjectURL(address);
	}
}
