// The camera of the licence: when it is on, what closes it, and the photo that it takes. The browser
// is replaced by one that answers as each test says; the page around it is tried in a real browser
// (e2e/licence-camera.spec.ts).

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Camera, COUNTDOWN } from './camera.svelte.ts';

/** What a camera sees, in name alone: one track, which says whether it is on. */
class Stream extends EventTarget {
	readonly track = Object.assign(new EventTarget(), {
		isOn: true,
		stop() {
			this.isOn = false;
		}
	});

	getTracks() {
		return [this.track];
	}
}

/** A video of the page, in name alone. */
function video(): HTMLVideoElement {
	// eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- Node.js has no page, and only what the video shows is read.
	return { srcObject: null } as HTMLVideoElement;
}

const getUserMedia = vi.fn<(wishes: MediaStreamConstraints) => Promise<Stream>>();
const createImageBitmap = vi.fn<(source: HTMLVideoElement) => Promise<ImageBitmap>>();
const photo = { width: 1920, height: 1080, close: vi.fn() };

beforeEach(() => {
	vi.useFakeTimers();
	getUserMedia.mockImplementation(() => Promise.resolve(new Stream()));
	createImageBitmap.mockResolvedValue(photo);
	vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } });
	vi.stubGlobal('createImageBitmap', createImageBitmap);
});

afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

/** A camera that shows in a video of the page, and what it sees. */
async function liveCamera() {
	const stream = new Stream();
	getUserMedia.mockResolvedValueOnce(stream);
	const camera = new Camera();
	await camera.open();
	const shown = video();
	const hide = camera.show(shown);
	return { camera, stream, shown, hide };
}

describe('the camera of the licence', () => {
	it('is asked for its picture alone, never for a sound', async () => {
		await liveCamera();
		expect(getUserMedia.mock.calls.map(([wishes]) => Object.keys(wishes))).toEqual([['video']]);
	});

	it('is open while the browser asks, and live once the learner allows it', async () => {
		const camera = new Camera();
		expect([camera.isOpen, camera.isLive]).toEqual([false, false]);
		const opening = camera.open();
		expect([camera.isOpen, camera.isLive]).toEqual([true, false]);
		await opening;
		expect([camera.isOpen, camera.isLive]).toEqual([true, true]);
	});

	it('shows what it sees in the video, as long as the video is there', async () => {
		const { stream, shown, hide } = await liveCamera();
		expect(shown.srcObject).toBe(stream);
		hide();
		expect(shown.srcObject).toBeNull();
	});

	it('is turned off as it closes', async () => {
		const { camera, stream } = await liveCamera();
		camera.close();
		expect(stream.track.isOn).toBe(false);
		expect([camera.isOpen, camera.isLive]).toEqual([false, false]);
	});

	it('is turned off at once when the learner allows it after it closed', async () => {
		const late = new Stream();
		const answer = Promise.withResolvers<Stream>();
		getUserMedia.mockReturnValueOnce(answer.promise);
		const camera = new Camera();
		const opening = camera.open();
		camera.close();
		// Opened again meanwhile: the answer of the first time doesn't take the place of the second.
		await camera.open();
		answer.resolve(late);
		await opening;
		expect(late.track.isOn).toBe(false);
		expect(camera.isLive).toBe(true);
	});

	it.each([
		['NotFoundError', 'missing'],
		['NotAllowedError', 'refused'],
		['SecurityError', 'refused'],
		['NotReadableError', 'unresponsive'],
		['AbortError', 'unresponsive']
	])('says why it does not show: %s, %s', async (name, problem) => {
		getUserMedia.mockRejectedValue(new DOMException('no', name));
		const camera = new Camera();
		await camera.open();
		expect(camera.isOpen).toBe(false);
		expect(camera.problem).toBe(problem);
	});

	it('does not respond when nothing foresees its error, whose cause the console says', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const error = new TypeError('not foreseen');
		getUserMedia.mockRejectedValue(error);
		const camera = new Camera();
		await camera.open();
		expect(camera.problem).toBe('unresponsive');
		expect(warn).toHaveBeenCalledExactlyOnceWith('licence: the camera could not be used', error);
	});

	it('is missing in a browser that has no camera to give', async () => {
		vi.stubGlobal('navigator', {});
		const camera = new Camera();
		await camera.open();
		expect(camera.problem).toBe('missing');
	});

	it('says nothing of a refusal that comes once it is closed', async () => {
		getUserMedia.mockRejectedValue(new DOMException('no', 'NotAllowedError'));
		const camera = new Camera();
		const opening = camera.open();
		camera.close();
		await opening;
		expect(camera.problem).toBeUndefined();
	});

	it('forgets what went wrong once it is opened again, or closed', async () => {
		getUserMedia.mockRejectedValueOnce(new DOMException('no', 'NotReadableError'));
		const camera = new Camera();
		await camera.open();
		const opening = camera.open();
		expect(camera.problem).toBeUndefined();
		await opening;
		getUserMedia.mockRejectedValueOnce(new DOMException('no', 'NotReadableError'));
		await camera.open();
		camera.close();
		expect(camera.problem).toBeUndefined();
	});

	it('closes, and says so, when it is unplugged', async () => {
		const { camera, stream } = await liveCamera();
		stream.track.dispatchEvent(new Event('ended'));
		expect(camera.isOpen).toBe(false);
		expect(camera.problem).toBe('unresponsive');
	});
});

describe('the photo of the camera', () => {
	it('is taken once the seconds are over, and turns the camera off', async () => {
		const { camera, stream, shown } = await liveCamera();
		expect(camera.secondsLeft).toBe(0);
		const taking = camera.takePhoto();
		for (let left = COUNTDOWN; left > 0; left -= 1) {
			expect(camera.secondsLeft).toBe(left);
			expect(createImageBitmap).not.toHaveBeenCalled();
			await vi.advanceTimersByTimeAsync(1000);
		}
		await expect(taking).resolves.toBe(photo);
		expect(createImageBitmap).toHaveBeenCalledExactlyOnceWith(shown);
		expect(stream.track.isOn).toBe(false);
		expect([camera.isOpen, camera.secondsLeft]).toEqual([false, 0]);
		expect(camera.problem).toBeUndefined();
	});

	it('is taken once, however many times the learner asks', async () => {
		const { camera } = await liveCamera();
		const taking = camera.takePhoto();
		await vi.advanceTimersByTimeAsync(1500);
		await expect(camera.takePhoto()).resolves.toBeUndefined();
		expect(camera.secondsLeft).toBe(COUNTDOWN - 1);
		await vi.runAllTimersAsync();
		await expect(taking).resolves.toBe(photo);
	});

	it('is not taken until the camera shows', async () => {
		const camera = new Camera();
		camera.show(video());
		await expect(camera.takePhoto()).resolves.toBeUndefined();
		const opening = camera.open();
		await expect(camera.takePhoto()).resolves.toBeUndefined();
		expect(camera.secondsLeft).toBe(0);
		await opening;
	});

	it('is not taken once the camera closes, though it is opened again', async () => {
		const { camera } = await liveCamera();
		const taking = camera.takePhoto();
		await vi.advanceTimersByTimeAsync(1000);
		camera.close();
		expect(camera.secondsLeft).toBe(0);
		await camera.open();
		await vi.runAllTimersAsync();
		await expect(taking).resolves.toBeUndefined();
		expect(createImageBitmap).not.toHaveBeenCalled();
		expect(camera.isLive).toBe(true);
	});

	it('is let go when the camera closes as it is taken', async () => {
		const { camera } = await liveCamera();
		const picture = Promise.withResolvers<ImageBitmap>();
		createImageBitmap.mockReturnValue(picture.promise);
		const taking = camera.takePhoto();
		await vi.runAllTimersAsync();
		camera.close();
		picture.resolve(photo);
		await expect(taking).resolves.toBeUndefined();
		expect(photo.close).toHaveBeenCalledOnce();
	});

	it('is none when the camera has shown nothing, which it says', async () => {
		const { camera, stream } = await liveCamera();
		createImageBitmap.mockRejectedValue(new DOMException('no frame', 'InvalidStateError'));
		const taking = camera.takePhoto();
		await vi.runAllTimersAsync();
		await expect(taking).resolves.toBeUndefined();
		expect(camera.problem).toBe('unresponsive');
		expect(stream.track.isOn).toBe(false);
	});
});
