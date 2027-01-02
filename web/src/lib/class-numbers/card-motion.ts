// How the card of the inspection goes from what it said to what it says (see Scenes in
// docs/design-system.md): its foot stays where it is, so that its button never leaves the pointer,
// it takes its new size upward, and the lines that weren't there come in, one after the other. It
// leaves through the bottom of the window before the film, and comes up from there once the robot is
// parked. Tuned by eye with the owner on the mock-up. Nothing moves with less motion.

import { cubicIn } from 'svelte/easing';
import type { TransitionConfig } from 'svelte/transition';
import { FILM } from '#lib/garage/film.ts';
import { CARD_LEAVES } from '#lib/garage/play.svelte.ts';
import { pop } from '#lib/garage/timeline.ts';

/**
 * How the card moves: it grows with the answer of a point, which comes down from under its number;
 * the next point follows, its lines rising; or the card changes for something else, whose lines
 * come down.
 */
export type CardMove = 'grows' | 'follows' | 'changes';

/**
 * How the number of a point counts up, in milliseconds: the first one more slowly, once its card has
 * come up after the film.
 */
export function countingOf(place: number): { readonly delay: number; readonly duration: number } {
	return place === 0 ? { delay: 250, duration: 1050 } : { delay: 0, duration: 700 };
}

/** How the lines of the card come in, in milliseconds. */
interface LinesTiming {
	readonly line: Keyframe[];
	readonly lineTiming: KeyframeAnimationOptions & { readonly delay: number };
	/** What each line waits after the one before. */
	readonly apart: number;
}

/** How a move is timed, in milliseconds. */
interface Timing extends LinesTiming {
	readonly size: KeyframeAnimationOptions;
}

const SETTLES = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

const MOVES = {
	grows: {
		size: { duration: 420, easing: 'cubic-bezier(0.3, 1.25, 0.5, 1)' },
		// What isn't out of the number yet is cut away; its letters may go past its box.
		line: [
			{ opacity: 0, transform: 'translateY(-100%)', clipPath: 'inset(100% -1em -0.3em)' },
			{ opacity: 1, transform: 'none', clipPath: 'inset(0 -1em -0.3em)' }
		],
		lineTiming: { duration: 480, delay: 240, easing: SETTLES },
		apart: 0
	},
	follows: {
		size: { duration: 260, easing: 'ease-out' },
		line: [
			{ opacity: 0, transform: 'translateY(4.4cqh)' },
			{ opacity: 1, transform: 'none' }
		],
		lineTiming: { duration: 280, delay: 0, easing: 'ease-out' },
		apart: 60
	},
	changes: {
		size: { duration: 460, easing: 'cubic-bezier(0.3, 0.9, 0.3, 1)' },
		line: [
			{ opacity: 0, transform: 'translateY(-2.4cqh)' },
			{ opacity: 1, transform: 'none' }
		],
		lineTiming: { duration: 340, delay: 260, easing: SETTLES },
		apart: 60
	}
} satisfies Record<CardMove, Timing>;

/** How long the card takes to come up after the film: as long as the hood of the robot takes to open. */
const COMES_UP = (FILM.hood[1] - FILM.hood[0]) * 1000;

/** How its lines come in with it. */
const LINES_COME_UP: LinesTiming = {
	line: [
		{ opacity: 0, transform: 'translateY(2.8cqh)' },
		{ opacity: 1, transform: 'none' }
	],
	lineTiming: { duration: 300, delay: 40, easing: 'cubic-bezier(0.33, 1, 0.67, 1)' },
	apart: 50
};

/** Whether the system asks for less motion. */
export function isStill(): boolean {
	return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** What a move starts from: the size and the height of the card, and the lines that it already had. */
export interface CardLook {
	readonly size: {
		readonly width: string;
		readonly height: string;
		readonly marginBottom: string;
	};
	readonly lines: ReadonlySet<Element>;
}

/** The size of the card and how high it stands, in the middle of a move too. */
function sizeOf(card: HTMLElement): CardLook['size'] {
	const { width, height, marginBottom } = getComputedStyle(card);
	return { width, height, marginBottom };
}

/** The lines of what the card says. */
function linesOf(card: Element): Element[] {
	return [...card.querySelectorAll('[data-line]')];
}

/** Brings lines in, one after the other. */
function bringLines(lines: Element[], { line, lineTiming, apart }: LinesTiming): void {
	for (const [place, one] of lines.entries()) {
		one.animate(line, {
			...lineTiming,
			delay: lineTiming.delay + place * apart,
			fill: 'backwards'
		});
	}
}

/** The card as it is. What it says marks each of its lines (`data-line`). */
export function lookOf(card: HTMLElement): CardLook {
	return { size: sizeOf(card), lines: new Set(linesOf(card)) };
}

/** Moves the card from what it was, `before`, to what it is. */
export function moveCard(card: HTMLElement, before: CardLook, move: CardMove): void {
	// The size of a move under way is in `before`: the next one goes on from there.
	for (const animation of card.getAnimations()) animation.cancel();
	if (isStill()) return;
	const timing = MOVES[move];
	card.animate([before.size, sizeOf(card)], timing.size);
	bringLines(
		linesOf(card).filter((one) => !before.lines.has(one)),
		timing
	);
}

/** The card `part` of its way under the bottom of the window, its shadow too. */
function below(part: number): string {
	return `transform: translateY(calc(${part} * (100% + 12cqh)))`;
}

/**
 * The transition of what holds the card, before the film and after it: it goes down, or it comes up,
 * a little past its place, its lines following. One transition for both ways, so that a card asked
 * back on its way turns round where it is.
 */
export function travels(
	holder: Element
): (options?: { readonly direction: 'in' | 'out' }) => TransitionConfig {
	const css = (_shown: number, hidden: number) => below(hidden);
	return (options) => {
		const turnsRound = holder.getAnimations().length > 0;
		// Without a duration, Svelte would let the other way go on to its end, under the window.
		if (isStill()) return { duration: turnsRound ? 1 : 0 };
		if (options?.direction === 'out') return { duration: CARD_LEAVES * 1000, easing: cubicIn, css };
		// The lines that it still shows stay; `moveCard` brings the others.
		if (!turnsRound) bringLines(linesOf(holder), LINES_COME_UP);
		return { duration: COMES_UP, easing: pop, css };
	};
}
