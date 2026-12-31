// The picture of each section of the manual, in the list of its drawer (see Manual in specs.md),
// which section-picture.svelte draws: a square of 48 units, the same outline around each, so that
// they share one width and one height (chosen by the owner on 2026-12-31, on the mock-up).

import type { SectionName } from './manual.ts';

/** What an ink draws: the drawing, what comes second in it, or the piece that says the idea. */
export type Ink = 'main' | 'second' | 'key';

/** A shape of a picture: a line, round at its ends, a dot, or a square. */
export type Shape =
	| { readonly kind: 'line'; readonly ink: Ink; readonly path: string; readonly width: number }
	| {
			readonly kind: 'dot';
			readonly ink: Ink;
			readonly x: number;
			readonly y: number;
			readonly radius: number;
	  }
	| {
			readonly kind: 'square';
			readonly ink: Ink;
			readonly x: number;
			readonly y: number;
			readonly side: number;
	  };

/** A picture: its shapes, from the first one drawn. */
export interface Picture {
	readonly shapes: readonly Shape[];
	/** Whether it goes to the outline, whose size it follows: the grid of the map. */
	readonly whole?: true;
}

/** A line of a program: a bar, from `x`, `width` units long. */
function bar(ink: Ink, x: number, y: number, width: number): Shape {
	const path = `M${(x + 2).toString()} ${y.toString()}h${(width - 4).toString()}`;
	return { kind: 'line', ink, path, width: 4 };
}

/** The start of a line in a list. */
function bullet(y: number): Shape {
	return { kind: 'dot', ink: 'key', x: 13.5, y, radius: 2.3 };
}

/** The picture of each section: a section without one doesn't compile. */
export const SECTION_PICTURES = {
	// A program: its lines, one after the other.
	'getting-started': {
		shapes: [
			bullet(15),
			bar('main', 20, 15, 16),
			bullet(24),
			bar('main', 20, 24, 10),
			bullet(33),
			bar('main', 20, 33, 13)
		]
	},
	// The prompt of a console, without the robot: the same square as the others.
	commands: { shapes: [{ kind: 'line', ink: 'key', path: 'M19.5 14l10 10-10 10', width: 4.4 }] },
	'indentation-and-blocks': {
		shapes: [bar('main', 11, 15, 14), bar('main', 17, 24, 14), bar('key', 23, 33, 14)]
	},
	// A fork, the branch taken.
	conditions: {
		shapes: [
			{ kind: 'line', ink: 'second', path: 'M17 24c7 0 5 8.5 12 8.5h7.5', width: 3.6 },
			{ kind: 'line', ink: 'key', path: 'M11 24h6c7 0 5-8.5 12-8.5h7.5', width: 3.6 }
		]
	},
	loops: {
		shapes: [
			{ kind: 'line', ink: 'main', path: 'M33.4 22.7A10 10 0 1 1 28.2 17', width: 3.6 },
			{ kind: 'line', ink: 'key', path: 'M25.6 11.9 28.5 17.2 22.9 19', width: 3.6 }
		]
	},
	// A closed box and its tape.
	variables: {
		shapes: [
			{
				kind: 'line',
				ink: 'main',
				path: 'M12 18.5 15 12h18l3 6.5V34a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2ZM12 18.5h24',
				width: 3.2
			},
			{ kind: 'line', ink: 'key', path: 'M24 13v11', width: 4 }
		]
	},
	// The sign of the functions, an italic f.
	functions: {
		shapes: [
			{
				kind: 'line',
				ink: 'key',
				path: 'M31.5 13.6c-4.2-2-7 .2-7.8 4.6l-2.4 12.4c-.8 4.4-3.2 6-6.8 4.2',
				width: 3.8
			},
			{ kind: 'line', ink: 'main', path: 'M17.5 22.5h11.5', width: 3.6 }
		]
	},
	conventions: {
		shapes: [
			bar('main', 11, 15, 17),
			bar('main', 11, 24, 9),
			bar('main', 11, 33, 9),
			{ kind: 'line', ink: 'key', path: 'M25 28.5l4.2 4.2L37 23', width: 4 }
		]
	},
	errors: {
		shapes: [
			{ kind: 'line', ink: 'key', path: 'M24 13.5v11.5', width: 4.6 },
			{ kind: 'dot', ink: 'key', x: 24, y: 33.5, radius: 2.7 }
		]
	},
	// The cells of a map, and one that holds something.
	'the-map': {
		whole: true,
		shapes: [
			{
				kind: 'line',
				ink: 'second',
				path: 'M17 4.5v39M31 4.5v39M4.5 17h39M4.5 31h39',
				width: 2
			},
			{ kind: 'square', ink: 'key', x: 18, y: 18, side: 12 }
		]
	}
} as const satisfies Record<SectionName, Picture>;
