// The camera of the computer, as the licence uses it (see Robot driving licence in specs.md): asked
// for, shown to the learner, then the photo that it takes, a few seconds after they ask. Nothing here
// keeps that photo (chosen-photo.svelte.ts). Whatever closes the camera turns it off, even while the
// browser still asks the learner: its light never stays on for nothing.

/**
 * Why the camera doesn't show: there is none, the learner or a setting refuses it, or it doesn't
 * respond, as when another program holds it or when it is unplugged.
 */
export type CameraProblem = 'missing' | 'refused' | 'unresponsive';

/** How long the learner has to look at the camera once they ask for the photo, in seconds. */
export const COUNTDOWN = 3;

/**
 * What the browser is asked for: the camera turned to the learner, when there are two, as fine as
 * the photo is printed, when it can. Never the microphone.
 */
const WISHES: MediaStreamConstraints = { video: { facingMode: 'user', height: { ideal: 1080 } } };

export class Camera {
	#isOpen = $state(false);
	#stream = $state.raw<MediaStream>();
	#secondsLeft = $state(0);
	#problem = $state.raw<CameraProblem>();
	/** What shows it on the page, which the photo is taken from. */
	#video: HTMLVideoElement | undefined;
	/** What stops all that waits on this opening, once the camera closes. */
	#opening = new AbortController();

	/** Whether it is open: it shows, or the browser still asks whether Stepwise may use it. */
	get isOpen(): boolean {
		return this.#isOpen;
	}

	/** Whether it shows what it sees: the learner has allowed it. */
	get isLive(): boolean {
		return this.#stream !== undefined;
	}

	/** How many seconds are left before the photo; none until the learner asks for it. */
	get secondsLeft(): number {
		return this.#secondsLeft;
	}

	/** Why it closed by itself the last time it was opened, if it did. */
	get problem(): CameraProblem | undefined {
		return this.#problem;
	}

	/** Shows what the camera sees in a video of the page, as long as it is there (`{@attach}`). */
	readonly show = (video: HTMLVideoElement): (() => void) => {
		this.#video = video;
		video.srcObject = this.#stream ?? null;
		return () => {
			video.srcObject = null;
			this.#video = undefined;
		};
	};

	/** Opens it, which the browser asks the learner to allow. */
	async open(): Promise<void> {
		this.close();
		this.#isOpen = true;
		this.#opening = new AbortController();
		const { signal } = this.#opening;
		try {
			const stream = await cameraStream();
			// Closed while the browser asked.
			if (signal.aborted) turnOff(stream);
			else this.#start(stream, signal);
		} catch (error) {
			if (!signal.aborted) this.#fail(problemOf(error));
		}
	}

	#start(stream: MediaStream, signal: AbortSignal): void {
		this.#stream = stream;
		for (const track of stream.getTracks()) {
			// Unplugged, or refused since, in the browser: turned off here, it never says so.
			track.addEventListener(
				'ended',
				() => {
					this.#fail('unresponsive');
				},
				{ signal }
			);
		}
	}

	/**
	 * Takes a photo once the seconds are over, then turns the camera off. No photo when it closes
	 * meanwhile, nor when one is on its way.
	 */
	async takePhoto(): Promise<ImageBitmap | undefined> {
		if (!this.#video || !this.isLive || this.#secondsLeft > 0) return undefined;
		const { signal } = this.#opening;
		for (let left = COUNTDOWN; left > 0; left -= 1) {
			this.#secondsLeft = left;
			await new Promise((resolve) => setTimeout(resolve, 1000));
			if (signal.aborted) return undefined;
		}
		try {
			// As others see the learner: the page alone turns it, as a mirror.
			const photo = await createImageBitmap(this.#video);
			if (!signal.aborted) {
				this.close();
				return photo;
			}
			photo.close();
		} catch (error) {
			if (!signal.aborted) this.#fail(problemOf(error));
		}
		return undefined;
	}

	/** Turns it off, and forgets what went wrong. */
	close(): void {
		this.#opening.abort();
		if (this.#stream) turnOff(this.#stream);
		this.#stream = undefined;
		this.#secondsLeft = 0;
		this.#isOpen = false;
		this.#problem = undefined;
	}

	#fail(problem: CameraProblem): void {
		this.close();
		this.#problem = problem;
	}
}

/** What the camera sees, once the learner allows it. */
async function cameraStream(): Promise<MediaStream> {
	// A browser shown inside another application may have no camera to give.
	if (!('mediaDevices' in navigator)) throw new DOMException('no camera', 'NotFoundError');
	return navigator.mediaDevices.getUserMedia(WISHES);
}

function turnOff(stream: MediaStream): void {
	for (const track of stream.getTracks()) track.stop();
}

/** What an error says of the camera; the console says the cause of one that nothing here foresees. */
function problemOf(error: unknown): CameraProblem {
	switch (error instanceof DOMException ? error.name : undefined) {
		case 'NotFoundError':
			return 'missing';
		case 'NotAllowedError':
		case 'SecurityError':
			return 'refused';
		case 'NotReadableError': // Another program holds it.
		case 'AbortError':
		case 'InvalidStateError': // It has shown nothing when the photo is taken.
			return 'unresponsive';
		default:
			console.warn('licence: the camera could not be used', error);
			return 'unresponsive';
	}
}
