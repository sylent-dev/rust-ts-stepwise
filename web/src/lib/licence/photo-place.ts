// Where the photo of a learner stands in its frame (see Robot driving licence in specs.md): it
// always fills it, and what stands out of it is cut. Nothing here knows how it is drawn, nor what
// moves it, a pointer or a key.

/** The size of a photo, or of its frame, in one unit or another. */
export interface Size {
	readonly width: number;
	readonly height: number;
}

/** A distance, to the right and to the bottom. */
export interface Distance {
	readonly x: number;
	readonly y: number;
}

/** How the learner placed their photo, whatever its size and the one of its frame. */
export interface PhotoPlace {
	/** How much it is enlarged: 1 when it just fills its frame. */
	readonly zoom: number;
	/** The part of what stands out that is cut on the left, from 0 to 1. */
	readonly x: number;
	/** The part of what stands out that is cut on the top, from 0 to 1. */
	readonly y: number;
}

/** How much a photo may be enlarged. */
export const LARGEST_ZOOM = 4;

/** Where a photo stands first: in the middle, a little up, where the face of a portrait is. */
export const FIRST_PLACE: PhotoPlace = { zoom: 1, x: 0.5, y: 0.35 };

/** A rectangle, in the unit of the frame, whose top left corner is the origin. */
export interface Box extends Size {
	readonly left: number;
	readonly top: number;
}

/** Where the whole photo stands around its frame, its proportions kept. */
export function photoBox(photo: Size, frame: Size, { zoom, x, y }: PhotoPlace): Box {
	const scale = zoom * Math.max(frame.width / photo.width, frame.height / photo.height);
	const width = photo.width * scale;
	const height = photo.height * scale;
	return { left: (frame.width - width) * x, top: (frame.height - height) * y, width, height };
}

/**
 * The place of a photo that has followed a pointer or a key from `place`: `by` that distance, in the
 * unit of the frame, and never past a side, where the frame would show.
 */
export function movedPlace(photo: Size, frame: Size, place: PhotoPlace, by: Distance): PhotoPlace {
	const { width, height } = photoBox(photo, frame, place);
	return {
		...place,
		x: movedPart(place.x, by.x, width - frame.width),
		y: movedPart(place.y, by.y, height - frame.height)
	};
}

/** The part cut on one side once the photo has moved `by`, when `out` of it stands out in all. */
function movedPart(part: number, by: number, out: number): number {
	// Nothing to move, or so little that the least step would cross it.
	if (out < 1) return part;
	return Math.min(1, Math.max(0, part - by / out));
}
