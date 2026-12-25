// The photo that the learner puts on their licence (see Robot driving licence in specs.md): the file
// they chose, how they placed it in its frame, and what the card shows of it, the photo as it is
// while it moves, then a manga once it rests. It lives as long as the panel, and only in the memory
// of the page: a learner may be a minor, on a computer that others use. Nothing here saves it.

import { PHOTO_FRAME } from './card-drawing.ts';
import { drawnAsManga, framedPhoto } from './photo-drawing.ts';
import { type Distance, FIRST_PLACE, movedPlace, type PhotoPlace } from './photo-place.ts';

/** How long the photo rests before it is drawn as a manga, in milliseconds. */
const REST = 150;

export class ChosenPhoto {
	#photo = $state.raw<ImageBitmap>();
	#place = $state.raw(FIRST_PLACE);
	#shown = $state.raw<HTMLCanvasElement>();
	#unreadable = $state(false);
	/** The file being read: another one chosen meanwhile takes its place. */
	#reading: Blob | undefined;
	/** What stops the drawing in progress. */
	#drawing = new AbortController();
	/** The end of that drawing, stopped or not. */
	#drawn = Promise.resolve();

	readonly #onfailure: (error: unknown) => void;

	/** `onfailure` hears an error that the application didn't foresee: a photo that can't be drawn. */
	constructor(onfailure: (error: unknown) => void) {
		this.#onfailure = onfailure;
	}

	/** What the frame of the card shows; nothing without a photo. */
	get shown(): HTMLCanvasElement | undefined {
		return this.#shown;
	}

	/** How the learner placed it. */
	get place(): PhotoPlace {
		return this.#place;
	}

	/** Whether the last file chosen isn't a photo that this browser can read. */
	get unreadable(): boolean {
		return this.#unreadable;
	}

	/** Takes the photo of a file; one that can't be read leaves the photo before it. */
	async choose(file: Blob): Promise<void> {
		this.#reading = file;
		// Turned as the camera says, and without its place nor its date: only its points are kept.
		const photo = await createImageBitmap(file).catch(() => undefined);
		if (this.#reading !== file) {
			photo?.close();
			return;
		}
		this.#unreadable = !photo;
		if (!photo) return;
		this.#photo?.close();
		this.#photo = photo;
		this.#show(FIRST_PLACE);
	}

	/** Enlarges the photo: 1 when it just fills its frame. */
	enlarge(zoom: number): void {
		this.#show({ ...this.#place, zoom });
	}

	/** Moves the photo from the place where it was, `by` a distance in the units of the card. */
	move(from: PhotoPlace, by: Distance): void {
		if (this.#photo) this.#show(movedPlace(this.#photo, PHOTO_FRAME, from, by));
	}

	/** Takes the photo away, and forgets it. */
	remove(): void {
		this.#reading = undefined;
		this.#drawing.abort();
		this.#photo?.close();
		this.#photo = undefined;
		this.#shown = undefined;
		this.#unreadable = false;
	}

	/** Waits until what shows is the manga of the photo as it is placed now, if there is one. */
	async rest(): Promise<void> {
		const drawn = this.#drawn;
		await drawn;
		// The learner has moved it meanwhile.
		if (drawn !== this.#drawn) await this.rest();
	}

	/** Shows the photo at a place, as it is, then as a manga once it has rested there. */
	#show(place: PhotoPlace): void {
		if (!this.#photo) return;
		this.#drawing.abort();
		this.#drawing = new AbortController();
		this.#place = place;
		const framed = framedPhoto(this.#photo, place);
		this.#shown = framed;
		this.#drawn = this.#showManga(framed, this.#drawing.signal).catch(this.#onfailure);
	}

	async #showManga(framed: HTMLCanvasElement, signal: AbortSignal): Promise<void> {
		await new Promise((resolve) => setTimeout(resolve, REST));
		if (signal.aborted) return;
		const manga = await drawnAsManga(framed, signal);
		if (manga) this.#shown = manga;
	}
}
