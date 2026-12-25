// The files that the licence takes as a photo. The browser is replaced by one that says how large a
// picture is, and which are opened: the real ones read real files in e2e/licence-photo.spec.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HEAVIEST_FILE, MOST_POINTS, readPhoto } from './photo-file.ts';

/** The first bytes of a file of each format, as its specification gives them. */
const STARTS = {
	jpeg: [0xff, 0xd8, 0xff, 0xe0],
	png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
	webp: [0x52, 0x49, 0x46, 0x46, 0x24, 0x01, 0, 0, 0x57, 0x45, 0x42, 0x50]
};

/** A file that starts with these bytes, of `weight` bytes in all. */
function fileOf(start: readonly number[], weight = 100): Blob {
	return new Blob([Uint8Array.from(start), new Uint8Array(weight - start.length)]);
}

/** The size of the picture that the browser finds in a file; none in one that it can't read. */
let size: { width: number; height: number } | undefined;

/** An image of the page, which reads the size of a file when it is given its address. */
class PageImage {
	naturalWidth = 0;
	naturalHeight = 0;
	onload = () => {};
	onerror = () => {};

	set src(_address: string) {
		queueMicrotask(() => {
			if (!size) {
				this.onerror();
				return;
			}
			this.naturalWidth = size.width;
			this.naturalHeight = size.height;
			this.onload();
		});
	}
}

const photo = { width: 40, height: 30, close: () => {} };
const open = vi.fn<(file: Blob) => Promise<ImageBitmap>>();

beforeEach(() => {
	size = { width: 40, height: 30 };
	open.mockResolvedValue(photo);
	vi.stubGlobal('Image', PageImage);
	vi.stubGlobal('createImageBitmap', open);
	vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:photo');
	vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
});

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('a file chosen as a photo', () => {
	it.each(Object.entries(STARTS))('is opened when it is a %s, by its content', async (_, start) => {
		await expect(readPhoto(fileOf(start))).resolves.toEqual({ photo });
	});

	it.each([
		['a text', [...new TextEncoder().encode('forward()\n')]],
		['nothing', []],
		['a GIF', [...new TextEncoder().encode('GIF89a')]],
		['a drawing in SVG', [...new TextEncoder().encode('<svg xmlns=')]],
		['a sound in the same container as a WebP', [...new TextEncoder().encode('RIFF....WAVE')]]
	])('is refused when it is %s, whatever its name says', async (_, start) => {
		await expect(readPhoto(fileOf(start))).resolves.toEqual({ problem: 'unreadable' });
		expect(open).not.toHaveBeenCalled();
	});

	it('is refused past its heaviest weight, before the browser reads it', async () => {
		await expect(readPhoto(fileOf(STARTS.jpeg, HEAVIEST_FILE))).resolves.toEqual({ photo });
		open.mockClear();
		const heavier = fileOf(STARTS.jpeg, HEAVIEST_FILE + 1);
		await expect(readPhoto(heavier)).resolves.toEqual({ problem: 'too-large' });
		expect(open).not.toHaveBeenCalled();
	});

	it('is refused past its largest picture, which is never opened', async () => {
		size = { width: MOST_POINTS / 5000, height: 5000 };
		await expect(readPhoto(fileOf(STARTS.png))).resolves.toEqual({ photo });
		open.mockClear();
		size = { width: MOST_POINTS / 5000 + 1, height: 5000 };
		await expect(readPhoto(fileOf(STARTS.png))).resolves.toEqual({ problem: 'too-large' });
		expect(open).not.toHaveBeenCalled();
	});

	it('is refused when the browser finds no picture in it, or can’t open the one it found', async () => {
		size = undefined;
		await expect(readPhoto(fileOf(STARTS.png))).resolves.toEqual({ problem: 'unreadable' });
		size = { width: 40, height: 30 };
		open.mockRejectedValue(new DOMException('cut short', 'InvalidStateError'));
		await expect(readPhoto(fileOf(STARTS.png))).resolves.toEqual({ problem: 'unreadable' });
	});

	it('is refused when the system doesn’t let the browser read it', async () => {
		const file = fileOf(STARTS.jpeg);
		const refusal = new DOMException('no right to read it', 'NotReadableError');
		vi.spyOn(Blob.prototype, 'arrayBuffer').mockRejectedValueOnce(refusal);
		await expect(readPhoto(file)).resolves.toEqual({ problem: 'unreadable' });
		expect(open).not.toHaveBeenCalled();
	});

	it('leaves no address of the file behind it', async () => {
		const revoke = vi.spyOn(URL, 'revokeObjectURL');
		await readPhoto(fileOf(STARTS.png));
		size = undefined;
		await readPhoto(fileOf(STARTS.png));
		expect(revoke.mock.calls).toEqual([['blob:photo'], ['blob:photo']]);
	});
});
