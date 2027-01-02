// The colors of the garage, from the design tokens, and a color in its light.

import { readToken } from '#lib/styles/read-token.ts';

/** The colors of the garage, by what they are for, each `#rrggbb`. */
export interface GaragePaints {
	/** What outlines the wall and the slab, and darkens what the light doesn't reach. */
	readonly ink: string;
	readonly wall: string;
	readonly shutter: string;
	readonly slab: string;
	/** The lines of the map on the slab. */
	readonly line: string;
	/** The floor in the sun, and what covers it where the sun doesn't come. */
	readonly sun: string;
	readonly shade: string;
	/** The shadow of the slab on the white. */
	readonly shadow: string;
}

/** The colors of the garage, as the design tokens give them. */
export function readPaints(): GaragePaints {
	const styles = getComputedStyle(document.documentElement);
	return {
		ink: readToken(styles, '--world-ink'),
		wall: readToken(styles, '--garage-wall'),
		shutter: readToken(styles, '--garage-shutter'),
		slab: readToken(styles, '--garage-slab'),
		line: readToken(styles, '--garage-line'),
		sun: readToken(styles, '--garage-sun'),
		shade: readToken(styles, '--garage-shade'),
		shadow: readToken(styles, '--garage-shadow')
	};
}

/** The red, the green and the blue of a color. */
function channelsOf(color: string): number[] {
	if (!/^#[0-9a-f]{6}$/iu.test(color)) throw new Error(`garage: ${color} is not #rrggbb`);
	return [1, 3, 5].map((start) => Number.parseInt(color.slice(start, start + 2), 16));
}

/** A color mixed with this much of another, from 0 to 1. */
function mixed(color: string, other: string, part: number): string {
	const others = channelsOf(other);
	const channels = channelsOf(color).map((value, index) =>
		Math.round(value + ((others[index] ?? value) - value) * part)
	);
	return `#${channels.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

/** The tones of a face in the light: above how much light each starts, and how much ink darkens it. */
const TONES = [
	{ above: 0.55, ink: 0 },
	{ above: 0.1, ink: 0.12 }
] as const;

/** How much ink darkens a face with less light than that. */
const DARKEST = 0.26;

/**
 * A color in the light, from -1 in its back to 1 in front of it, in three flat tones, as the
 * drawings of the game.
 */
export function inLight(color: string, light: number, ink: string): string {
	return mixed(color, ink, TONES.find(({ above }) => light > above)?.ink ?? DARKEST);
}
