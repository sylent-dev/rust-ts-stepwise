// The photo of the learner in the panel: what the card shows of it, and when. The drawings are
// replaced by objects that say what they are, since they need a page; those of a real one are read
// from the file downloaded (e2e/licence-photo.spec.ts).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChosenPhoto } from './chosen-photo.svelte.ts';
import { drawnAsManga, framedPhoto } from './photo-drawing.ts';
import { readPhoto } from './photo-file.ts';
import { FIRST_PLACE } from './photo-place.ts';

vi.mock('./photo-drawing.ts', () => ({ framedPhoto: vi.fn(), drawnAsManga: vi.fn() }));
vi.mock('./photo-file.ts', () => ({ readPhoto: vi.fn() }));

/** A canvas in name alone, told from another by its title. */
function canvas(title: string): HTMLCanvasElement {
	// eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- Node.js has no canvas, and nothing here draws on it.
	return { title } as HTMLCanvasElement;
}

/** A file, whose text is the name of its photo; a file named `text` holds none. */
const file = (name: string) => new Blob([name]);

/** The photos read so far, by their names, and how many times each was closed. */
const closed = new Map<string, number>();

/** A photo of this name, four times as wide as the frame of the card shows. */
function photoNamed(name: string): ImageBitmap {
	closed.set(name, 0);
	const close = () => void closed.set(name, (closed.get(name) ?? 0) + 1);
	return { width: 1000, height: 300, close };
}

/** Reads a file, whose text is the name of its photo. */
async function readNamed(blob: Blob): ReturnType<typeof readPhoto> {
	const name = await blob.text();
	return name === 'text' ? { problem: 'unreadable' } : { photo: photoNamed(name) };
}

const onfailure = vi.fn();

beforeEach(() => {
	vi.useFakeTimers();
	closed.clear();
	vi.mocked(readPhoto).mockImplementation(readNamed);
	vi.mocked(framedPhoto).mockImplementation(() => canvas('photo'));
	vi.mocked(drawnAsManga).mockImplementation((_, signal) =>
		Promise.resolve(signal.aborted ? undefined : canvas('manga'))
	);
});

afterEach(() => {
	vi.useRealTimers();
});

/** A photo already chosen, and drawn. */
async function chosenPhoto(): Promise<ChosenPhoto> {
	const photo = new ChosenPhoto(onfailure);
	await photo.choose(file('first'));
	await vi.runAllTimersAsync();
	return photo;
}

describe('the photo of the licence', () => {
	it('shows as it is at first, then as a manga once it rests', async () => {
		const photo = new ChosenPhoto(onfailure);
		expect(photo.shown).toBeUndefined();
		await photo.choose(file('first'));
		expect(photo.shown?.title).toBe('photo');
		expect(photo.place).toEqual(FIRST_PLACE);
		await vi.runAllTimersAsync();
		expect(photo.shown?.title).toBe('manga');
	});

	it('is drawn as a manga once, where it rests, however many times it moved', async () => {
		const photo = await chosenPhoto();
		const drawings = vi.mocked(drawnAsManga).mock.calls.length;
		for (const x of [-4, -8, -12]) {
			photo.move(FIRST_PLACE, { x, y: 0 });
			expect(photo.shown?.title).toBe('photo');
			await vi.advanceTimersByTimeAsync(20);
		}
		await vi.runAllTimersAsync();
		expect(photo.shown?.title).toBe('manga');
		expect(drawnAsManga).toHaveBeenCalledTimes(drawings + 1);
		expect(photo.place.x).toBeGreaterThan(FIRST_PLACE.x);
	});

	it('stops a drawing in progress when it moves again', async () => {
		const photo = await chosenPhoto();
		const signals: AbortSignal[] = [];
		vi.mocked(drawnAsManga).mockImplementation((_, signal) => {
			signals.push(signal);
			return new Promise((resolve) => {
				signal.addEventListener('abort', () => {
					resolve(undefined);
				});
			});
		});
		photo.enlarge(2);
		await vi.runAllTimersAsync();
		expect(signals.map(({ aborted }) => aborted)).toEqual([false]);
		photo.enlarge(3);
		expect(signals.map(({ aborted }) => aborted)).toEqual([true]);
		await vi.advanceTimersByTimeAsync(0);
		expect(photo.shown?.title).toBe('photo');
		expect(photo.place.zoom).toBe(3);
	});

	it('is waited for until it rests as a manga, moved again meanwhile or not', async () => {
		const photo = await chosenPhoto();
		photo.enlarge(2);
		let title: string | undefined;
		const waited = photo.rest().then(() => (title = photo.shown?.title));
		await vi.advanceTimersByTimeAsync(100);
		photo.enlarge(3);
		await vi.advanceTimersByTimeAsync(100);
		expect(title).toBeUndefined();
		await vi.runAllTimersAsync();
		await waited;
		expect(title).toBe('manga');
	});

	it('is waited for while its file is read', async () => {
		const photo = new ChosenPhoto(onfailure);
		void photo.choose(file('first'));
		let title: string | undefined;
		const waited = photo.rest().then(() => (title = photo.shown?.title));
		await vi.runAllTimersAsync();
		await waited;
		expect(title).toBe('manga');
	});

	it('is waited for while a file that is not a photo is read after it', async () => {
		const photo = await chosenPhoto();
		photo.enlarge(2);
		void photo.choose(file('text'));
		let title: string | undefined;
		const waited = photo.rest().then(() => (title = photo.shown?.title));
		await vi.runAllTimersAsync();
		await waited;
		expect(title).toBe('manga');
	});

	it('is not waited for without a photo', async () => {
		await expect(new ChosenPhoto(onfailure).rest()).resolves.toBeUndefined();
	});

	it('takes the place of the one before, from its first place, and the one before is let go', async () => {
		const photo = await chosenPhoto();
		photo.enlarge(3);
		await photo.choose(file('second'));
		expect(photo.place).toEqual(FIRST_PLACE);
		expect(closed).toEqual(
			new Map([
				['first', 1],
				['second', 0]
			])
		);
	});

	it('stays when a file gives no photo, which it says until the next one', async () => {
		const photo = await chosenPhoto();
		photo.enlarge(2);
		await photo.choose(file('text'));
		expect(photo.problem).toBe('unreadable');
		expect(photo.shown).toBeDefined();
		expect(photo.place.zoom).toBe(2);
		await photo.choose(file('second'));
		expect(photo.problem).toBeUndefined();
	});

	it('forgets why a file gave none once the learner tries another way, or takes the photo away', async () => {
		const photo = await chosenPhoto();
		const ways = ['forgetProblem', 'remove'] as const;
		for (const way of ways) {
			await photo.choose(file('text'));
			expect(photo.problem).toBe('unreadable');
			photo[way]();
			expect(photo.problem).toBeUndefined();
		}
	});

	it('is the one of the camera once it is put, a file still being read or not', async () => {
		const photo = await chosenPhoto();
		photo.enlarge(3);
		const reading = photo.choose(file('second'));
		photo.put(photoNamed('camera'));
		expect(photo.shown?.title).toBe('photo');
		expect(photo.place).toEqual(FIRST_PLACE);
		await reading;
		await vi.runAllTimersAsync();
		expect(photo.shown?.title).toBe('manga');
		expect(closed).toEqual(
			new Map([
				['first', 1],
				['second', 1],
				['camera', 0]
			])
		);
	});

	it('says it again of a second file in a row that gives no photo', async () => {
		const photo = new ChosenPhoto(onfailure);
		await photo.choose(file('text'));
		const again = photo.choose(file('text'));
		expect(photo.problem).toBeUndefined();
		await again;
		expect(photo.problem).toBe('unreadable');
	});

	it('is the last file chosen, even when one before takes longer to read', async () => {
		const photo = new ChosenPhoto(onfailure);
		let read = () => {};
		vi.mocked(readPhoto).mockImplementation(async (blob) => {
			if ((await blob.text()) === 'slow') await new Promise<void>((resolve) => (read = resolve));
			return readNamed(blob);
		});
		const slow = photo.choose(file('slow'));
		await photo.choose(file('quick'));
		read();
		await slow;
		expect(closed).toEqual(
			new Map([
				['quick', 0],
				['slow', 1]
			])
		);
	});

	it('is forgotten once taken away, its drawing and the file being read too', async () => {
		const photo = new ChosenPhoto(onfailure);
		await photo.choose(file('first'));
		const reading = photo.choose(file('second'));
		photo.remove();
		await reading;
		await vi.runAllTimersAsync();
		expect(photo.shown).toBeUndefined();
		expect(drawnAsManga).not.toHaveBeenCalled();
		expect(closed).toEqual(
			new Map([
				['first', 1],
				['second', 1]
			])
		);
	});

	it('says that it could not be drawn, and stays as it is', async () => {
		const photo = await chosenPhoto();
		const error = new Error('no worker');
		vi.mocked(drawnAsManga).mockRejectedValue(error);
		photo.enlarge(2);
		await vi.runAllTimersAsync();
		expect(onfailure).toHaveBeenCalledExactlyOnceWith(error);
		expect(photo.shown?.title).toBe('photo');
		// Nobody takes it for its manga.
		await expect(photo.rest()).rejects.toBe(error);
		photo.remove();
		await expect(photo.rest()).resolves.toBeUndefined();
	});

	it('says that it could not be placed in its frame', async () => {
		const photo = await chosenPhoto();
		const error = new Error('no canvas');
		vi.mocked(framedPhoto).mockImplementation(() => {
			throw error;
		});
		photo.enlarge(2);
		await vi.runAllTimersAsync();
		expect(onfailure).toHaveBeenCalledExactlyOnceWith(error);
	});
});
