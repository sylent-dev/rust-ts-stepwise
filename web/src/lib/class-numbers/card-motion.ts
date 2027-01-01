// How the card of the inspection goes from what it said to what it says (see Scenes in
// docs/design-system.md): its foot stays where it is, so that its button never leaves the pointer,
// it takes its new size upward, and the lines that weren't there come in, one after the other. Tuned
// by eye with the owner on the mock-up. Nothing moves with less motion.

/**
 * How the card moves: it grows with the answer of a point, which comes down from under its number;
 * the next point follows, its lines rising; or the card changes for something else, whose lines
 * come down.
 */
export type CardMove = 'grows' | 'follows' | 'changes';

/** How long the number of a point takes to count up, in milliseconds. */
export const COUNTING_TIME = 700;

/** How a move is timed, in milliseconds. */
interface Timing {
	readonly size: KeyframeAnimationOptions;
	/** How a line comes in, then what each waits after the one before. */
	readonly line: Keyframe[];
	readonly lineTiming: KeyframeAnimationOptions;
	readonly apart: number;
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

/** Whether the system asks for less motion. */
export function isStill(): boolean {
	return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** What a move starts from: the size of the card, and the lines that it already had. */
export interface CardLook {
	readonly size: { readonly width: string; readonly height: string };
	readonly lines: ReadonlySet<Element>;
}

/** The size of the card, in the middle of a move too. */
function sizeOf(card: HTMLElement): CardLook['size'] {
	const { width, height } = getComputedStyle(card);
	return { width, height };
}

/** The card as it is. What it says marks each of its lines (`data-line`). */
export function lookOf(card: HTMLElement): CardLook {
	return { size: sizeOf(card), lines: new Set(card.querySelectorAll('[data-line]')) };
}

/** Moves the card from what it was, `before`, to what it is. */
export function moveCard(card: HTMLElement, before: CardLook, move: CardMove): void {
	// The size of a move under way is in `before`: the next one goes on from there.
	for (const animation of card.getAnimations()) animation.cancel();
	// A card hidden by the table of the levels has no size.
	if (isStill() || card.offsetHeight === 0) return;
	const { size, line, lineTiming, apart } = MOVES[move];
	card.animate([before.size, sizeOf(card)], size);
	const coming = [...card.querySelectorAll('[data-line]')].filter((one) => !before.lines.has(one));
	for (const [place, one] of coming.entries()) {
		one.animate(line, {
			...lineTiming,
			delay: lineTiming.delay + place * apart,
			fill: 'backwards'
		});
	}
}
