// What the drawings of the licence are made of, which a canvas doesn't find by itself: the colors
// of the design tokens, the font, once it has loaded, and the drawings of the robot.

import { licenceRobot, logo } from '#lib/elements.ts';

/**
 * The colors of the card and of its sheet, each read from its design token: paper, the same in both
 * themes (see Shared by both themes in docs/design-system.md).
 */
const TOKENS = {
	/** The texts, and the band of the title. */
	ink: '--world-ink',
	/** The card itself, and the texts of its title. */
	card: '--licence-card',
	/** The labels. */
	weak: '--licence-weak',
	/** The dotted line to write a name on. */
	line: '--licence-line',
	/** The words that the learner drives with. */
	chip: '--licence-chip',
	/** The band of the two lines for the machines. */
	band: '--licence-band',
	/** The letters of the chips, and the ribbon. */
	accent: '--accent',
	/** The shadow of the card on the sheet. */
	shadow: '--licence-shadow',
	/** The floor of the game around the card, and the paint that crosses it. */
	floor: '--floor',
	paint: '--paint-yellow'
} as const;

/** The colors, by what they are for. */
export type CardColors = Readonly<Record<keyof typeof TOKENS, string>>;

/** What the drawings are made of. */
export interface CardParts {
	/** The font of every text, the one of the name of Stepwise. */
	readonly font: string;
	readonly colors: CardColors;
	/** The head of the logo. */
	readonly logo: HTMLImageElement;
	/** The robot with its graduation cap, in place of a photo. */
	readonly robot: HTMLImageElement;
}

/** Loads what the drawings are made of; fails when a drawing can't load. */
export async function loadCardParts(): Promise<CardParts> {
	const styles = getComputedStyle(document.documentElement);
	const token = (name: string) => styles.getPropertyValue(name).trim();
	const font = token('--font-name');
	const [logoImage, robotImage] = await Promise.all([
		loadDrawing(logo),
		loadDrawing(licenceRobot),
		// One file holds every weight. A font that can't load leaves its place to the next one, as
		// everywhere on the page.
		document.fonts.load(`1em ${font}`).catch(() => [])
	]);
	return { font, colors: readColors(token), logo: logoImage, robot: robotImage };
}

function readColors(token: (name: string) => string): CardColors {
	const { ink, card, weak, line, chip, band, accent, shadow, floor, paint } = TOKENS;
	return {
		ink: token(ink),
		card: token(card),
		weak: token(weak),
		line: token(line),
		chip: token(chip),
		band: token(band),
		accent: token(accent),
		shadow: token(shadow),
		floor: token(floor),
		paint: token(paint)
	};
}

/** The drawing of an address, once it can be drawn. */
async function loadDrawing(address: string): Promise<HTMLImageElement> {
	const image = new Image();
	image.src = address;
	await image.decode();
	return image;
}
