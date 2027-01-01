// The tracks of the music (see Music in specs.md), composed at step 28a, and the screens that play
// them. Their files live with the workshop where they were composed, in
// `docs/mockups/music/tracks/` (see docs/strudel-usage.md): this module is the one place that
// knows where.

import type { RouteId } from '$app/types';
import enginesIdling from '../../../../docs/mockups/music/tracks/engines-idling.mp3';
import neonWorkshop from '../../../../docs/mockups/music/tracks/neon-workshop.mp3';

/** A track of the music. */
export interface Track {
	/** The address of its file, an MP3. */
	readonly file: string;
	/**
	 * How long one turn of its loop lasts, in seconds: 64 bars at its tempo. Its file holds one
	 * turn, then goes on for a second into its own start, so that it loops without a seam.
	 */
	readonly turn: number;
}

/** **Neon workshop**, 64 bars of 4 beats at 118 beats a minute: 2:10. */
export const NEON_WORKSHOP: Track = { file: neonWorkshop, turn: (64 * 4 * 60) / 118 };

/** **Engines idling**, 64 bars of 4 beats at 120 beats a minute: 2:08. */
export const ENGINES_IDLING: Track = { file: enginesIdling, turn: (64 * 4 * 60) / 120 };

/**
 * The track of each screen, by its route: one for the title screen, the home screen and the page of
 * the session journal, one for the levels and the sandbox, and none for the manual in its own tab,
 * read in silence, nor for the numbers of a class, over which the teacher speaks. A new screen is
 * refused until it says its track.
 */
const SCREEN_TRACKS = {
	'/': NEON_WORKSHOP,
	'/levels': NEON_WORKSHOP,
	'/journal': NEON_WORKSHOP,
	'/journal/class': undefined,
	'/levels/[number]': ENGINES_IDLING,
	'/sandbox': ENGINES_IDLING,
	'/manual/[[section]]': undefined
} satisfies Record<RouteId, Track | undefined>;

/**
 * The track of the screen of a route; none for an address that leads to no screen, whose page is
 * an error.
 */
export function screenTrack(route: RouteId | null): Track | undefined {
	return route === null ? undefined : SCREEN_TRACKS[route];
}
